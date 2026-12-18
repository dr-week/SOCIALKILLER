import test from 'node:test'
import assert from 'node:assert/strict'
import { getAgentCard, resolveSpecialistHandoff } from '../src/features/bots/orchestration/agent-cards.ts'
import { executeToolCall, MAX_TOOL_STEPS } from '../src/features/bots/orchestration/tool-gateway.ts'
import { classifyTurnTier, pickNextProvider } from '../src/features/bots/orchestration/tier-router.ts'
import { getSemanticStorageKey } from '../src/features/bots/orchestration/dual-memory.ts'

test('agent-cards: custom bots default to safe read/draft card and A2A handoffs isolate roles', () => {
  const custom = getAgentCard('my-custom-bot', 'My Bot', 'Helper')
  assert.equal(custom.defaultTier, 'draft')
  assert.ok(!custom.allowedTools.includes('publish_post'))

  const handoff = resolveSpecialistHandoff('task-automator', 'Write an Instagram hook with 5 hashtags')
  assert.equal(handoff?.targetBotId, 'content-ops')
})

test('tool-gateway: enforces allow-list, ±15% budget guard, 4-step ceiling, and HITL pause', async () => {
  const blocked = await executeToolCall({
    botId: 'researcher', toolName: 'publish_post', args: { platform: 'instagram' }, stepCount: 0,
  })
  assert.equal(blocked.status, 'blocked')

  const overBudget = await executeToolCall({
    botId: 'ad-strategist', toolName: 'propose_budget_shift', args: { shiftPct: 25 }, stepCount: 0,
  })
  assert.equal(overBudget.status, 'blocked')

  const ceiling = await executeToolCall({
    botId: 'content-ops', toolName: 'lookup_hashtag_clusters', args: { topic: 'ai' }, stepCount: MAX_TOOL_STEPS,
  })
  assert.equal(ceiling.status, 'blocked')

  const paused = await executeToolCall({
    botId: 'content-ops', toolName: 'publish_post', args: { platform: 'instagram' }, stepCount: 0,
  })
  assert.equal(paused.status, 'waiting_approval')

  const approved = await executeToolCall({
    botId: 'content-ops', toolName: 'publish_post', args: { platform: 'instagram' }, stepCount: 0,
    requestApproval: async () => true,
  })
  assert.equal(approved.status, 'executed')
})

test('tier-router: classifies complexity and fails over on 429', () => {
  const strat = classifyTurnTier('Run QUBO budget audit', 'Auto', 'fast')
  assert.equal(strat.tier, 'strategy')
  const next = pickNextProvider('fast', 'gemini-flash-lite')
  assert.equal(next, 'groq-fast')
})

test('dual-memory: isolates semantic storage keys per user and brand', () => {
  const k1 = getSemanticStorageKey('brand-a', 'user-1')
  const k2 = getSemanticStorageKey('brand-b', 'user-1')
  assert.notEqual(k1, k2)
})
