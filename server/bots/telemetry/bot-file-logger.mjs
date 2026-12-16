import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { redactObject } from './secret-redactor.mjs'

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/

export function sanitizeSandboxSegment(raw = 'default') {
  const cleaned = String(raw || 'default').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64)
  return SAFE_ID_RE.test(cleaned) ? cleaned : 'default'
}

export function getBrandTelemetryDirs(brandId, rootDir = process.cwd()) {
  const safeBrand = sanitizeSandboxSegment(brandId)
  const baseDir = join(rootDir, 'data', 'brands', safeBrand)
  const logsDir = join(baseDir, 'logs')
  const crashesDir = join(baseDir, 'crashes')
  mkdirSync(logsDir, { recursive: true })
  mkdirSync(crashesDir, { recursive: true })
  return { safeBrand, logsDir, crashesDir }
}

export function writeBrandLogFile({ brandId, entry, rootDir = process.cwd() }) {
  const { logsDir } = getBrandTelemetryDirs(brandId, rootDir)
  const day = new Date().toISOString().slice(0, 10)
  const filePath = join(logsDir, `${day}.jsonl`)
  const redacted = redactObject({ ts: new Date().toISOString(), ...entry })
  appendFileSync(filePath, `${JSON.stringify(redacted)}\n`, 'utf8')
  return filePath
}

export function writeBrandCrashFile({ brandId, runId, crash, rootDir = process.cwd() }) {
  const { crashesDir } = getBrandTelemetryDirs(brandId, rootDir)
  const safeRun = sanitizeSandboxSegment(runId || `run-${Date.now()}`)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const filePath = join(crashesDir, `${stamp}_${safeRun}.json`)
  const redacted = redactObject({ ts: new Date().toISOString(), runId: safeRun, ...crash })
  writeFileSync(filePath, JSON.stringify(redacted, null, 2), 'utf8')
  return filePath
}
