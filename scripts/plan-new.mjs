/** Creates specs/<slug>.md from template + Backlog card in specs/KANBAN.md. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const title = process.argv.slice(2).join(' ').trim()
if (!title) { console.error('Usage: pnpm plan:new "<title>"'); process.exit(1) }
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const specPath = `specs/${slug}.md`
if (existsSync(specPath)) { console.error(`Spec exists: ${specPath}`); process.exit(1) }

writeFileSync(specPath, readFileSync('specs/_template.md', 'utf8').replaceAll('<feature-slug>', slug))
const board = readFileSync('specs/KANBAN.md', 'utf8')
writeFileSync('specs/KANBAN.md', board.replace(/(## Backlog\n)/, `$1- [ ] ${title} ([spec](${slug}.md))\n`))
console.log(`Created ${specPath} and Backlog card.`)
