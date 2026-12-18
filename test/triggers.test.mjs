import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultTriggers, matchKeywordTrigger } from '../src/features/leads/triggers-store.ts'

test('defaultTriggers seeds PRICE, INFO, LINK, HIRE, DEMO', () => {
  const list = defaultTriggers('brand-1')
  assert.deepEqual(list.map(t => t.keyword), ['PRICE', 'INFO', 'LINK', 'HIRE', 'DEMO'])
})

test('matchKeywordTrigger matches whole words case-insensitively and skips disabled', () => {
  const list = defaultTriggers('brand-1')
  const hit = matchKeywordTrigger('Hey, what is the price for this?', list)
  assert.equal(hit?.keyword, 'PRICE')
  assert.equal(hit?.action, 'dm_reply')

  list[0].enabled = false
  assert.equal(matchKeywordTrigger('price', list), null)
  assert.equal(matchKeywordTrigger('pricing', list), null)
})
