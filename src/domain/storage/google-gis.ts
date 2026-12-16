import type { AuthUser } from './user-storage'

export const PUBLIC_GOOGLE_CLIENT_ID =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID ||
  '633427712087-kkree1cq8fna3j9rcf76onc2savbf7f3.apps.googleusercontent.com'

interface GisCredentialResponse {
  credential?: string
}

interface GisAccountsId {
  initialize: (cfg: {
    client_id: string
    callback: (res: GisCredentialResponse) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
  }) => void
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void
  prompt: () => void
  disableAutoSelect: () => void
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GisAccountsId } }
  }
}

export function getGisHint(): string {
  if (!PUBLIC_GOOGLE_CLIENT_ID) return 'Google Client ID missing: set VITE_GOOGLE_CLIENT_ID.'
  if (typeof window !== 'undefined' && !window.google?.accounts?.id) {
    return 'Google script blocked or offline. Check ad-blockers/network, or continue as Guest (Demo Mode).'
  }
  return `If Google shows origin_mismatch, add ${typeof window !== 'undefined' ? window.location.origin : 'this origin'} to Authorized JavaScript origins.`
}

let scriptPromise: Promise<GisAccountsId | null> | null = null
let activeCallback: ((credential: string) => void) | null = null
let initialized = false

export function loadGoogleGis(): Promise<GisAccountsId | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google?.accounts?.id || null)
    script.onerror = () => resolve(null)
    document.head.appendChild(script)
  })
  return scriptPromise
}

async function ensureInitialized(onCredential: (credential: string) => void): Promise<GisAccountsId | null> {
  activeCallback = onCredential
  const gis = await loadGoogleGis()
  if (!gis) return null
  if (!initialized) {
    gis.initialize({
      client_id: PUBLIC_GOOGLE_CLIENT_ID,
      callback: (res) => { if (res.credential && activeCallback) activeCallback(res.credential) },
      cancel_on_tap_outside: true,
    })
    initialized = true
  }
  return gis
}

export async function mountGoogleSignInButton(
  container: HTMLElement,
  onCredential: (credential: string) => void,
): Promise<boolean> {
  const gis = await ensureInitialized(onCredential)
  if (!gis) return false
  container.innerHTML = ''
  gis.renderButton(container, {
    theme: 'filled_black',
    size: 'medium',
    shape: 'pill',
    text: 'signin_with',
    logo_alignment: 'left',
    width: 210,
  })
  return true
}

export async function promptGoogleOneTap(onCredential: (credential: string) => void): Promise<boolean> {
  const gis = await ensureInitialized(onCredential)
  if (!gis) return false
  gis.prompt()
  return true
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const part = token.split('.')[1]
  if (!part) throw new Error('Invalid JWT')
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const json = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join(''),
  )
  return JSON.parse(json)
}

/** Verifies ID token via backend when online; validates claims client-side on static GitHub Pages. */
export async function verifyGoogleCredential(credential: string): Promise<AuthUser> {
  try {
    const res = await fetch('/api/auth/google/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
    if (res.ok) {
      const data = await res.json()
      if (data?.user) return data.user as AuthUser
    }
  } catch { /* static GitHub Pages fallback */ }

  const p = decodeJwtPayload(credential)
  if (p.aud !== PUBLIC_GOOGLE_CLIENT_ID) throw new Error('Google Client ID mismatch')
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(String(p.iss))) {
    throw new Error('Invalid Google token issuer')
  }
  if (typeof p.exp === 'number' && p.exp * 1000 < Date.now()) throw new Error('Google token expired')

  return {
    id: String(p.sub || 'google-user'),
    name: String(p.name || p.email || 'Google User'),
    email: String(p.email || ''),
    picture: p.picture ? String(p.picture) : undefined,
    provider: 'google',
  }
}
