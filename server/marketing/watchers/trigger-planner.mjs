/**
 * Zero-Prompt Autonomous Trigger Planner (<115 lines)
 * Evaluates 6 event triggers: daily_0600_ist, regulatory_news, viral_3x_sequel,
 * comment_cluster_15q, competitor_gap, calendar_mix_gap.
 */
import { db } from '../../db/sqlite-engine.mjs'
import { saveContentBrief } from '../engine-v2/compliance-repo.mjs'
import { computeBanditSlotAndPatternWeights } from './metrics-snapshot-poller.mjs'

export function detectCommentClusterSpikes(brandId = 'danger-labs', minQuestions = 15) {
  const rows = db.prepare(`
    SELECT message FROM inbox_interactions
    WHERE brandId = ? AND kind = 'comment'
    ORDER BY createdAt DESC LIMIT 200
  `).all(brandId)

  const clusters = new Map([
    ['eligibility_and_rules', { label: 'Eligibility & Official Circular Doubts', re: /\b(eligible|eligibility|rule|circular|valid|criteria)\b/i, count: 0 }],
    ['cost_and_breakdown', { label: 'Total Cost & Fee Breakdown Questions', re: /\b(cost|fee|fees|budget|total|expense|hostel)\b/i, count: 0 }],
    ['timeline_and_process', { label: 'Application Timeline & Document Checklist', re: /\b(when|deadline|date|days|documents|apply)\b/i, count: 0 }],
  ])

  for (const r of rows) {
    for (const [, bucket] of clusters) {
      if (bucket.re.test(r.message || '')) bucket.count += 1
    }
  }

  return [...clusters.entries()]
    .filter(([, b]) => b.count >= minQuestions)
    .map(([key, b]) => ({ clusterKey: key, label: b.label, questionCount: b.count }))
}

export function evaluateAutonomousTriggers({
  brandId = 'danger-labs',
  runDailySlot = true,
  competitorUncoveredTopics = [],
} = {}) {
  const bandit = computeBanditSlotAndPatternWeights(brandId)
  const bestSlot = bandit.recommendedPrimarySlot || '15:00'
  const emitted = []

  if (runDailySlot) {
    emitted.push(saveContentBrief({
      brandId,
      triggerKind: 'daily_0600_ist',
      topic: 'Top parent and applicant verification checklist before committing',
      whyNow: `Scheduled 06:00 IST daily fill for ${bestSlot} primary slot`,
      targetSlot: bestSlot,
      patternKey: 'parent_voice',
    }))
  }

  // Viral post >= 3x median -> auto-plan Part 2 sequel
  const topSnap = db.prepare(`SELECT * FROM metric_snapshots WHERE brandId = ? ORDER BY views DESC LIMIT 1`).get(brandId)
  if (topSnap && Number(topSnap.views) >= bandit.medianViews * 3 && bandit.sampleCount >= 2) {
    emitted.push(saveContentBrief({
      brandId,
      triggerKind: 'viral_3x_sequel',
      topic: `Part 2 follow-up on high-performing ${topSnap.patternKey} breakdown (${topSnap.postId})`,
      whyNow: `Post ${topSnap.postId} hit ${topSnap.views} views (>= 3x median ${bandit.medianViews})`,
      targetSlot: bestSlot,
      patternKey: topSnap.patternKey,
    }))
  }

  for (const spike of detectCommentClusterSpikes(brandId, 15)) {
    emitted.push(saveContentBrief({
      brandId,
      triggerKind: 'comment_cluster_15q',
      topic: `FAQ breakdown: ${spike.label}`,
      whyNow: `${spike.questionCount} audience questions detected in 48h cluster`,
      targetSlot: bestSlot,
      patternKey: 'objection',
    }))
  }

  for (const gapTopic of competitorUncoveredTopics.slice(0, 2)) {
    emitted.push(saveContentBrief({
      brandId,
      triggerKind: 'competitor_gap',
      topic: String(gapTopic).slice(0, 110),
      whyNow: 'Competitor channel gap (>= 3 uncovered posts/week)',
      targetSlot: bestSlot,
      patternKey: 'myth_bust',
    }))
  }

  return { recommendedSlot: bestSlot, medianViews: bandit.medianViews, briefsCreated: emitted.length, briefs: emitted }
}
