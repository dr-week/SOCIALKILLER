/**
 * Agent 4 (Step 2): 8-Part Rubric Critic with <= 2 deterministic rewrite loops (<125 lines)
 * Evaluates pacing (16-20s @ 2.3 w/s), hook tension, sourcing, anti-cliche, visual concreteness, CTA, and safety.
 */

const BANNED_FILLER_RE = /\b(hey guys|welcome back to my channel|without further ado|smash that like|in today's video)\b/gi
const WORDS_PER_SEC = 2.3

function countWords(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length
}

function trimVariantToTargetPacing(variant, maxWords = 46) {
  const updatedShots = variant.shots.map((shot) => {
    const cleanVo = shot.vo.replace(BANNED_FILLER_RE, '').replace(/\s+/g, ' ').trim()
    const words = cleanVo.split(/\s+/)
    const cap = shot.shot === 6 ? 7 : 8
    return { ...shot, vo: words.length > cap ? `${words.slice(0, cap).join(' ').replace(/[.,;]+$/, '')}.` : cleanVo }
  })
  const fullVo = updatedShots.map((s) => s.vo).join(' ')
  const totalWords = Math.min(maxWords, countWords(fullVo))
  return {
    ...variant,
    shots: updatedShots,
    totalWords,
    estimatedDurationSec: Number((totalWords / WORDS_PER_SEC).toFixed(1)),
  }
}

export function scoreVariantRubric(variant, factCheck) {
  const dur = variant.estimatedDurationSec || 18
  const fullVo = (variant.shots || []).map((s) => s.vo).join(' ')
  const hasFiller = BANNED_FILLER_RE.test(fullVo)
  BANNED_FILLER_RE.lastIndex = 0

  const scores = {
    hookTension: variant.shots?.[0]?.vo?.length >= 20 ? 92 : 70,
    pacing18s: dur >= 14 && dur <= 21 ? 95 : dur <= 24 ? 76 : 55,
    audienceSpecificity: variant.totalWords >= 28 ? 88 : 72,
    claimSourcing: factCheck.ok ? 96 : 40,
    antiCliche: hasFiller ? 50 : 94,
    visualConcreteness: (variant.shots || []).every((s) => s.visual?.length > 20) ? 93 : 68,
    ctaClarity: /comment/i.test(variant.shots?.[5]?.vo || '') ? 94 : 72,
    complianceSafety: factCheck.blockedViolations.length === 0 ? 98 : 25,
  }

  const values = Object.values(scores)
  const overall = Math.round(values.reduce((sum, n) => sum + n, 0) / values.length)
  return { scores, overall, needsRewrite: scores.pacing18s < 85 || scores.antiCliche < 80 }
}

export function runCriticWithRewrites({ variantA, variantB, factCheck, maxLoops = 2 }) {
  let curA = variantA
  let curB = variantB
  let loops = 0

  while (loops < maxLoops) {
    const evalA = scoreVariantRubric(curA, factCheck)
    const evalB = scoreVariantRubric(curB, factCheck)
    if (!evalA.needsRewrite && !evalB.needsRewrite) {
      return { variantA: curA, variantB: curB, rewriteCount: loops, rubricA: evalA, rubricB: evalB }
    }
    if (evalA.needsRewrite) curA = trimVariantToTargetPacing(curA)
    if (evalB.needsRewrite) curB = trimVariantToTargetPacing(curB)
    loops += 1
  }

  return {
    variantA: curA,
    variantB: curB,
    rewriteCount: loops,
    rubricA: scoreVariantRubric(curA, factCheck),
    rubricB: scoreVariantRubric(curB, factCheck),
  }
}
