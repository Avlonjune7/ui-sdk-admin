import { ESLint } from 'eslint'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { manifest, read, structure, ui, verifySource } from './ui-sources.mjs'

test('every base component has one source and keeps its UI structure', () => {
  const config = JSON.parse(read('components.json'))
  assert.equal(config.style, 'ui-sdk-vega')
  assert.equal(config.aliases.ui, '@/components/ui')
  assert.equal(config.registries?.['@shadcn'], undefined)
  const sources = JSON.parse(read(manifest))
  const files = readdirSync(ui, { recursive: true }).filter(
    (file) => /\.[jt]sx?$/.test(file) && !/\.test\.[jt]sx?$/.test(file)
  )
  for (const file of files) verifySource(file, read(`${ui}/${file}`), sources)
  assert.deepEqual(
    Object.values(sources).flatMap(Object.keys).sort(),
    files.sort(),
    'Remove stale UI source records'
  )
})

test('allow style edits, reject missing, duplicate or replaced sources', () => {
  const file = 'slider.tsx'
  const code =
    'import { Slider } from "@ui-sdk/react/slider"; export const Range = () => <Slider />'
  const sources = { inherited: {}, shadcn: {}, exceptions: {} }
  const verify = (text = code) => verifySource(file, text, sources)
  assert.throws(() => verify(), /pnpm ui:add/)
  sources.shadcn[file] = {
    item: 'slider',
    sha256: 'a'.repeat(64),
    structure: structure(code),
  }
  verify(code.replace('<Slider', '<Slider className="w-full"'))
  assert.throws(
    () =>
      verify(
        '/* ' + code + ' */ export const Range = () => <input type="range" />'
      ),
    /JSX/
  )
  sources.exceptions[file] = { structure: structure(code), reason: '' }
  assert.throws(() => verify(), /one source/)
  delete sources.shadcn[file]
  assert.throws(() => verify(), /missing capability/)
  sources.exceptions[file].reason = 'Fixture only'
  verify()
})

test('the project ESLint config rejects handwritten controls and SDK bypasses', async () => {
  const eslint = new ESLint()
  async function violations(code, filePath = 'src/features/example.tsx') {
    const [result] = await eslint.lintText(code, { filePath })
    assert.equal(result.fatalErrorCount, 0)
    return result.messages.filter(({ ruleId }) =>
      ruleId?.startsWith('no-restricted-')
    ).length
  }
  for (const code of [
    '<button />',
    '<select />',
    '<textarea />',
    '<label />',
    '<dialog />',
    '<input />',
    '<input data-type="hidden" />',
    '<input type="checkbox" />',
    '<div role={"switch"} />',
    '<ul role="listbox" />',
    '<span data-slot="badge" />',
    'import("@ui-sdk/react/dialog")',
    '<span onClick={save} />',
    'React.createElement("button")',
    'import { Button as MyButton } from "@ui-sdk/react/button"',
    'export * from "@radix-ui/react-dialog"',
  ])
    assert.ok(await violations(code), code)
  assert.ok(await violations('<button />', 'src/components/my-button.tsx'))
  assert.equal(
    await violations('<button />', 'src/features/example.test.tsx'),
    0
  )
  assert.equal(
    await violations(
      '<><Button /><UI.Select /><input type="hidden" /><input type={"hidden"} /><div role="status" /><Trigger role="combobox" /></>'
    ),
    0
  )
})
