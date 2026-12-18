/**
 * Deterministic Plain-Code Validator & Risk Router (<105 lines)
 * Routes every package into: 'auto_approve' | 'human_required' | 'blocked'
 */
import { validatePostQuality } from '../content-safety-guard.mjs'
import { runPreFlightCheck } from '../pre-flight-guard.mjs'

export function validateAndRoutePackage({
  brief,
  variantA,
  variantB,
  factCheck,
  critic,
  complianceRules,
  historicalPosts = null,
}) {
  const errors = [...(factCheck.blockedViolations || [])]

  if (!variantA?.shots?.length || variantA.shots.length !== 6) {
    errors.push('Variant A must contain exactly 6 timed shots.')
  }
  if ((variantA?.estimatedDurationSec || 0) > 25) {
    errors.push(`Variant A duration (${variantA.estimatedDurationSec}s) exceeds 25s short-form guardrail.`)
  }

  const qualityCheck = validatePostQuality({
    title: variantA?.hookText || brief.topic,
    body: variantA?.platformCopy?.instagram || '',
    topic: brief.topic,
    historicalPosts,
  })
  if (!qualityCheck.passed) {
    errors.push(qualityCheck.reason)
  }

  const preflight = runPreFlightCheck({
    caption: variantA?.platformCopy?.instagram || '',
    platform: 'instagram',
  })
  if (!preflight.ok) {
    errors.push(...preflight.errors)
  }

  if ((critic?.rubricA?.overall || 0) < 65) {
    errors.push(`Critic rubric score (${critic?.rubricA?.overall ?? 0}/100) is below minimum threshold 65.`)
  }

  if (errors.length > 0) {
    return {
      valid: false,
      riskRoute: 'blocked',
      errors,
      reason: errors[0],
    }
  }

  const needsHuman =
    factCheck.requiresHumanGate ||
    !complianceRules.autoApproveUnlocked ||
    brief.triggerKind === 'regulatory_news'

  return {
    valid: true,
    riskRoute: needsHuman ? 'human_required' : 'auto_approve',
    errors: [],
    reason: needsHuman
      ? (factCheck.sensitiveHits.length
          ? `Sensitive topic (${factCheck.sensitiveHits.join(', ')}) routed to 1-tap human approval.`
          : 'Brand is in supervised HITL mode (unlocks auto-approve after 30d at >=70% first-pass).')
      : 'Low-risk sourced package cleared for autonomous slot scheduling.',
  }
}
