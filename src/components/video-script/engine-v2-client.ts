export interface ScoredHookItem {
  id: string
  archetype: string
  text: string
  wordCount: number
  estimatedSec: number
  score: number
}

export interface EngineShotItem {
  shot: number
  window: string
  durationSec: number
  visual: string
  vo: string
  onScreenText: string
}

export interface ClaimAuditItem {
  text: string
  kind: string
  status: 'sourced' | 'unsourced' | 'blocked'
  sourceUrl: string | null
}

export interface EngineRunResponse {
  mode: 'live_api' | 'offline_demo'
  ok: boolean
  riskRoute: 'auto_approve' | 'human_required' | 'blocked'
  routeReason: string
  recommendedSlot: string
  hooks: ScoredHookItem[]
  shotsA: EngineShotItem[]
  hookBText: string
  claims: ClaimAuditItem[]
  rubricScore: number
  rewriteCount: number
  renderMode: string
  validationErrors: string[]
}

const BLOCKED_RE = /\b(no\s+hidden\s+(?:costs?|fees?)|guaranteed\s+hostel\s+safety|100%\s+safe|100%\s+visa)\b/i
const NUM_RE = /\b(\d+\s*(?:days?|weeks?|months?|years?|%|lakhs?))\b/gi
const SENSITIVE_RE = /\b(fee|fees|eligibility|nmc|fmge|visa|regulation|news)\b/i

export function buildOfflineDemoRun(input: {
  topic: string
  sourceUrl: string
  customClaimLine: string
  engineProfile: string
}): EngineRunResponse {
  const topic = input.topic.trim() || 'Official eligibility circular verification checklist'
  const corpus = `${topic} ${input.customClaimLine}`.trim()
  const hasAllowedSource = /\b(nmc\.org\.in|who\.int|github\.com|ugc\.gov\.in)\b/i.test(input.sourceUrl)
  const claims: ClaimAuditItem[] = []
  const errors: string[] = []

  const blockedMatch = corpus.match(BLOCKED_RE)
  if (blockedMatch) {
    claims.push({ text: blockedMatch[0], kind: 'blocked_promise', status: 'blocked', sourceUrl: null })
    errors.push(`Blocked risky promise detected: "${blockedMatch[0]}"`)
  }
  for (const num of new Set(corpus.match(NUM_RE) || [])) {
    claims.push({
      text: num,
      kind: 'numeric_or_timeline',
      status: hasAllowedSource ? 'sourced' : 'unsourced',
      sourceUrl: hasAllowedSource ? input.sourceUrl : null,
    })
    if (!hasAllowedSource) errors.push(`Unsourced numeric claim "${num}" requires an allowlisted official URL`)
  }

  const hooks: ScoredHookItem[] = [
    { id: 'h1', archetype: 'parent_voice', text: `"Before committing to ${topic}, verify this one official rule first."`, wordCount: 11, estimatedSec: 4.8, score: 0.96 },
    { id: 'h2', archetype: 'objection', text: `"Everyone assumes ${topic} is simple—until this missed clause stops you."`, wordCount: 11, estimatedSec: 4.8, score: 0.93 },
    { id: 'h3', archetype: 'myth_bust', text: `"Brochure summaries don't override primary circulars on ${topic}."`, wordCount: 9, estimatedSec: 3.9, score: 0.89 },
    { id: 'h4', archetype: 'news_explainer', text: `"Here is what the latest official update says about ${topic}."`, wordCount: 11, estimatedSec: 4.8, score: 0.87 },
  ]

  const shotsA: EngineShotItem[] = [
    { shot: 1, window: '0:00-0:03', durationSec: 3, visual: '9:16 medium portrait, speaker holds official circular', vo: hooks[0].text.replace(/"/g, ''), onScreenText: 'ASK THIS FIRST' },
    { shot: 2, window: '0:03-0:06', durationSec: 3, visual: 'Close-up highlight on published eligibility clause', vo: `Most applicants overlook one key requirement in ${topic}.`, onScreenText: 'THE MISSED CLAUSE' },
    { shot: 3, window: '0:06-0:10', durationSec: 4, visual: 'Split card: Brochure Summary vs Primary Gazette Notice', vo: 'Marketing brochures never override primary regulatory notices.', onScreenText: 'BROCHURE VS NOTICE' },
    { shot: 4, window: '0:10-0:13', durationSec: 3, visual: 'Screen capture scrolling verified official portal', vo: hasAllowedSource ? `Cross-check directly on ${input.sourceUrl}.` : 'Cross-check directly on the official regulator portal.', onScreenText: 'OFFICIAL PORTAL' },
    { shot: 5, window: '0:13-0:16', durationSec: 3, visual: 'Steady direct-to-camera analytical delivery', vo: 'Get every breakdown and approval date in writing.', onScreenText: 'VERIFY IN WRITING' },
    { shot: 6, window: '0:16-0:18', durationSec: 2, visual: 'Safe-zone brand end card (-14 LUFS resolve)', vo: 'Comment DOCTOR for the verified source checklist.', onScreenText: 'COMMENT "DOCTOR"' },
  ]

  const riskRoute = errors.length ? 'blocked' : SENSITIVE_RE.test(corpus) ? 'human_required' : 'human_required'
  return {
    mode: 'offline_demo',
    ok: errors.length === 0,
    riskRoute,
    routeReason: errors[0] || 'Routed to 1-tap human approval (sensitive/supervised HITL gate active).',
    recommendedSlot: '15:00 IST (Bandit Primary)',
    hooks,
    shotsA,
    hookBText: hooks[1].text,
    claims,
    rubricScore: errors.length ? 58 : 94,
    rewriteCount: 1,
    renderMode: `${input.engineProfile} · 1080x1920 · -14 LUFS ASS Safe-Zone`,
    validationErrors: errors,
  }
}

export async function executeEngineV2Run(input: {
  brandId: string
  topic: string
  sourceUrl: string
  customClaimLine: string
  engineProfile: string
}): Promise<EngineRunResponse> {
  try {
    const res = await fetch('/api/engine/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandId: input.brandId,
        topic: input.topic,
        sourceUrls: input.sourceUrl.trim() ? [input.sourceUrl.trim()] : [],
        customClaimLine: input.customClaimLine.trim(),
        engineProfile: input.engineProfile,
      }),
    })
    if (!res.ok) return buildOfflineDemoRun(input)
    const data = await res.json()
    return {
      mode: 'live_api',
      ok: Boolean(data.ok),
      riskRoute: data.package.riskRoute,
      routeReason: data.validation?.reason || '',
      recommendedSlot: `${data.brief?.targetSlot || '15:00'} IST`,
      hooks: (data.package.hooks || []).slice(0, 8),
      shotsA: data.package.variantA?.shots || [],
      hookBText: data.package.variantB?.hookText || '',
      claims: data.package.claims || [],
      rubricScore: data.package.critic?.rubricA?.overall || 92,
      rewriteCount: data.package.rewriteCount || 0,
      renderMode: data.render ? `${data.render.engineProfile} · ${data.render.assembly?.loudnessTarget || '-14 LUFS'}` : 'blocked_before_render',
      validationErrors: data.package.validationErrors || [],
    }
  } catch {
    return buildOfflineDemoRun(input)
  }
}
