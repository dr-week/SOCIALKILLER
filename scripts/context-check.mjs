/**
 * Verifies .memory-bank/ files exist and flags if active-context.md > 2,000 words.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const dir = join(process.cwd(), '.memory-bank')
const required = ['product-context.md', 'system-architecture.md', 'active-context.md', 'progress.md']

for (const file of required) {
  if (!existsSync(join(dir, file))) {
    console.error(`Missing .memory-bank/${file}`)
    process.exit(1)
  }
}

const activeText = readFileSync(join(dir, 'active-context.md'), 'utf8')
const words = activeText.trim().split(/\s+/).filter(Boolean).length
if (words > 2000) {
  console.error(`ERROR: .memory-bank/active-context.md has ${words} words (limit: 2000). Prune stale items.`)
  process.exit(1)
}

console.log(`Memory Bank OK: all 4 core files present; active-context.md = ${words}/2000 words.`)
