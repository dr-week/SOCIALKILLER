import test from 'node:test'
import assert from 'node:assert/strict'
import {
  validateMetaScheduleWindow,
  formatPlatformDate,
  detectLinkedInRateLimit,
  PLATFORM_PLAYBOOKS,
} from '../server/marketing/scheduling/platform-scheduling-rules.mjs'

test('validateMetaScheduleWindow enforces 29-day rolling limit', () => {
  const now = new Date('2026-12-16T10:00:00Z')
  assert.equal(validateMetaScheduleWindow('2027-01-14T10:00:00Z', now).valid, true)
  assert.equal(validateMetaScheduleWindow('2027-01-16T10:00:00Z', now).valid, false)
  assert.equal(validateMetaScheduleWindow('2026-12-15T10:00:00Z', now).valid, false)
})

test('formatPlatformDate formats dd/mm/yyyy for Meta and mm/dd/yyyy for LinkedIn', () => {
  const dt = '2026-12-25T09:00:00Z'
  assert.equal(formatPlatformDate(dt, 'meta'), '25/12/2026')
  assert.equal(formatPlatformDate(dt, 'linkedin'), '12/25/2026')
})

test('detectLinkedInRateLimit halts retries on daily posting limit', () => {
  const res = detectLinkedInRateLimit("You've hit the daily posting limit. Please try again later.")
  assert.equal(res.limited, true)
  assert.equal(res.retryable, false)
  assert.equal(PLATFORM_PLAYBOOKS.x.verified, false)
})
