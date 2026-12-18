import { db } from '../db/sqlite-engine.mjs'

db.exec(`
  CREATE TABLE IF NOT EXISTS keyword_triggers (
    id TEXT PRIMARY KEY,
    brandId TEXT NOT NULL,
    keyword TEXT NOT NULL,
    action TEXT NOT NULL DEFAULT 'dm_reply',
    replyTemplate TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 1,
    updatedAt TEXT NOT NULL
  )
`)

const listStmt = db.prepare('SELECT id, brandId, keyword, action, replyTemplate, enabled FROM keyword_triggers WHERE brandId = ? ORDER BY updatedAt DESC')
const upsertStmt = db.prepare(`
  INSERT INTO keyword_triggers (id, brandId, keyword, action, replyTemplate, enabled, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    keyword = excluded.keyword,
    action = excluded.action,
    replyTemplate = excluded.replyTemplate,
    enabled = excluded.enabled,
    updatedAt = excluded.updatedAt
`)
const deleteStmt = db.prepare('DELETE FROM keyword_triggers WHERE id = ? AND brandId = ?')

async function readBody(req) {
  let raw = ''
  for await (const chunk of req) raw += chunk
  return raw ? JSON.parse(raw) : {}
}

export async function handleTriggersRoutes(req, res, url, json) {
  if (!url.pathname.startsWith('/api/triggers')) return false

  if (req.method === 'GET' && url.pathname === '/api/triggers') {
    const brandId = url.searchParams.get('brandId') || 'default'
    const rows = listStmt.all(brandId).map(r => ({ ...r, enabled: Boolean(r.enabled) }))
    json(res, 200, { triggers: rows })
    return true
  }

  if (req.method === 'POST' && url.pathname === '/api/triggers') {
    const b = await readBody(req)
    const id = String(b.id || `trg_${Date.now()}`)
    const brandId = String(b.brandId || 'default')
    const keyword = String(b.keyword || '').trim().toUpperCase().slice(0, 32)
    if (!keyword) { json(res, 400, { error: 'keyword required' }); return true }
    const action = String(b.action || 'dm_reply')
    const replyTemplate = String(b.replyTemplate || '').slice(0, 500)
    const enabled = b.enabled === false ? 0 : 1
    upsertStmt.run(id, brandId, keyword, action, replyTemplate, enabled, new Date().toISOString())
    json(res, 200, { ok: true, id })
    return true
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/triggers/')) {
    const id = decodeURIComponent(url.pathname.slice('/api/triggers/'.length))
    const brandId = url.searchParams.get('brandId') || 'default'
    deleteStmt.run(id, brandId)
    json(res, 200, { ok: true })
    return true
  }

  return false
}
