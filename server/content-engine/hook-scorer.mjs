// Generates and scores 8 brand-agnostic hook variants per brief.
const ANGLES = [
  { id: 'curiosity', tpl: (t, a) => `Most ${a} miss this about ${t}:` },
  { id: 'objection', tpl: (t) => `Think ${t} is too slow or expensive? Watch this.` },
  { id: 'myth-bust', tpl: (t) => `Stop believing this myth about ${t}.` },
  { id: 'social-proof', tpl: (t, a) => `How ${a} are getting better results with ${t}:` },
  { id: 'urgency', tpl: (t) => `Before you try ${t} this week, check this first.` },
  { id: 'how-to', tpl: (t) => `3 steps to get ${t} right on the first try:` },
  { id: 'contrarian', tpl: (t) => `Why the standard advice on ${t} fails:` },
  { id: 'story', tpl: (t, _a, b) => `What ${b} learned after testing ${t}:` },
]

export function scoreHook(text, brand = {}) {
  const words = text.trim().split(/\s+/).length
  const clarity = words >= 5 && words <= 16 ? 9 : 7
  const curiosity = /[?:]$|\b(most|stop|why|how|secret|myth)\b/i.test(text) ? 9 : 7
  const compliance = /\b(100%|guarantee|no hidden|overnight)\b/i.test(text) ? 4 : 10
  const brandFit = brand.tone && text.toLowerCase().includes(String(brand.tone).toLowerCase()) ? 1 : 0
  const total = clarity + curiosity + compliance + brandFit
  return { clarity, curiosity, compliance, total }
}

export function generateScoredHooks(brief, brand = {}) {
  const topic = String(brief.topic || 'your workflow').trim()
  const audience = String(brand.audience || brief.audience || 'teams').trim()
  const brandName = String(brand.name || 'our team').trim()

  return ANGLES.map((angle, i) => {
    const text = angle.tpl(topic, audience, brandName)
    const scores = scoreHook(text, brand)
    return { id: `hook_${i + 1}_${angle.id}`, angle: angle.id, text, ...scores }
  }).sort((a, b) => b.total - a.total)
}
