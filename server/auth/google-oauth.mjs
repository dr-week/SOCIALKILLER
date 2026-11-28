import { randomBytes, createHash } from 'node:crypto'
import { createSessionCookie, clearSessionCookie, parseSessionCookie } from './session-cookie.mjs'

const pkceStore = new Map()
const tokenVault = new Map()

export function isGoogleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

export function startGoogleOAuth(redirectUri) {
  if (!isGoogleOAuthConfigured()) {
    return { mode: 'guest', user: { id: 'local-guest', name: 'Local Guest', email: 'guest@localhost', provider: 'offline' } }
  }
  const state = randomBytes(16).toString('hex')
  const verifier = randomBytes(32).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  pkceStore.set(state, { verifier, redirectUri, createdAt: Date.now() })
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile https://www.googleapis.com/auth/drive.appdata',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    access_type: 'offline',
  })
  return { mode: 'oauth', authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params}` }
}

export async function completeGoogleOAuth(code, state) {
  const entry = pkceStore.get(state)
  if (!entry) throw new Error('Invalid or expired OAuth state')
  pkceStore.delete(state)
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID || '',
      client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
      redirect_uri: entry.redirectUri,
      grant_type: 'authorization_code',
      code_verifier: entry.verifier,
    }),
  })
  if (!res.ok) throw new Error(`OAuth token exchange failed: ${res.status}`)
  const tokens = await res.json()
  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  })
  const profile = userRes.ok ? await userRes.json() : {}
  const user = { id: profile.sub || 'google-user', name: profile.name || 'Google User', email: profile.email || '', provider: 'google' }
  tokenVault.set(user.id, tokens)
  return { user, cookie: createSessionCookie(user) }
}

export function getSessionUser(req) {
  return parseSessionCookie(req) || { id: 'local-guest', name: 'Local Guest', email: 'guest@localhost', provider: 'offline' }
}

export function getUserOAuthToken(userId) {
  return tokenVault.get(userId)?.access_token || null
}

export { createSessionCookie, clearSessionCookie }
