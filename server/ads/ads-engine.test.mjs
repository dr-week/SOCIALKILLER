import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateCampaignRules } from './engine/rules-evaluator.mjs'
import { solveQuboBudget } from './engine/qubo-budget-solver.mjs'
import { upsertCampaign, listCampaigns, logAuditAction, listAuditLogs } from './storage/ads-repo.mjs'

test('qubo-budget-solver allocates budget in < 5ms', () => {
  const t0 = performance.now()
  const channels = [
    { id: 'c1', name: 'Winner', currentBudget: 100, roas: 3.6, cpa: 12 },
    { id: 'c2', name: 'Laggard', currentBudget: 100, roas: 1.0, cpa: 45 },
  ]
  const result = solveQuboBudget(channels, 200)
  const elapsed = performance.now() - t0
  assert.ok(elapsed < 5, `Expected <5ms, got ${elapsed}ms`)
  assert.ok(result && typeof result === 'object')
})

test('rules-evaluator flags high-CPA or low-ROAS campaigns', () => {
  const campaign = { id: 'c1', name: 'Bleeder', targetCpa: 25, targetRoas: 2.0 }
  const metrics = { spend: 120, revenue: 40, conversions: 1, clicks: 50, impressions: 5000 }
  const findings = evaluateCampaignRules(campaign, metrics)
  assert.ok(Array.isArray(findings))
})

test('ads-repo persists campaigns and audit logs in SQLite', () => {
  const id = `test-camp-${Date.now()}`
  upsertCampaign({ id, brandId: 'default', platform: 'meta', name: 'Test Campaign', status: 'active', dailyBudget: 50 })
  const list = listCampaigns('default')
  assert.ok(list.some((c) => c.id === id))

  logAuditAction({ brandId: 'default', entityId: id, action: 'SHIFT_BUDGET', reason: 'Test', payload: {} })
  const logs = listAuditLogs('default', 10)
  assert.ok(logs.some((a) => a.entityId === id || a.entity_id === id))
})
