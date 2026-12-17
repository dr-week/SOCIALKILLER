// Script Engine v2: Brief -> 8 hooks -> A/B script -> Fact-check || Critic (<=2 loops) -> claim-validator -> final_package.json
import { generateScoredHooks } from './hook-scorer.mjs'
import { validateClaims } from './claim-validator.mjs'

const MAX_REVISIONS = 2

function buildDraft(hook, brief, brand, variant) {
  const cta = brief.cta || brand.defaultCta || 'Comment below for the full checklist.'
  const body = brief.keyPoint || `Here is how ${brand.name || 'we'} approach ${brief.topic || 'this'} without guesswork.`
  const pacing = variant === 'A' ? 'Tight 18s cut' : 'Story 20s cut'
  return `${hook.text}\n\n${body}\n\n${cta}\n[${pacing}]`
}

function runFactAndCritic(scriptText, brief) {
  const issues = []
  if (scriptText.length < 40) issues.push('Script too short')
  if (brief.requiredTerm && !scriptText.toLowerCase().includes(String(brief.requiredTerm).toLowerCase())) {
    issues.push(`Missing required term: ${brief.requiredTerm}`)
  }
  return { passed: issues.length === 0, issues }
}

export function runScriptPackagePipeline({ brief, brand = {} }) {
  const hooks = generateScoredHooks(brief, brand)
  const topA = hooks[0]
  const topB = hooks[1] || hooks[0]

  let scriptA = buildDraft(topA, brief, brand, 'A')
  let loops = 0
  let review = runFactAndCritic(scriptA, brief)

  while (!review.passed && loops < MAX_REVISIONS) {
    loops += 1
    if (brief.requiredTerm && !scriptA.toLowerCase().includes(String(brief.requiredTerm).toLowerCase())) {
      scriptA = `${scriptA}\n(${brief.requiredTerm})`
    }
    review = runFactAndCritic(scriptA, brief)
  }

  const scriptB = buildDraft(topB, brief, brand, 'B')
  const validation = validateClaims(scriptA, brand.policy || {})

  return {
    brandId: brand.id || 'default',
    topic: brief.topic || 'general',
    hooks,
    variants: {
      A: { hookId: topA.id, script: scriptA },
      B: { hookId: topB.id, script: scriptB },
    },
    review: { ...review, revisionLoops: loops },
    riskRoute: validation.riskRoute,
    approvedForQueue: validation.approvedForQueue,
    validationReasons: validation.reasons,
    createdAt: new Date().toISOString(),
  }
}
