/**
 * Ecosystem Micro-Module Sub-Routes (/api/engine/assets, /pulse, /cast-audit) (<65 lines)
 */
import { searchCc0Assets } from '../media/cc0-asset-hub.mjs'
import { auditCastContinuity, compileLockedShotPrompts } from '../media/director/cast-lock.mjs'
import { buildContactSheetArgs } from '../media/contact-sheet-qc.mjs'
import { fetchLast30DaysPulse } from '../marketing/watchers/social-pulse-watcher.mjs'

export async function handleContentEngineExtraRoutes({ req, res, url, json, readJsonBody, brandId }) {
  if (req.method === 'GET' && url.pathname === '/api/engine/assets') {
    const query = url.searchParams.get('q') || 'workspace'
    const mediaType = url.searchParams.get('mediaType') || 'images'
    const out = await searchCc0Assets({ query, mediaType })
    return json(res, 200, { success: true, ...out })
  }

  if (req.method === 'POST' && url.pathname === '/api/engine/pulse') {
    const body = await readJsonBody(req).catch(() => ({}))
    const out = await fetchLast30DaysPulse({
      query: body.query || 'local-first software',
      brandId: body.brandId || brandId,
      createBriefs: Boolean(body.createBriefs),
    })
    return json(res, 200, { success: true, ...out })
  }

  if (req.method === 'POST' && url.pathname === '/api/engine/cast-audit') {
    const body = await readJsonBody(req).catch(() => ({}))
    const audit = auditCastContinuity({ castId: body.castId, shots: body.shots || [] })
    const compiled = compileLockedShotPrompts({ castId: body.castId, shots: body.shots || [] })
    const contactSheet = buildContactSheetArgs({ durationSec: body.durationSec || 18 })
    return json(res, 200, { success: true, audit, compiled, contactSheet })
  }

  return false
}
