import { rmSync } from 'node:fs'
import path from 'node:path'

export default function globalSetup() {
  // Prune stale failure screenshots/attachments from prior runs so .vitest never accumulates unboundedly.
  rmSync(path.resolve(process.cwd(), '.vitest/attachments'), {
    recursive: true,
    force: true,
  })
}
