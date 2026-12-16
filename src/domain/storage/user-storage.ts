import { ref } from 'vue'
import { loadGoogleGis, promptGoogleOneTap, verifyGoogleCredential } from './google-gis'

export type StorageTarget = 'local-folder' | 'browser-offline' | 'google-drive'

export interface AuthUser {
  id: string
  name: string
  email: string
  picture?: string
  provider: 'google' | 'offline'
}

const STORAGE_KEY = 'fd_storage_target'
const USER_KEY = 'fd_user_session'
const GUEST_USER: AuthUser = { id: 'local-guest', name: 'Local Guest', email: 'guest@localhost', provider: 'offline' }

function readCachedUser(): AuthUser {
  if (typeof localStorage === 'undefined') return GUEST_USER
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AuthUser
      if (parsed?.id && parsed?.name) return parsed
    }
  } catch { /* ignore */ }
  return GUEST_USER
}

const storageTarget = ref<StorageTarget>(
  (typeof localStorage !== 'undefined' && (localStorage.getItem(STORAGE_KEY) as StorageTarget)) || 'local-folder',
)
const currentUser = ref<AuthUser>(readCachedUser())
const authError = ref('')

function persistUser(user: AuthUser) {
  currentUser.value = user
  if (typeof localStorage !== 'undefined') localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function setStorageTarget(target: StorageTarget) {
  storageTarget.value = target
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, target)
  if (typeof document !== 'undefined') {
    document.cookie = `${STORAGE_KEY}=${target}; Path=/; SameSite=Lax; Max-Age=2592000`
  }
}

export async function applyGoogleCredential(credential: string) {
  authError.value = ''
  try {
    const user = await verifyGoogleCredential(credential)
    persistUser(user)
  } catch (err) {
    authError.value = err instanceof Error ? err.message : 'Google sign-in failed'
  }
}

export async function refreshAuthUser() {
  try {
    const res = await fetch('/api/auth/me')
    if (res.ok) {
      const data = await res.json()
      if (data?.user && (data.user.provider === 'google' || currentUser.value.provider !== 'google')) {
        persistUser(data.user)
        return
      }
    }
  } catch { /* static / offline mode */ }
  currentUser.value = readCachedUser()
}

export async function signInWithGoogle() {
  authError.value = ''
  const prompted = await promptGoogleOneTap(applyGoogleCredential)
  if (prompted) return
  try {
    const res = await fetch('/api/auth/google/start')
    if (!res.ok) return
    const data = await res.json()
    if (data.mode === 'oauth' && data.authUrl) { window.location.href = data.authUrl; return }
    if (data.user) persistUser(data.user)
  } catch { /* offline guest mode */ }
}

export async function signOut() {
  try { await fetch('/api/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
  try { (await loadGoogleGis())?.disableAutoSelect() } catch { /* ignore */ }
  currentUser.value = GUEST_USER
  if (typeof localStorage !== 'undefined') localStorage.removeItem(USER_KEY)
}

export function useUserStorage() {
  return {
    storageTarget,
    currentUser,
    authError,
    setStorageTarget,
    refreshAuthUser,
    applyGoogleCredential,
    signInWithGoogle,
    signOut,
  }
}
