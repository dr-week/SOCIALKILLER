/**
 * Loads verified UI screen maps & element coordinates from agent-knowledge/data/.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const SCREEN_FILES = {
  linkedin: '2026-12-16_linkedin-element-map.json',
  metaComposerEmpty: '2026-12-16_meta-business-suite_composer-empty.json',
  metaComposerPostTo: '2026-12-16_meta-business-suite_composer-post-to-open.json',
  metaScheduledList: '2026-12-16_meta-business-suite_scheduled-list.json',
  slackSignin: '2026-12-16_slack_signin.json',
  index: '2026-12-16_ui-screen-map-index.json',
}

export function getVerifiedScreenMap(screenKey = 'index', rootDir = process.cwd()) {
  const filename = SCREEN_FILES[screenKey]
  if (!filename) return null
  const fullPath = join(rootDir, 'agent-knowledge', 'data', filename)
  if (!existsSync(fullPath)) return null
  return JSON.parse(readFileSync(fullPath, 'utf8'))
}

export function listVerifiedScreens() {
  return Object.keys(SCREEN_FILES)
}
