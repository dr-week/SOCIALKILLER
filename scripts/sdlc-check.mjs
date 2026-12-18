/**
 * 5-Stage Hybrid SDLC Validator & Crash-DB-to-Backlog Triage CLI (<125 lines)
 * Usage:
 *   node scripts/sdlc-check.mjs           -> Enforces Kanban WIP <= 2 & Stage 1 spec links
 *   node scripts/sdlc-check.mjs --triage  -> Stage 5 Ops feedback loop (SQLite bot_crashes -> Backlog)
 *   node scripts/sdlc-check.mjs --json    -> Machine-readable JSON output for CLI-Anything
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath, pathToFileURL } from 'node:url'

const rootDir = resolve(fileURLToPath(new URL('../', import.meta.url)))
const MAX_BUILDING_WIP = 2

export function parseKanbanMarkdown(markdown = '', specsDir = join(rootDir, 'specs')) {
  const columns = { backlog: [], specReady: [], building: [], qaVerify: [], merged: [] }
  let current = null

  for (const rawLine of String(markdown).split(/\r?\n/)) {
    const line = rawLine.trim()
    if (/^##\s+Backlog/i.test(line)) current = 'backlog'
    else if (/^##\s+Spec Ready/i.test(line)) current = 'specReady'
    else if (/^##\s+Building/i.test(line)) current = 'building'
    else if (/^##\s+QA\s*\/\s*Verify/i.test(line)) current = 'qaVerify'
    else if (/^##\s+Merged/i.test(line)) current = 'merged'
    else if (current && /^-\s*\[[ xX]\]\s+/.test(line)) {
      const specMatch = line.match(/\]\((?:specs\/)?([a-zA-Z0-9._-]+\.md)\)/)
      const specFile = specMatch ? specMatch[1] : null
      const specExists = specFile ? existsSync(join(specsDir, specFile)) : false
      columns[current].push({ text: line, specFile, specExists })
    }
  }

  const errors = []
  if (columns.building.length > MAX_BUILDING_WIP) {
    errors.push(`Kanban WIP limit exceeded: ${columns.building.length} items in Building (max ${MAX_BUILDING_WIP}).`)
  }
  for (const colName of ['specReady', 'building']) {
    for (const item of columns[colName]) {
      if (!item.specFile || !item.specExists) {
        errors.push(`Stage 1 Spec Gate failed in ${colName}: "${item.text}" must link an existing specs/<slug>.md file.`)
      }
    }
  }

  return {
    ok: errors.length === 0,
    maxWip: MAX_BUILDING_WIP,
    wipCount: columns.building.length,
    counts: Object.fromEntries(Object.entries(columns).map(([k, v]) => [k, v.length])),
    errors,
  }
}

export function triageOpsCrashDatabase(dbPath = join(rootDir, '.data', 'followdesk.sqlite')) {
  if (!existsSync(dbPath)) {
    return { dbPresent: false, crashClusters: [], recentLessons: [] }
  }
  try {
    const db = new DatabaseSync(dbPath, { readOnly: true })
    const tables = new Set(db.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all().map((t) => t.name))
    const crashClusters = tables.has('bot_crashes')
      ? db.prepare(`SELECT errorCode, COUNT(*) AS occurrences, MAX(createdAt) AS lastSeen FROM bot_crashes GROUP BY errorCode ORDER BY occurrences DESC LIMIT 5`).all()
      : []
    const recentLessons = tables.has('bot_lessons')
      ? db.prepare(`SELECT errorCode, lessonHint, occurrences FROM bot_lessons ORDER BY occurrences DESC LIMIT 5`).all()
      : []
    db.close()
    return { dbPresent: true, crashClusters, recentLessons }
  } catch (err) {
    return { dbPresent: true, error: err.message, crashClusters: [], recentLessons: [] }
  }
}

export function runSdlcCheck({ root = rootDir, triage = false } = {}) {
  const kanbanPath = join(root, 'specs', 'KANBAN.md')
  if (!existsSync(kanbanPath)) {
    return { ok: false, errors: ['Missing specs/KANBAN.md'] }
  }
  const kanban = parseKanbanMarkdown(readFileSync(kanbanPath, 'utf8'), join(root, 'specs'))
  const opsTriage = triage ? triageOpsCrashDatabase(join(root, '.data', 'followdesk.sqlite')) : undefined
  return { ...kanban, ...(opsTriage ? { opsTriage } : {}) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2)
  const report = runSdlcCheck({ triage: args.includes('--triage') })
  if (args.includes('--json')) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(`Hybrid SDLC Check: WIP=${report.wipCount}/${report.maxWip} · Backlog=${report.counts?.backlog ?? 0} · Merged=${report.counts?.merged ?? 0}`)
    if (report.opsTriage) {
      console.log(`Stage 5 Crash Triage: ${report.opsTriage.crashClusters.length} recurring cluster(s), ${report.opsTriage.recentLessons.length} recorded lesson(s).`)
    }
    for (const err of report.errors) console.error(`  FAIL: ${err}`)
  }
  if (!report.ok) process.exitCode = 1
}
