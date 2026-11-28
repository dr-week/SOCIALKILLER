import { ref } from 'vue'

export type StorageTarget = 'local-folder' | 'browser-offline' | 'google-drive'

export interface AuthUser {
  id: string
  name: string
  email: string
  provider: 'google' | 'offline'
}

const STORAGE_KEY = 'fd_storage_target'
const USER_KEY = 'fd_user_session'

const storageTarget = ref<StorageTarget>((typeof localStorage !== 'undefined' && (localStorage.getItem(STORAGE_KEY) as StorageTarget)) || 'local-folder')
const currentUser = ref<AuthUser>({ id: 'local-guest', name: 'Local Guest', email: 'guest@localhost', provider: 'offline' })

export function setStorageTarget(target: StorageTarget) {
  storageTarget.value = target
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, target)
  if (typeof document !== 'undefined') document.cookie = `${STORAGE_KEY}=${target}; Path=/; SameSite=Lax; Max-Age=2592000`
}

export async function refreshAuthUser() {
  try {
    const res = await fetch('/api/auth/me')
    if (res.ok) {
      const data = await res.json()
      if (data?.user) {
        currentUser.value = data.user
        if (typeof localStorage !== 'undefined') localStorage.setItem(USER_KEY, JSON.stringify(data.user))
        return
      }
    }
  } catch { /* static / offline mode */ }
  if (typeof localStorage !== 'undefined') {
    const cached = localStorage.getItem(USER_KEY)
    if (cached) try { currentUser.value = JSON.parse(cached) } catch { /* ignore */ }
  }
}

export async function signInWithGoogle() {
  try {
    const res = await fetch('/api/auth/google/start')
    if (!res.ok) return
    const data = await res.json()
    if (data.mode === 'oauth' && data.authUrl) { window.location.href = data.authUrl; return }
    if (data.user) currentUser.value = data.user
  } catch { /* offline guest mode */ }
}

export async function signOut() {
  try { await fetch('/api/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
  currentUser.value = { id: 'local-guest', name: 'Local Guest', email: 'guest@localhost', provider: 'offline' }
  if (typeof localStorage !== 'undefined') localStorage.removeItem(USER_KEY)
}

export function useUserStorage() {
  return { storageTarget, currentUser, setStorageTarget, refreshAuthUser, signInWithGoogle, signOut }
}
