import { db } from '../db/sqlite-engine.mjs'
import { getSessionUser } from '../auth/google-oauth.mjs'
import { createBotTelemetryRepo } from './telemetry/bot-telemetry-repo.mjs'
import { controlBrowserSession, getOrCreateBrowserSession } from './browser/browser-session.mjs'
import { createBotOrchestrator } from './bot-orchestrator.mjs'
import { handleInternalAppsBridge } from './tools/internal-apps-bridge.mjs'

export function createBotRoutes({ database = db, rootDir = process.cwd(), aiRouter } = {}) {
  const telemetry = createBotTelemetryRepo(database, { rootDir })
  const runBotTurn = createBotOrchestrator({ telemetry, ...(aiRouter ? { aiRouter } : {}), rootDir })

  return async function handleBotRoutes({ req, res, url, json, readJsonBody }) {
    const path = url.pathname
    if (!path.startsWith('/api/bots')) return false
    if (await handleInternalAppsBridge(req, res, url, json, () => readJsonBody(req).catch(() => ({})))) return true

    const sessionUser = getSessionUser(req)

    if (req.method === 'GET' && path === '/api/bots/status') {
      const brandId = url.searchParams.get('brandId') || 'default'
      const userId = url.searchParams.get('userId') || sessionUser.id
      const browser = getOrCreateBrowserSession({ userId, brandId, rootDir })
      return json(res, 200, {
        ok: true,
        userId: browser.userId,
        brandId: browser.brandId,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        browserStatus: browser.status,
      })
    }

    if (req.method === 'GET' && path === '/api/bots/telemetry') {
      const brandId = url.searchParams.get('brandId') || 'default'
      const userId = url.searchParams.get('userId') || sessionUser.id
      return json(res, 200, { ok: true, ...telemetry.getWorkspaceTelemetry({ userId, brandId }) })
    }

    if (req.method === 'GET' && path === '/api/bots/browser') {
      const brandId = url.searchParams.get('brandId') || 'default'
      const userId = url.searchParams.get('userId') || sessionUser.id
      const s = getOrCreateBrowserSession({ userId, brandId, rootDir })
      return json(res, 200, { ok: true, session: { ...s, profileDir: undefined } })
    }

    if (req.method === 'POST' && path === '/api/bots/browser') {
      const body = await readJsonBody(req).catch(() => ({}))
      const userId = body.userId || sessionUser.id
      const brandId = body.brandId || 'default'
      const session = controlBrowserSession({
        userId,
        brandId,
        command: String(body.command || 'inspect'),
        target: String(body.target || 'linkedin'),
        reason: String(body.reason || ''),
        rootDir,
      })
      return json(res, 200, { ok: true, session })
    }

    if (req.method === 'POST' && path === '/api/bots/chat') {
      const body = await readJsonBody(req).catch(() => null)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json(res, 400, { ok: false, error: 'Request body must be a JSON object.' })
      }
      const text = String(body.text || '').trim()
      if (!text) return json(res, 400, { ok: false, error: 'Message text is required.' })
      if (text.length > 4000) return json(res, 400, { ok: false, error: 'Message text exceeds 4000 chars.' })

      const byokHeader = req.headers?.['x-byok-key']
      const out = await runBotTurn({
        ...body,
        userId: body.userId || sessionUser.id,
        byokKey: typeof byokHeader === 'string' ? byokHeader.trim() : '',
      })
      return json(res, 200, { ok: true, ...out })
    }

    return json(res, 404, { ok: false, error: 'Bot endpoint not found.' })
  }
}

export const handleBotRoutes = createBotRoutes()
