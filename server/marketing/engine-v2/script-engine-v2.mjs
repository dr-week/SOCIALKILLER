/**
 * Script Engine v2 Orchestrator (<105 lines)
 * Runs: Brief -> 8 Scored Hooks -> A/B 18s Scripts -> Fact-Check || Critic (<=2 loops) -> Validator -> SQLite.
 */
import {
  getBrandComplianceRules,
  saveContentBrief,
  saveScriptPackage,
} from './compliance-repo.mjs'
import { generateScoredHooks } from './hook-scorer-agent.mjs'
import { compileAbScriptVariants } from './ab-script-agent.mjs'
import { runFactCheck } from './fact-checker-agent.mjs'
import { runCriticWithRewrites } from './critic-rubric-agent.mjs'
import { validateAndRoutePackage } from './package-validator.mjs'

export async function runScriptEngineV2(input = {}, options = {}) {
  const brandId = String(input.brandId || 'danger-labs').trim()
  const complianceRules = options.complianceRules || getBrandComplianceRules(brandId)

  const brief = saveContentBrief({
    id: input.briefId,
    brandId,
    triggerKind: input.triggerKind || 'manual',
    topic: input.topic || 'Verifying official eligibility notices before applying',
    whyNow: input.whyNow || 'High comment inquiry volume this week',
    targetSlot: input.targetSlot || '15:00',
    patternKey: input.patternKey || 'parent_voice',
    sourceUrls: Array.isArray(input.sourceUrls) ? input.sourceUrls : [],
  })

  const hooks = generateScoredHooks({
    topic: brief.topic,
    preferredPattern: brief.patternKey,
    brandId,
  })

  const rawVariants = await compileAbScriptVariants({
    brief,
    hooks,
    complianceRules,
    brandHandle: input.brandHandle || `@${brandId}`,
    fetchImpl: options.fetchImpl || fetch,
  })

  // Inject any caller-supplied test draft lines so fact-checker can audit custom claims too
  if (input.customClaimLine) {
    rawVariants.variantA.shots[2].vo = `${rawVariants.variantA.shots[2].vo} ${String(input.customClaimLine)}`
  }

  const factCheck = runFactCheck({
    brief,
    variantA: rawVariants.variantA,
    variantB: rawVariants.variantB,
    complianceRules,
  })

  const criticResult = runCriticWithRewrites({
    variantA: rawVariants.variantA,
    variantB: rawVariants.variantB,
    factCheck,
    maxLoops: 2,
  })

  const validation = validateAndRoutePackage({
    brief,
    variantA: criticResult.variantA,
    variantB: criticResult.variantB,
    factCheck,
    critic: { rubricA: criticResult.rubricA, rubricB: criticResult.rubricB },
    complianceRules,
    historicalPosts: options.historicalPosts ?? [],
  })

  const saved = saveScriptPackage({
    briefId: brief.id,
    brandId,
    hooks,
    variantA: criticResult.variantA,
    variantB: criticResult.variantB,
    claims: factCheck.claims,
    critic: {
      rubricA: criticResult.rubricA,
      rubricB: criticResult.rubricB,
      sensitiveHits: factCheck.sensitiveHits,
      verifiedSources: factCheck.verifiedSources,
      routeReason: validation.reason,
    },
    rewriteCount: criticResult.rewriteCount,
    riskRoute: validation.riskRoute,
    validationErrors: validation.errors,
  })

  return {
    ok: validation.valid,
    brief,
    package: saved,
    factCheck,
    validation,
  }
}
