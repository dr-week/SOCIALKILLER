import assert from 'node:assert/strict'
import test from 'node:test'
import { createTurnBatcher } from '../src/features/bots/turn-batcher.ts'
import { buildContext, MAX_HISTORY_TURNS } from '../src/features/bots/context-builder.ts'
import { brandKey } from '../src/features/bots/brand-namespace.ts'
import { buildConversationalOfflineReply } from '../src/features/bots/bot-offline-responder.ts'
import { DEFAULT_BOTS } from '../src/features/bots/bot-roster.ts'

test('turn-batcher merges 3 rapid back-to-back user messages into a single LLM turn', async () => {
  const flushed = []
  const batcher = createTurnBatcher((joined, count) => {
    flushed.push({ joined, count })
  }, 40)

  batcher.push('Hi bot')
  batcher.push('My client website is acme.design')
  batcher.push('Draft an Instagram launch post')
  assert.equal(batcher.pending, 3)

  await new Promise((r) => setTimeout(r, 90))
  assert.equal(flushed.length, 1)
  assert.equal(flushed[0].count, 3)
  assert.equal(flushed[0].joined, 'Hi bot\nMy client website is acme.design\nDraft an Instagram launch post')
})

test('context-builder caps history to MAX_HISTORY_TURNS and includes active brand', () => {
  const messages = Array.from({ length: 14 }, (_, i) => ({
    id: `m_${i}`,
    role: i % 2 === 0 ? 'user' : 'assistant',
    text: `turn-${i}`,
  }))
  const ctx = buildContext(DEFAULT_BOTS[1], 'Zuari Labs', messages)
  assert.ok(ctx.system.includes('Zuari Labs'))
  assert.equal(ctx.history.length, MAX_HISTORY_TURNS)
  assert.equal(ctx.history[0].content, 'turn-6')
  assert.equal(ctx.history.at(-1).content, 'turn-13')
})

test('brandKey isolates storage per (userId, brandId) pair', () => {
  const k1 = brandKey('sk_threads', 'brand-alpha', 'google-u1')
  const k2 = brandKey('sk_threads', 'brand-beta', 'google-u1')
  const k3 = brandKey('sk_threads', 'brand-alpha', 'google-u2')
  assert.notEqual(k1, k2)
  assert.notEqual(k1, k3)
})

test('conversational offline responder handles greetings, onboarding, and 5-hashtag Instagram drafts', () => {
  const hi = buildConversationalOfflineReply({
    text: 'Hi, can we talk?', botName: 'Content Ops', botRole: 'Hooks', brandName: 'Acme', mode: 'Auto',
  })
  assert.ok(hi.includes('Acme'))
  assert.ok(hi.includes('Live Browser'))

  const ig = buildConversationalOfflineReply({
    text: 'Write an Instagram hook and hashtags', botName: 'Content Ops', botRole: 'Hooks', brandName: 'Acme', mode: 'Auto',
  })
  const tags = ig.match(/#[A-Za-z0-9_]+/g) || []
  assert.equal(tags.length, 5)
})
