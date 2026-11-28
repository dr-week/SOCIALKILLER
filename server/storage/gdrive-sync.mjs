import { loadUserData, saveUserData, listUserFiles } from './local-user-store.mjs'

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files'
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart'

export async function backupUserToDrive(userId, accessToken, fetchImpl = fetch) {
  if (!accessToken) throw new Error('Google Drive sync requires an OAuth access token')
  const files = listUserFiles(userId)
  const snapshot = {}
  for (const f of files) {
    const key = f.replace(/\.json$/, '')
    snapshot[key] = loadUserData(userId, key)
  }
  const metadata = JSON.stringify({ name: `foundrydesk-${userId}.json`, parents: ['appDataFolder'] })
  const boundary = 'foundrydesk_boundary'
  const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(snapshot)}\r\n--${boundary}--`
  const res = await fetchImpl(DRIVE_UPLOAD_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!res.ok) throw new Error(`Drive backup failed: ${res.status}`)
  return await res.json()
}

export async function restoreUserFromDrive(userId, accessToken, fetchImpl = fetch) {
  if (!accessToken) throw new Error('Google Drive restore requires an OAuth access token')
  const q = encodeURIComponent(`name='foundrydesk-${userId}.json' and 'appDataFolder' in parents and trashed=false`)
  const listRes = await fetchImpl(`${DRIVE_FILES_URL}?spaces=appDataFolder&q=${q}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!listRes.ok) throw new Error(`Drive list failed: ${listRes.status}`)
  const { files = [] } = await listRes.json()
  if (!files.length) return { restored: 0 }
  const dlRes = await fetchImpl(`${DRIVE_FILES_URL}/${files[0].id}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!dlRes.ok) throw new Error(`Drive download failed: ${dlRes.status}`)
  const snapshot = await dlRes.json()
  let restored = 0
  for (const [key, data] of Object.entries(snapshot)) {
    saveUserData(userId, key, data)
    restored++
  }
  return { restored }
}
