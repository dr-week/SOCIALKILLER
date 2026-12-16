/** Moves a Kanban card (by slug) between columns; enforces WIP<=2 and spec link. */
import { readFileSync, writeFileSync } from 'node:fs'

const COLS = { backlog: 'Backlog', ready: 'Spec Ready', building: 'Building', qa: 'QA / Verify', merged: 'Merged' }
const [slug, col] = process.argv.slice(2)
if (!slug || !COLS[col]) { console.error(`Usage: pnpm kanban:move <slug> <${Object.keys(COLS).join('|')}>`); process.exit(1) }

const lines = readFileSync('specs/KANBAN.md', 'utf8').split('\n')
const idx = lines.findIndex((l) => l.startsWith('- [') && l.includes(`(${slug}.md)`))
if (idx < 0) { console.error(`No card with spec link ${slug}.md`); process.exit(1) }
const card = lines.splice(idx, 1)[0].replace(/^- \[.\]/, col === 'merged' ? '- [x]' : '- [ ]')

const head = lines.findIndex((l) => l.trim() === `## ${COLS[col]}`)
let end = lines.findIndex((l, i) => i > head && l.startsWith('## '))
if (end < 0) end = lines.length
if (col === 'building' && lines.slice(head, end).filter((l) => l.startsWith('- [')).length >= 2) {
  console.error('WIP limit reached: max 2 in Building.'); process.exit(1)
}
lines.splice(head + 1, 0, card)
writeFileSync('specs/KANBAN.md', lines.join('\n'))
console.log(`Moved ${slug} -> ${COLS[col]}`)
