import test from 'node:test'
import assert from 'node:assert/strict'
import { createSessionCookie, parseSessionCookie, clearSessionCookie } from './session-cookie.mjs'
import { startGoogleOAuth } from './google-oauth.mjs'
import { saveUserData, loadUserData } from '../storage/local-user-store.mjs'
import { backupUserToDrive, restoreUserFromDrive } from '../storage/gdrive-sync.mjs'

test('session cookie signs and verifies HttpOnly SameSite=Lax payload', () => {
  const cookie = createSessionCookie({ id: 'u1', name: 'Alice', provider: 'google' })
  assert.ok(cookie.includes('HttpOnly'))
  assert.ok(cookie.includes('SameSite=Lax'))
  const rawPair = cookie.split(';')[0]
  const parsed = parseSessionCookie({ headers: { cookie: rawPair } })
  assert.equal(parsed.id, 'u1')
  assert.equal(parsed.name, 'Alice')
  assert.ok(clearSessionCookie().includes('Max-Age=0'))
})

test('startGoogleOAuth falls back to Local Guest when env vars are unset', () => {
  const prevId = process.env.GOOGLE_CLIENT_ID
  delete process.env.GOOGLE_CLIENT_ID
  const res = startGoogleOAuth('http://localhost:4174/api/auth/google/callback')
  assert.equal(res.mode, 'guest')
  assert.equal(res.user.id, 'local-guest')
  if (prevId) process.env.GOOGLE_CLIENT_ID = prevId
})

test('local-user-store persists and loads per-user JSON in .data/users/<userId>/', () => {
  const userId = `test-user-${Date.now()}`
  saveUserData(userId, 'brand', { name: 'Danger Labs', budget: 150 })
  const loaded = loadUserData(userId, 'brand')
  assert.equal(loaded.name, 'Danger Labs')
  assert.equal(loaded.budget, 150)
})

test('gdrive-sync backs up and restores user data using mocked Drive API', async () => {
  const userId = `drive-user-${Date.now()}`
  saveUserData(userId, 'prefs', { theme: 'dark' })
  const mockFetch = async (url) => {
    if (url.includes('uploadType=multipart')) return { ok: true, json: async () => ({ id: 'file-123' }) }
    if (url.includes('spaces=appDataFolder')) return { ok: true, json: async () => ({ files: [{ id: 'file-123' }] }) }
    if (url.includes('alt=media')) return { ok: true, json: async () => ({ prefs: { theme: 'light' } }) }
    return { ok: false, status: 404 }
  }
  const up = await backupUserToDrive(userId, 'mock-token', mockFetch)
  assert.equal(up.id, 'file-123')
  const down = await restoreUserFromDrive(userId, 'mock-token', mockFetch)
  assert.equal(down.restored, 1)
  assert.equal(loadUserData(userId, 'prefs').theme, 'light')
})
