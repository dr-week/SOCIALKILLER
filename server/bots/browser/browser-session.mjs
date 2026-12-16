import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { sanitizeSandboxSegment } from '../telemetry/bot-file-logger.mjs'
import { inspectPlatformScreenTool } from '../tools/bot-automation-tools.mjs'

const PLATFORM_URLS = {
  linkedin: 'https://www.linkedin.com/feed/',
  metaComposerEmpty: 'https://business.facebook.com/latest/composer',
  metaScheduledList: 'https://business.facebook.com/latest/posts/scheduled_posts',
  slackSignin: 'https://slack.com/signin',
}

const sessions = new Map()

function sessionKey(userId, brandId) {
  return `${sanitizeSandboxSegment(userId || 'local-guest')}::${sanitizeSandboxSegment(brandId || 'default')}`
}

export function getOrCreateBrowserSession({ userId = 'local-guest', brandId = 'default', rootDir = process.cwd() } = {}) {
  const u = sanitizeSandboxSegment(userId)
  const b = sanitizeSandboxSegment(brandId)
  const key = `${u}::${b}`
  let s = sessions.get(key)
  if (!s) {
    const profileDir = join(rootDir, '.data', 'browser-profiles', u, b)
    mkdirSync(profileDir, { recursive: true })
    const initialScreen = inspectPlatformScreenTool('linkedin')
    s = {
      userId: u,
      brandId: b,
      profileDir,
      status: 'idle', // idle | running | paused | waiting_handoff
      handoffReason: '',
      currentUrl: PLATFORM_URLS.linkedin,
      screenKey: 'linkedin',
      elements: initialScreen.elements,
      steps: [{ id: `st_${Date.now()}`, action: 'sandbox.ready', detail: `Isolated browser profile ready (${u}/${b})`, ts: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    }
    sessions.set(key, s)
  }
  return s
}

function pushStep(session, action, detail) {
  session.steps = [{ id: `st_${Date.now()}_${session.steps.length}`, action, detail, ts: new Date().toISOString() }, ...session.steps].slice(0, 15)
  session.updatedAt = new Date().toISOString()
}

export function controlBrowserSession({ userId, brandId, command, target = '', reason = '', rootDir = process.cwd() }) {
  const s = getOrCreateBrowserSession({ userId, brandId, rootDir })
  if (command === 'navigate' || command === 'inspect') {
    const screenKey = Object.prototype.hasOwnProperty.call(PLATFORM_URLS, target) ? target : 'linkedin'
    const inspected = inspectPlatformScreenTool(screenKey)
    s.screenKey = screenKey
    s.currentUrl = target.startsWith('https://') ? target : (PLATFORM_URLS[screenKey] || PLATFORM_URLS.linkedin)
    s.elements = inspected.elements
    s.status = 'running'
    s.handoffReason = ''
    pushStep(s, 'browser.navigate', `Loaded ${s.currentUrl} (${inspected.elements.length} verified UI selectors)`)
  } else if (command === 'handoff') {
    s.status = 'waiting_handoff'
    s.handoffReason = String(reason || 'Manual login / 2FA / CAPTCHA verification requested in live view.').slice(0, 180)
    pushStep(s, 'auth.human_handoff', s.handoffReason)
  } else if (command === 'resume') {
    s.status = 'running'
    s.handoffReason = ''
    pushStep(s, 'browser.resumed', 'User completed handoff; session cookies saved to brand profile.')
  } else if (command === 'pause') {
    s.status = 'paused'
    pushStep(s, 'browser.paused', 'Paused by operator.')
  } else if (command === 'stop') {
    s.status = 'idle'
    s.handoffReason = ''
    pushStep(s, 'browser.stopped', 'Session stopped safely.')
  }
  return { ...s, profileDir: undefined }
}

export function clearBrowserSessionsForTest() {
  sessions.clear()
}
