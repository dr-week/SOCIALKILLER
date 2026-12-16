import { randomUUID } from 'node:crypto'
import { ensureBotTelemetrySchema } from './bot-telemetry-schema.mjs'
import { redactObject, redactString } from './secret-redactor.mjs'
import { sanitizeSandboxSegment, writeBrandCrashFile, writeBrandLogFile } from './bot-file-logger.mjs'

export function createBotTelemetryRepo(db, { rootDir = process.cwd() } = {}) {
  ensureBotTelemetrySchema(db)

  const insertRun = db.prepare(`INSERT INTO bot_runs (id, userId, brandId, botId, runtime, status, stepCount, startedAt, completedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const finishRunStmt = db.prepare(`UPDATE bot_runs SET status = ?, stepCount = ?, completedAt = ? WHERE id = ? AND userId = ? AND brandId = ?`)
  const insertLog = db.prepare(`INSERT INTO bot_logs (id, runId, userId, brandId, level, event, detailJson, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  const insertCrash = db.prepare(`INSERT INTO bot_crashes (id, runId, userId, brandId, errorCode, message, filePath, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  const insertLesson = db.prepare(`INSERT INTO bot_lessons (id, userId, brandId, botId, triggerPattern, lessonHint, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)`)

  const listRunsStmt = db.prepare(`SELECT * FROM bot_runs WHERE userId = ? AND brandId = ? ORDER BY startedAt DESC LIMIT 20`)
  const listCrashesStmt = db.prepare(`SELECT * FROM bot_crashes WHERE userId = ? AND brandId = ? ORDER BY createdAt DESC LIMIT 10`)
  const listLessonsStmt = db.prepare(`SELECT * FROM bot_lessons WHERE userId = ? AND brandId = ? ORDER BY createdAt DESC LIMIT ?`)

  function tenant(userId, brandId) {
    return {
      u: sanitizeSandboxSegment(userId || 'local-guest'),
      b: sanitizeSandboxSegment(brandId || 'default'),
    }
  }

  function startRun({ userId, brandId, botId = 'task-automator', runtime = 'cloud' }) {
    const { u, b } = tenant(userId, brandId)
    const id = randomUUID()
    const startedAt = new Date().toISOString()
    insertRun.run(id, u, b, String(botId), String(runtime), 'running', 0, startedAt, null)
    logEvent({ runId: id, userId: u, brandId: b, level: 'info', event: 'run.started', detail: { botId, runtime } })
    return { id, userId: u, brandId: b, startedAt }
  }

  function finishRun({ runId, userId, brandId, status = 'succeeded', stepCount = 0 }) {
    const { u, b } = tenant(userId, brandId)
    const completedAt = new Date().toISOString()
    finishRunStmt.run(status, Number(stepCount) || 0, completedAt, runId, u, b)
    logEvent({ runId, userId: u, brandId: b, level: 'info', event: `run.${status}`, detail: { stepCount } })
  }

  function logEvent({ runId, userId, brandId, level = 'info', event, detail = {} }) {
    const { u, b } = tenant(userId, brandId)
    const cleanDetail = redactObject(detail)
    const createdAt = new Date().toISOString()
    insertLog.run(randomUUID(), String(runId || 'none'), u, b, level, String(event), JSON.stringify(cleanDetail), createdAt)
    writeBrandLogFile({ brandId: b, entry: { runId, userId: u, level, event, detail: cleanDetail }, rootDir })
  }

  function recordCrash({ runId, userId, brandId, botId = 'bot', errorCode = 'runtime_error', message = 'Unknown error', context = {} }) {
    const { u, b } = tenant(userId, brandId)
    const cleanMsg = redactString(message).slice(0, 500)
    const filePath = writeBrandCrashFile({
      brandId: b,
      runId,
      crash: { userId: u, botId, errorCode, message: cleanMsg, context: redactObject(context) },
      rootDir,
    })
    const createdAt = new Date().toISOString()
    insertCrash.run(randomUUID(), String(runId || 'none'), u, b, String(errorCode), cleanMsg, filePath, createdAt)
    const hint = `Avoid repeating ${errorCode}: ${cleanMsg.slice(0, 140)}`
    insertLesson.run(randomUUID(), u, b, String(botId), String(errorCode), hint, createdAt)
    return { filePath, lessonHint: hint }
  }

  function getRecentLessons({ userId, brandId, limit = 3 }) {
    const { u, b } = tenant(userId, brandId)
    return listLessonsStmt.all(u, b, Math.min(10, Math.max(1, Number(limit) || 3)))
  }

  function getWorkspaceTelemetry({ userId, brandId }) {
    const { u, b } = tenant(userId, brandId)
    return {
      runs: listRunsStmt.all(u, b),
      crashes: listCrashesStmt.all(u, b),
      lessons: listLessonsStmt.all(u, b, 10),
    }
  }

  return { startRun, finishRun, logEvent, recordCrash, getRecentLessons, getWorkspaceTelemetry }
}
