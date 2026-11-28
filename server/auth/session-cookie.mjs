import { createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE_NAME = 'fd_session'
const SECRET = process.env.SESSION_SECRET || 'foundrydesk-local-dev-secret'

function sign(payloadB64) {
  return createHmac('sha256', SECRET).update(payloadB64).digest('base64url')
}

export function createSessionCookie(user) {
  const payload = Buffer.from(JSON.stringify({ ...user, iat: Date.now() })).toString('base64url')
  const sig = sign(payload)
  return `${COOKIE_NAME}=${payload}.${sig}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
}

export function parseCookies(req) {
  const raw = req?.headers?.cookie || ''
  const out = {}
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=')
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim())
  }
  return out
}

export function parseSessionCookie(req) {
  const token = parseCookies(req)[COOKIE_NAME]
  if (!token || !token.includes('.')) return null
  const [payload, sig] = token.split('.')
  const expected = sign(payload)
  if (sig.length !== expected.length) return null
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}
