// Compact gate runner: one line per gate, trimmed failures, 2-attempt cap. Usage: pnpm gate [--all] [extra-script...]
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const DEFAULT_GATES = ['context:check', 'check:file-size', 'check:dupes', 'build', 'lint']
const MAX_ERROR_LINES = 15
const MAX_ATTEMPTS = 2
const ERROR_RE = /error|✖|\bFAIL\b|not ok|TS\d{4}|Cannot find|SyntaxError/i

export function extractFailureLines(output, limit = MAX_ERROR_LINES) {
  const lines = output.split('\n').map(l => l.trimEnd()).filter(Boolean)
  const hits = lines.filter(l => ERROR_RE.test(l))
  const picked = (hits.length ? hits : lines.slice(-limit)).slice(0, limit)
  return picked.map(l => l.slice(0, 200))
}

export function nextAttempt(state, name, passed) {
  const next = { ...state }
  if (passed) delete next[name]
  else next[name] = (next[name] || 0) + 1
  return next
}

export function shouldStop(state, name) {
  return (state[name] || 0) > MAX_ATTEMPTS
}

function loadState(file) {
  try { return JSON.parse(readFileSync(file, 'utf8')) } catch { return {} }
}

function runGate(name) {
  const started = Date.now()
  const r = spawnSync('pnpm', ['run', name], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const output = `${r.stdout || ''}\n${r.stderr || ''}`
  writeFileSync(`.gate/${name.replace(/[^\w-]/g, '_')}.log`, output)
  return { ok: r.status === 0, status: r.status, output, secs: ((Date.now() - started) / 1000).toFixed(1) }
}

function main() {
  const args = process.argv.slice(2)
  const all = args.includes('--all')
  const gates = [...DEFAULT_GATES, ...args.filter(a => !a.startsWith('--'))]
  mkdirSync('.gate', { recursive: true })
  const stateFile = '.gate/attempts.json'
  let state = existsSync(stateFile) ? loadState(stateFile) : {}
  let failed = false
  for (const name of gates) {
    const res = runGate(name)
    state = nextAttempt(state, name, res.ok)
    if (res.ok) { console.log(`PASS ${name} ${res.secs}s`); continue }
    failed = true
    console.log(`FAIL ${name} exit=${res.status} log=.gate/${name.replace(/[^\w-]/g, '_')}.log`)
    extractFailureLines(res.output).forEach(l => console.log(`  ${l}`))
    if (shouldStop(state, name)) console.log(`STOP: ${MAX_ATTEMPTS} fix attempts used on "${name}". Explain the blocker to the user instead of retrying.`)
    if (!all) break
  }
  writeFileSync(stateFile, JSON.stringify(state))
  process.exit(failed ? 1 : 0)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
