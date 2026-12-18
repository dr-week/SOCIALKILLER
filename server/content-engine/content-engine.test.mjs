import test from 'node:test'
import assert from 'node:assert/strict'
import { generateScoredHooks } from './hook-scorer.mjs'
import { validateClaims } from './claim-validator.mjs'
import { runScriptPackagePipeline } from './script-package-pipeline.mjs'

test('hook-scorer generates 8 ranked brand-agnostic hooks', () => {
  const hooks = generateScoredHooks({ topic: 'SaaS onboarding' }, { name: 'AcmeFlow', audience: 'founders' })
  assert.equal(hooks.length, 8)
  assert.ok(hooks[0].total >= hooks[7].total)
})

test('claim-validator routes blocked, human_required, and auto_approve', () => {
  const blocked = validateClaims('Join today with no hidden costs and 100% guaranteed results.')
  assert.equal(blocked.riskRoute, 'blocked')
  assert.equal(blocked.approvedForQueue, false)

  const sensitive = validateClaims('Here is our 2026 pricing breakdown for enterprise teams.')
  assert.equal(sensitive.riskRoute, 'human_required')

  const auto = validateClaims('Three quick tips to organize your weekly content calendar.', { autoApproveLowRisk: true })
  assert.equal(auto.riskRoute, 'auto_approve')
})

test('script-package-pipeline runs <=2 revision loops and outputs final package', () => {
  const pkg = runScriptPackagePipeline({
    brief: { topic: 'D2C retention', requiredTerm: 'checkout' },
    brand: { id: 'd2c-brand', name: 'GlowCo', audience: 'shoppers', policy: { autoApproveLowRisk: true } },
  })
  assert.equal(pkg.hooks.length, 8)
  assert.ok(pkg.review.revisionLoops <= 2)
  assert.equal(pkg.riskRoute, 'auto_approve')
  assert.ok(pkg.variants.A.script.includes('checkout'))
})
