import test from 'node:test'
import assert from 'node:assert/strict'
import { isWithinMetaWindow } from '../src/features/social/queue-status-store.ts'

test('isWithinMetaWindow enforces 20m to 29d scheduling window', () => {
  const now = Date.parse('2026-12-18T12:00:00Z')
  assert.equal(isWithinMetaWindow('2026-12-18T12:10:00Z', now), false)
  assert.equal(isWithinMetaWindow('2026-12-18T12:30:00Z', now), true)
  assert.equal(isWithinMetaWindow('2027-01-25T12:00:00Z', now), false)
})
