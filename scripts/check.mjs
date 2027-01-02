import { spawn } from 'node:child_process'
import { delimiter, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'

// Resolve project tools directly, including when launched with node.
const toolPath = [resolve('node_modules/.bin'), process.env.PATH].join(
  delimiter
)
const serial = process.argv.includes('--serial')
const tasks = [
  { name: 'format', command: 'prettier --check .' },
  { name: 'typecheck', command: 'tsc -b --pretty false' },
  { name: 'lint', command: 'eslint .' },
  { name: 'ui', command: 'pnpm check:ui' },
  { name: 'knip', command: 'knip' },
  { name: 'test', command: 'vitest run --browser.headless' },
  { name: 'build', command: 'vite build' },
]

function runTask({ name, command }) {
  const start = performance.now()
  return new Promise((resolve) => {
    const child = spawn(command, {
      stdio: serial ? 'inherit' : ['ignore', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env, PATH: toolPath },
    })

    const chunks = []
    child.stdout?.on('data', (d) => chunks.push(d))
    child.stderr?.on('data', (d) => chunks.push(d))

    function finish(code, output) {
      resolve({
        name,
        code: code ?? 1,
        durationSec: ((performance.now() - start) / 1000).toFixed(2),
        output,
      })
    }

    child.on('error', (err) => finish(1, String(err)))
    child.on('close', (code) => {
      finish(code, Buffer.concat(chunks).toString('utf8').trim())
    })
  })
}

if (serial) {
  for (const task of tasks) {
    const { code, output } = await runTask(task)
    if (output) process.stderr.write(output + '\n')
    if (code !== 0) process.exit(code)
  }
  process.exit(0)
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
process.exitCode = exitCode
