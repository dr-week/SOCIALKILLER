import { startGoogleOAuth, completeGoogleOAuth, getSessionUser, getUserOAuthToken, createSessionCookie, clearSessionCookie } from '../auth/google-oauth.mjs'
import { verifyGoogleIdToken } from '../auth/google-id-token.mjs'
import { saveUserData, loadUserData } from '../storage/local-user-store.mjs'
import { backupUserToDrive, restoreUserFromDrive } from '../storage/gdrive-sync.mjs'

export async function handleAuthRoutes({ req, res, url, json, readJsonBody }) {
  const path = url.pathname
  if (!path.startsWith('/api/auth') && !path.startsWith('/api/storage')) return false

  if (req.method === 'GET' && path === '/api/auth/me') {
    return json(res, 200, { ok: true, user: getSessionUser(req) })
  }
  if (req.method === 'POST' && path === '/api/auth/google/verify') {
    try {
      const body = await readJsonBody(req)
      const { user, cookie } = await verifyGoogleIdToken(body?.credential)
      res.setHeader('Set-Cookie', cookie)
      return json(res, 200, { ok: true, user })
    } catch (err) {
      return json(res, 401, { ok: false, error: err instanceof Error ? err.message : 'Invalid token' })
    }
  }
  if (req.method === 'GET' && path === '/api/auth/google/start') {
    const redirectUri = `${url.origin}/api/auth/google/callback`
    const result = startGoogleOAuth(redirectUri)
    if (result.mode === 'guest') {
      res.setHeader('Set-Cookie', createSessionCookie(result.user))
      return json(res, 200, { ok: true, ...result })
    }
    return json(res, 200, { ok: true, ...result })
  }
  if (req.method === 'GET' && path === '/api/auth/google/callback') {
    const code = url.searchParams.get('code') || ''
    const state = url.searchParams.get('state') || ''
    const { cookie } = await completeGoogleOAuth(code, state)
    res.writeHead(302, { 'Set-Cookie': cookie, Location: '/' })
    res.end()
    return true
  }
  if (req.method === 'POST' && path === '/api/auth/logout') {
    res.setHeader('Set-Cookie', clearSessionCookie())
    return json(res, 200, { ok: true })
  }
  if (req.method === 'POST' && path === '/api/storage/local') {
    const user = getSessionUser(req)
    const body = await readJsonBody(req)
    saveUserData(user.id, body.key || 'workspace', body.data || {})
    return json(res, 200, { ok: true, userId: user.id })
  }
  if (req.method === 'GET' && path === '/api/storage/local') {
    const user = getSessionUser(req)
    const key = url.searchParams.get('key') || 'workspace'
    return json(res, 200, { ok: true, data: loadUserData(user.id, key) })
  }
  if (req.method === 'POST' && path === '/api/storage/gdrive/sync') {
    const user = getSessionUser(req)
    const token = getUserOAuthToken(user.id)
    const body = await readJsonBody(req)
    const result = body.direction === 'restore' ? await restoreUserFromDrive(user.id, token) : await backupUserToDrive(user.id, token)
    return json(res, 200, { ok: true, ...result })
  }
  return false
}
