import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const BASE_DIR = resolve(process.cwd(), '.data', 'users')

function safeUserId(userId) {
  return String(userId || 'local-guest').replace(/[^a-zA-Z0-9_-]/g, '_')
}

export function getUserDataDir(userId) {
  const dir = join(BASE_DIR, safeUserId(userId))
  mkdirSync(dir, { recursive: true })
  return dir
}

export function saveUserData(userId, key, data) {
  const file = join(getUserDataDir(userId), `${safeUserId(key)}.json`)
  writeFileSync(file, JSON.stringify({ updatedAt: new Date().toISOString(), data }, null, 2))
  return file
}

export function loadUserData(userId, key) {
  const file = join(getUserDataDir(userId), `${safeUserId(key)}.json`)
  if (!existsSync(file)) return null
  try {
    return JSON.parse(readFileSync(file, 'utf8')).data
  } catch {
    return null
  }
}

export function listUserFiles(userId) {
  const dir = getUserDataDir(userId)
  return readdirSync(dir).filter((f) => f.endsWith('.json'))
}
