/**
 * Agent 3 (Step 2): Fact-Checker & Compliance Claim Extractor (<125 lines)
 * Detects risky promises, blocked phrases, unsourced numbers/durations, and sensitive topics.
 */

const IMPLIED_PROMISE_PATTERNS = [
  { code: 'IMPLIED_SAFETY_PROMISE', label: 'Implied hostel/campus safety guarantee', re: /\b(100%\s+safe|completely\s+safe\s+hostel|guaranteed\s+hostel\s+safety|zero[- ]risk\s+hostel)\b/i },
  { code: 'HIDDEN_COST_PROMISE', label: 'Unverifiable zero-hidden-cost claim', re: /\bno\s+hidden\s+(costs?|fees?|charges?)\b/i },
  { code: 'OUTCOME_GUARANTEE', label: 'Unlawful outcome or visa guarantee', re: /\b(100%\s+(visa|passing|admission|job)|guaranteed\s+(visa|admission|license))\b/i },
]

const NUMERIC_CLAIM_RE = /\b(\d+\s*(?:days?|weeks?|months?|years?|%|lakhs?|crores?|usd|inr|rs\.?)|\$\d+|₹\s*\d+)\b/gi

function extractHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return ''
  }
}

export function runFactCheck({ brief, variantA, variantB, complianceRules }) {
  const allowed = new Set((complianceRules.allowedDomains || []).map((d) => d.toLowerCase().replace(/^www\./, '')))
  const sourceUrls = Array.isArray(brief.sourceUrls) ? brief.sourceUrls : []
  const verifiedSources = sourceUrls.filter((u) => {
    const host = extractHostname(u)
    return host && [...allowed].some((dom) => host === dom || host.endsWith(`.${dom}`))
  })

  const corpus = [
    brief.topic,
    brief.whyNow,
    ...(variantA?.shots || []).map((s) => s.vo),
    ...(variantB?.shots || []).map((s) => s.vo),
  ].join(' ')

  const claims = []
  const blockedViolations = []

  for (const phrase of complianceRules.blockedPhrases || []) {
    if (phrase && corpus.toLowerCase().includes(phrase.toLowerCase())) {
      blockedViolations.push(`Blocked phrase detected: "${phrase}"`)
      claims.push({ text: phrase, kind: 'blocked_phrase', status: 'blocked', sourceUrl: null })
    }
  }

  for (const rule of IMPLIED_PROMISE_PATTERNS) {
    const match = corpus.match(rule.re)
    if (match) {
      blockedViolations.push(`${rule.label}: "${match[0]}"`)
      claims.push({ text: match[0], kind: rule.code, status: 'blocked', sourceUrl: null })
    }
  }

  const numericMatches = [...new Set((corpus.match(NUMERIC_CLAIM_RE) || []).map((m) => m.trim()))]
  for (const numClaim of numericMatches) {
    const hasVerifiedSource = verifiedSources.length > 0
    claims.push({
      text: numClaim,
      kind: 'numeric_or_timeline',
      status: hasVerifiedSource ? 'sourced' : 'unsourced',
      sourceUrl: verifiedSources[0] || null,
    })
    if (!hasVerifiedSource) {
      blockedViolations.push(`Unsourced numeric/timeline claim "${numClaim}" requires an allowlisted source URL`)
    }
  }

  const lowerCorpus = corpus.toLowerCase()
  const sensitiveHits = (complianceRules.sensitiveKeywords || []).filter((kw) =>
    kw && new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lowerCorpus)
  )

  return {
    ok: blockedViolations.length === 0,
    claims,
    verifiedSources,
    unverifiedSources: sourceUrls.filter((u) => !verifiedSources.includes(u)),
    sensitiveHits,
    requiresHumanGate: sensitiveHits.length > 0 || brief.triggerKind === 'regulatory_news',
    blockedViolations,
  }
}
