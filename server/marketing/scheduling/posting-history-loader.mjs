/**
 * Loads posting history & YouTube upload logs from agent-knowledge/data/
 * to prevent duplicate dates, times, and captions.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

function parseCsvLines(filePath) {
  if (!existsSync(filePath)) return []
  const raw = readFileSync(filePath, 'utf8').trim()
  if (!raw) return []
  const lines = raw.split(/\r?\n/)
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''))
    const row = {}
    headers.forEach((h, i) => { row[h] = cols[i] || '' })
    return row
  })
}

export function loadPostingHistory(rootDir = process.cwd()) {
  const dataDir = join(rootDir, 'agent-knowledge', 'data')
  const posts = parseCsvLines(join(dataDir, '2026-12-16_danger-labs-posting-database.csv'))
  const yt = parseCsvLines(join(dataDir, '2026-12-10_youtube-upload-log.csv'))

  const captions = posts.map(r => r.caption || r.Caption || '').filter(Boolean)
  const usedSlots = new Set(
    posts.map(r => `${(r.platform || r.Platform || '').toLowerCase()}|${r.date || r.Date || ''}|${r.time || r.Time || ''}`)
  )
  const youtubeTitles = yt.map(r => r.title || r.Title || '').filter(Boolean)

  return { postCount: posts.length, youtubeCount: yt.length, captions, usedSlots, youtubeTitles }
}

export function isSlotTaken(dateStr, timeStr, platform = 'meta', usedSlots = new Set()) {
  const key = `${String(platform).toLowerCase()}|${dateStr}|${timeStr}`
  return usedSlots.has(key)
}
