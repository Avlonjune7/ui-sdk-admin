import { spawn } from 'node:child_process'
import { performance } from 'node:perf_hooks'

const tasks = [
  { name: 'format', command: 'pnpm exec prettier --check .' },
  { name: 'typecheck', command: 'pnpm exec tsc -b --pretty false' },
  { name: 'lint', command: 'pnpm exec eslint .' },
  { name: 'knip', command: 'pnpm exec knip' },
  { name: 'test', command: 'pnpm exec vitest run --browser.headless' },
  { name: 'build', command: 'pnpm exec vite build' },
]

function runTask({ name, command }) {
  const start = performance.now()
  return new Promise((resolve) => {
    const child = spawn(command, {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env, FORCE_COLOR: '1' },
    })

    const chunks = []
    child.stdout.on('data', (d) => chunks.push(d))
    child.stderr.on('data', (d) => chunks.push(d))

    child.on('error', (err) => {
      const durationSec = ((performance.now() - start) / 1000).toFixed(2)
      resolve({
        name,
        code: 1,
        durationSec,
        output: String(err),
      })
    })

    child.on('close', (code) => {
      const durationSec = ((performance.now() - start) / 1000).toFixed(2)
      resolve({
        name,
        code: code ?? 1,
        durationSec,
        output: Buffer.concat(chunks).toString('utf8').trim(),
      })
    })
  })
}

const suiteStart = performance.now()
const results = await Promise.all(tasks.map(runTask))
const totalSec = ((performance.now() - suiteStart) / 1000).toFixed(2)

let exitCode = 0
for (const res of results) {
  const badge = res.code === 0 ? 'PASS' : `FAIL (exit ${res.code})`
  process.stdout.write(`[${badge}] ${res.name} (${res.durationSec}s)\n`)
  if (res.code !== 0) {
    if (exitCode === 0) exitCode = res.code
    if (res.output) {
      process.stderr.write(`${res.output}\n\n`)
    }
  }
}

process.stdout.write(`Total check time: ${totalSec}s\n`)
process.exit(exitCode)
