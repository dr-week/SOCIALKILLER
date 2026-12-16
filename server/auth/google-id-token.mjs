import { createSessionCookie } from './session-cookie.mjs'

const DEFAULT_PUBLIC_GOOGLE_CLIENT_ID =
  '633427712087-kkree1cq8fna3j9rcf76onc2savbf7f3.apps.googleusercontent.com'

export function getExpectedGoogleClientId() {
  return process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || DEFAULT_PUBLIC_GOOGLE_CLIENT_ID
}

/**
 * Verifies a Google Identity Services (GIS) ID token against Google's tokeninfo endpoint
 * and returns a normalized user profile + HttpOnly session cookie.
 */
export async function verifyGoogleIdToken(credential) {
  if (!credential || typeof credential !== 'string') {
    throw new Error('Missing Google credential token')
  }
  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Google token verification failed (${res.status})`)
  }
  const payload = await res.json()
  const expectedAud = getExpectedGoogleClientId()
  if (payload.aud !== expectedAud) {
    throw new Error('Google token audience mismatch')
  }
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) {
    throw new Error('Google token issuer invalid')
  }
  const user = {
    id: payload.sub || 'google-user',
    name: payload.name || payload.email || 'Google User',
    email: payload.email || '',
    picture: payload.picture || '',
    provider: 'google',
  }
  return { user, cookie: createSessionCookie(user) }
}
