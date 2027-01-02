import { readFileSync } from 'node:fs'
import ts from 'typescript'

export const ui = 'src/components/ui'
export const manifest = 'scripts/ui-sources.json'
export const read = (file) => readFileSync(file, 'utf8')

// Keep styling, variants and props editable. Compare actual TSX nodes, not comments.
export function structure(source) {
  const tree = ts.createSourceFile('ui.tsx', source, ts.ScriptTarget.Latest)
  const parts = new Set()
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      const path = node.moduleSpecifier?.text
      if (path?.startsWith('@ui-sdk/react/')) parts.add(path)
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      parts.add(node.tagName.getText(tree))
    }
    ts.forEachChild(node, visit)
  }
  visit(tree)
  return [...parts].sort().join(' ')
}

export function verifySource(file, source, sources) {
  const { inherited, shadcn, exceptions } = sources
  const records = [inherited, shadcn, exceptions].filter((group) =>
    Object.hasOwn(group, file)
  )
  if (records.length !== 1)
    throw new Error(
      `${file}: expected one source. Use pnpm ui:add <name> for official components.`
    )
  const official = shadcn[file]
  if (
    official &&
    (!/^[a-z][a-z0-9-]*$/.test(official.item) ||
      !/^[a-f0-9]{64}$/.test(official.sha256))
  )
    throw new Error(`${file}: invalid shadcn record`)
  if (Object.hasOwn(exceptions, file)) {
    if (!exceptions[file]?.reason?.trim())
      throw new Error(`${file}: document the missing capability`)
  }
  const expected =
    inherited[file] ?? official?.structure ?? exceptions[file]?.structure
  if (typeof expected !== 'string' || structure(source) !== expected)
    throw new Error(
      `${file}: UI SDK imports or JSX elements changed. Review against the original component.`
    )
}
