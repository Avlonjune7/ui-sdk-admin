// Run the official CLI in isolation. Never let it overwrite local variants,
// install a second cn implementation in the app, or claim a pre-existing file.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { manifest, read, structure, ui } from './ui-sources.mjs'

const [item, ...extra] = process.argv.slice(2)
if (!/^[a-z][a-z0-9-]*$/.test(item ?? '') || extra.length)
  throw new Error('Usage: pnpm ui:add <official-component-name>')
if (existsSync(`${ui}/${item}.tsx`))
  throw new Error(`Reuse the existing ${item} component`)

const cwd = mkdtempSync(join(tmpdir(), 'shadcn-'))
try {
  const config = JSON.parse(read('components.json'))
  if (config.style !== 'ui-sdk-vega' || config.registries?.['@shadcn'])
    throw new Error('Expected the official ui-sdk-vega registry')
  copyFileSync('components.json', join(cwd, 'components.json'))
  copyFileSync('tsconfig.json', join(cwd, 'tsconfig.json'))
  mkdirSync(join(cwd, 'src/styles'), { recursive: true })
  writeFileSync(join(cwd, 'src/styles/index.css'), '')
  writeFileSync(join(cwd, 'pnpm-lock.yaml'), '')
  writeFileSync(
    join(cwd, 'package.json'),
    '{"private":true,"dependencies":{"tailwindcss":"^4"}}'
  )
  execFileSync('shadcn', ['add', item, '-y'], { cwd, stdio: 'inherit' })

  const generated = readdirSync(join(cwd, ui)).filter((file) =>
    file.endsWith('.tsx')
  )
  if (!generated.includes(item + '.tsx'))
    throw new Error('Expected a matching official UI component')
  const pending = new Map()
  for (const file of generated) {
    const target = `${ui}/${file}`
    if (existsSync(target)) continue
    const source = read(join(cwd, target))
    const code = source.replace(/from (['"])cn\1/g, "from '@/lib/utils'")
    const formatted = execFileSync('prettier', ['--stdin-filepath', target], {
      input: code,
    })
    pending.set(file, { formatted, source })
  }

  const sources = JSON.parse(read(manifest))
  for (const [file, { formatted, source }] of pending) {
    writeFileSync(`${ui}/${file}`, formatted, { flag: 'wx' })
    sources.shadcn[file] = {
      item,
      sha256: createHash('sha256').update(source).digest('hex'),
      structure: structure(source),
    }
  }
  writeFileSync(manifest, JSON.stringify(sources, null, 2) + '\n')
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
