import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyInboxIntent } from '../src/features/inbox/intent-classifier.ts'

test('classifyInboxIntent detects PRICE, DEMO, HIRE, SUPPORT, and GENERAL', () => {
  assert.equal(classifyInboxIntent('What is the PRICE?'), 'PRICE')
  assert.equal(classifyInboxIntent('Can I see a DEMO?'), 'DEMO')
  assert.equal(classifyInboxIntent('Looking to HIRE your studio'), 'HIRE')
  assert.equal(classifyInboxIntent('Having an issue with login'), 'SUPPORT')
  assert.equal(classifyInboxIntent('Nice post!'), 'GENERAL')
})
