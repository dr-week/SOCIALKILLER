// Deterministic 3-way compliance & claim validator (auto_approve | human_required | blocked).
const BLOCKED_RULES = [
  { id: 'no_hidden_costs', re: /\bno hidden (?:costs?|fees?)\b/i, reason: 'Deceptive "no hidden costs" claim' },
  { id: 'absolute_guarantee', re: /\b(?:100%\s*guaranteed?|guaranteed\s+results?|zero\s+risk)\b/i, reason: 'Absolute guarantee claim' },
  { id: 'unsourced_days', re: /\bin\s+\d+\s+days?\s+(?:guaranteed|only)\b/i, reason: 'Unsourced day-count promise' },
]

const SENSITIVE_RE = /\b(pric(?:e|ing)|fee|fees|legal|regulat(?:ory|ion)|compliance|visa|eligib(?:le|ility)|medical|diagnos(?:is|tic)|invest(?:ment|ing)|roi)\b/i

export function validateClaims(text, brandPolicy = {}) {
  const body = String(text || '')
  const reasons = []

  for (const rule of BLOCKED_RULES) {
    if (rule.re.test(body)) reasons.push({ level: 'blocked', id: rule.id, reason: rule.reason })
  }
  for (const kw of brandPolicy.blockedKeywords || []) {
    if (kw && body.toLowerCase().includes(String(kw).toLowerCase())) {
      reasons.push({ level: 'blocked', id: 'brand_blocked', reason: `Blocked keyword: ${kw}` })
    }
  }
  if (reasons.length) return { riskRoute: 'blocked', approvedForQueue: false, reasons }

  if (SENSITIVE_RE.test(body)) {
    reasons.push({ level: 'human_required', id: 'sensitive_topic', reason: 'Sensitive/regulated topic requires human review' })
  }
  for (const kw of brandPolicy.sensitiveKeywords || []) {
    if (kw && body.toLowerCase().includes(String(kw).toLowerCase())) {
      reasons.push({ level: 'human_required', id: 'brand_sensitive', reason: `Brand sensitive keyword: ${kw}` })
    }
  }
  if (reasons.length) return { riskRoute: 'human_required', approvedForQueue: true, reasons }

  const canAuto = Boolean(brandPolicy.autoApproveLowRisk)
  return {
    riskRoute: canAuto ? 'auto_approve' : 'human_required',
    approvedForQueue: true,
    reasons: canAuto ? [] : [{ level: 'human_required', id: 'default_hitl', reason: 'Default 1-tap HITL policy' }],
  }
}
