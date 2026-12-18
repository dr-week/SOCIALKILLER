// Fails only on NEW jscpd clones vs scripts/jscpd-baseline.json. Use --update-baseline to accept.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../', import.meta.url)))
const baselinePath = resolve(root, 'scripts/jscpd-baseline.json')
const reportPath = resolve(root, '.jscpd/jscpd-report.json')

function runJscpd() {
  const bin = resolve(root, 'node_modules/.bin/jscpd')
  try {
    execFileSync(bin, ['--config', '.jscpd.json', '--silent'], { cwd: root, stdio: 'pipe' })
  } catch (error) {
    if (!existsSync(reportPath)) throw error
  }
  return JSON.parse(readFileSync(reportPath, 'utf8')).duplicates || []
}

function fingerprint(d) {
  const files = [d.firstFile.name, d.secondFile.name].sort().join('|')
  const body = String(d.fragment || '').replace(/\s+/g, ' ').trim()
  return createHash('sha1').update(files + '\n' + body).digest('hex').slice(0, 16)
}

const clones = runJscpd().map(d => ({
  id: fingerprint(d),
  files: [d.firstFile.name, d.secondFile.name],
  lines: d.lines
}))

if (process.argv.includes('--update-baseline')) {
  writeFileSync(baselinePath, JSON.stringify(clones.map(c => c.id).sort(), null, 1) + '\n')
  console.log(`check:dupes baseline updated (${clones.length} clones)`)
  process.exit(0)
}

const known = new Set(existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : [])
const fresh = clones.filter(c => !known.has(c.id))
if (fresh.length) {
  console.error(`check:dupes FAILED: ${fresh.length} new duplicate block(s). Reuse existing code (see .memory-bank/module-index.md).`)
  fresh.forEach(c => console.error(` - ${c.lines} lines: ${c.files.join(' <-> ')}`))
  process.exit(1)
}
console.log(`check:dupes OK (${clones.length} baseline clones, 0 new)`)
