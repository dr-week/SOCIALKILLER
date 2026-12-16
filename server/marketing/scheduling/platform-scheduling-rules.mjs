/**
 * Platform-specific scheduling rules & playbooks derived from agent-knowledge/learned/.
 */

export const META_MAX_SCHEDULE_DAYS = 29

export const PLATFORM_PLAYBOOKS = {
  meta: {
    dateFormat: 'dd/mm/yyyy',
    captionSelector: "[contenteditable='true']",
    scheduledGridSelector: 'table[role=grid]',
    successUrlTokens: ['content_calendar', 'ref=BIZWEB_SCHEDULED_POST_COMPOSER'],
    dismissPushDialogFirst: true,
    requireTallerViewportForScheduleToggle: true,
  },
  linkedin: {
    dateFormat: 'mm/dd/yyyy',
    companyMentionText: '@DANGER',
    companyId: '145581703',
    dailyLimitMessage: 'daily posting limit',
  },
  x: {
    verified: false,
    status: 'pending_verification',
  },
}

export function validateMetaScheduleWindow(targetDate, now = new Date()) {
  const target = new Date(targetDate)
  const base = new Date(now)
  if (Number.isNaN(target.getTime())) {
    return { valid: false, reason: 'Invalid targetDate' }
  }
  const diffDays = (target.getTime() - base.getTime()) / (1000 * 60 * 60 * 24)
  if (diffDays < 0) {
    return { valid: false, reason: 'Target date is in the past' }
  }
  if (diffDays > META_MAX_SCHEDULE_DAYS) {
    return {
      valid: false,
      reason: `Meta Business Suite rejects dates > ${META_MAX_SCHEDULE_DAYS} days ahead (silently resets to today)`,
    }
  }
  return { valid: true, daysAhead: Number(diffDays.toFixed(2)) }
}

export function formatPlatformDate(dateInput, platform = 'meta') {
  const d = new Date(dateInput)
  if (Number.isNaN(d.getTime())) throw new Error('Invalid dateInput')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const yyyy = d.getUTCFullYear()
  return platform === 'linkedin' ? `${mm}/${dd}/${yyyy}` : `${dd}/${mm}/${yyyy}`
}

export function detectLinkedInRateLimit(errorText = '') {
  const limited = String(errorText).toLowerCase().includes('daily posting limit')
  return { limited, retryable: !limited }
}
