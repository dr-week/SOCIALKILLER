/**
 * Unified Pre-Flight Publishing Guard combining agent-knowledge/ rules & history.
 */
import { loadPostingHistory, isSlotTaken } from './scheduling/posting-history-loader.mjs'
import { validateDangerLabsCaption } from './danger-labs-voice-guard.mjs'
import { validateMetaScheduleWindow } from './scheduling/platform-scheduling-rules.mjs'

export function runPreFlightCheck({ caption = '', platform = 'instagram', targetDate = '', timeStr = '' } = {}) {
  const history = loadPostingHistory()
  const voice = validateDangerLabsCaption({ caption, platform, existingCaptions: history.captions })
  const errors = [...voice.errors]

  if (targetDate && timeStr && isSlotTaken(targetDate, timeStr, platform, history.usedSlots)) {
    errors.push(`Slot ${targetDate} ${timeStr} on ${platform} is already taken in posting history`)
  }

  if (targetDate && platform === 'meta') {
    const win = validateMetaScheduleWindow(targetDate)
    if (!win.valid) errors.push(win.reason)
  }

  return { ok: errors.length === 0, errors, hashtags: voice.hashtags }
}
