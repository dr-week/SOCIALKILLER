// Auto-generates modular AI-readable docs under docs/modules/ (<150 LOC each).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../', import.meta.url)))
const outDir = join(root, 'docs/modules')
const AREAS = [
  { id: 'bots', title: 'Bots & Agentic Orchestration', dir: 'src/features/bots' },
  { id: 'content-engine', title: 'Script Engine v2', dir: 'server/content-engine' },
  { id: 'server', title: 'Backend API & Routes', dir: 'server/routes' },
  { id: 'workers', title: 'Edge Chat Proxy', dir: 'workers/chat-proxy' },
  { id: 'sdlc', title: 'SDLC, Gates & Automation', dir: 'scripts' },
]

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(ts|mjs|vue)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(p)
  }
  return out.sort()
}

function firstComment(src) {
  const m = src.match(/^\s*(?:\/\/\s*(.+)|\/\*\*?\s*([^*\n]+))/)
  return (m && (m[1] || m[2]) || '').trim().slice(0, 90)
}

export function generateModularDocs() {
  mkdirSync(outDir, { recursive: true })
  const indexLines = ['# Modular Docs Index (Auto-Generated)', '', 'Run `pnpm docs:gen` (also runs on `prebuild`) to refresh.', '']

  for (const area of AREAS) {
    const abs = join(root, area.dir)
    let files = []
    try { files = walk(abs) } catch { continue }
    const lines = [`# ${area.title}`, '', `Source: \`${area.dir}/\``, '']
    for (const f of files.slice(0, 120)) {
      const rel = relative(root, f).replaceAll('\\', '/')
      const note = firstComment(readFileSync(f, 'utf8'))
      lines.push(`- \`${rel}\`${note ? ` — ${note}` : ''}`)
    }
    writeFileSync(join(outDir, `${area.id}.md`), lines.join('\n') + '\n')
    indexLines.push(`- [${area.title}](./${area.id}.md) (\`${area.dir}/\`, ${files.length} files)`)
  }

  writeFileSync(join(outDir, 'INDEX.md'), indexLines.join('\n') + '\n')
  return AREAS.length
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const count = generateModularDocs()
  console.log(`docs:gen OK (${count} module docs -> docs/modules/INDEX.md)`)
}
