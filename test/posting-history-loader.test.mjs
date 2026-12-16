import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPostingHistory, isSlotTaken } from '../server/marketing/scheduling/posting-history-loader.mjs'
import { getVerifiedScreenMap, listVerifiedScreens } from '../server/automation/bot-selector-registry.mjs'

test('loadPostingHistory parses danger.labs CSV and YouTube log', () => {
  const history = loadPostingHistory()
  assert.ok(history.postCount > 0)
  assert.ok(history.youtubeCount > 0)
  const sampleSlots = new Set(['meta|2026-12-25|10:00'])
  assert.equal(isSlotTaken('2026-12-25', '10:00', 'meta', sampleSlots), true)
  assert.equal(isSlotTaken('2026-12-26', '10:00', 'meta', sampleSlots), false)
})

test('getVerifiedScreenMap loads LinkedIn and Meta Business Suite maps', () => {
  assert.ok(listVerifiedScreens().includes('linkedin'))
  const li = getVerifiedScreenMap('linkedin')
  assert.ok(li && typeof li === 'object')
  assert.equal(getVerifiedScreenMap('unknown-screen'), null)
})
