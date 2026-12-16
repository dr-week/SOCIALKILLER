/**
 * Agent 1 (Step 2): Generates 8 candidate hooks across 8 archetypes and scores them
 * against empirical metric_snapshots priors + 2.3 words/sec 3-second hook budget.
 */
import { db } from '../../db/sqlite-engine.mjs'

export const HOOK_ARCHETYPES = [
  { key: 'parent_voice', basePrior: 0.94, build: (t) => `"Before paying a single rupee for ${t}, ask this one question first."` },
  { key: 'objection', basePrior: 0.91, build: (t) => `"Everyone says ${t} is straightforward—until this hidden rule blocks you."` },
  { key: 'myth_bust', basePrior: 0.88, build: (t) => `"Stop trusting brochure summaries about ${t}. Here is what the official notice says."` },
  { key: 'news_explainer', basePrior: 0.86, build: (t) => `"A new official update just changed how ${t} works this intake."` },
  { key: 'cost_breakdown', basePrior: 0.85, build: (t) => `"The real math behind ${t} that most brochures leave out."` },
  { key: 'journey', basePrior: 0.83, build: (t) => `"Day one tackling ${t}: here is the exact checklist that saved weeks."` },
  { key: 'contrarian', basePrior: 0.81, build: (t) => `"Why rushing ${t} early is the fastest way to make an expensive mistake."` },
  { key: 'timeline_proof', basePrior: 0.79, build: (t) => `"Three verified checkpoints you must confirm before committing to ${t}."` },
]

function countWords(text) {
  return String(text || '').replace(/[^\w\s-]/g, ' ').trim().split(/\s+/).filter(Boolean).length
}

export function loadPatternPriors(brandId = 'danger-labs') {
  const rows = db.prepare(`
    SELECT patternKey, AVG(views) AS avgViews, COUNT(*) AS samples
    FROM metric_snapshots
    WHERE brandId = ?
    GROUP BY patternKey
  `).all(brandId)

  if (!rows.length) return {}
  const maxViews = Math.max(1, ...rows.map((r) => Number(r.avgViews || 1)))
  const map = {}
  for (const row of rows) {
    map[row.patternKey] = Number((0.65 + 0.35 * (Number(row.avgViews || 0) / maxViews)).toFixed(3))
  }
  return map
}

export function generateScoredHooks({ topic, preferredPattern = 'parent_voice', brandId = 'danger-labs' } = {}) {
  const cleanTopic = String(topic || 'your roadmap')
    .replace(/["']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 72)

  const livePriors = loadPatternPriors(brandId)

  const candidates = HOOK_ARCHETYPES.map((arch, idx) => {
    const text = arch.build(cleanTopic)
    const words = countWords(text)
    const spokenSec = Number((words / 2.3).toFixed(1))
    const pacingBonus = words >= 7 && words <= 15 ? 0.05 : -0.06
    const preferredBonus = arch.key === preferredPattern ? 0.04 : 0
    const prior = livePriors[arch.key] ?? arch.basePrior
    const score = Number(Math.min(0.99, Math.max(0.4, prior + pacingBonus + preferredBonus)).toFixed(3))

    return {
      id: `hook-${idx + 1}`,
      archetype: arch.key,
      text,
      wordCount: words,
      estimatedSec: spokenSec,
      empiricalPrior: prior,
      score,
    }
  })

  return candidates.sort((a, b) => b.score - a.score)
}
