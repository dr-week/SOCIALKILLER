/**
 * Multi-Window (1h / 24h / 48h / 7d) Metrics Snapshot Poller & Bandit -> QUBO Optimizer (<125 lines)
 */
import { randomUUID } from 'node:crypto'
import { db } from '../../db/sqlite-engine.mjs'
import { allocateBanditWeights } from '../../ads/engine/bandit-allocator.mjs'
import { optimizePostSchedule } from '../scheduling/qubo-scheduler.mjs'

export const VALID_WINDOWS = new Set(['1h', '24h', '48h', '7d'])

export function recordMetricSnapshot(input = {}) {
  const windowKey = VALID_WINDOWS.has(input.windowKey) ? input.windowKey : '24h'
  const row = {
    id: input.id || `snap-${randomUUID().slice(0, 8)}`,
    postId: String(input.postId || 'post-demo'),
    brandId: String(input.brandId || 'danger-labs'),
    platformId: String(input.platformId || 'youtube'),
    patternKey: String(input.patternKey || 'parent_voice'),
    slotKey: String(input.slotKey || '15:00'),
    windowKey,
    views: Math.max(0, Number(input.views || 0)),
    likes: Math.max(0, Number(input.likes || 0)),
    comments: Math.max(0, Number(input.comments || 0)),
    shares: Math.max(0, Number(input.shares || 0)),
    saves: Math.max(0, Number(input.saves || 0)),
    capturedAt: input.capturedAt || new Date().toISOString(),
  }
  db.prepare(`
    INSERT OR REPLACE INTO metric_snapshots
      (id, postId, brandId, platformId, patternKey, slotKey, windowKey, views, likes, comments, shares, saves, capturedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    row.id, row.postId, row.brandId, row.platformId, row.patternKey, row.slotKey,
    row.windowKey, row.views, row.likes, row.comments, row.shares, row.saves, row.capturedAt
  )
  return row
}

function computeMedian(nums) {
  if (!nums.length) return 0
  const sorted = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid]
}

export function computeBanditSlotAndPatternWeights(brandId = 'danger-labs') {
  const snaps = db.prepare(`SELECT * FROM metric_snapshots WHERE brandId = ? ORDER BY capturedAt DESC LIMIT 200`).all(brandId)
  const medianViews = computeMedian(snaps.map((s) => Number(s.views || 0))) || 10000

  const slotBuckets = new Map([
    ['15:00', { id: '15:00', name: '15:00 IST Primary', impressions: 4, clicks: 4, conversions: 3 }],
    ['18:00', { id: '18:00', name: '18:00 IST Control', impressions: 4, clicks: 4, conversions: 1 }],
    ['11:00', { id: '11:00', name: '11:00 IST Morning', impressions: 2, clicks: 2, conversions: 1 }],
  ])

  for (const s of snaps) {
    const bucket = slotBuckets.get(s.slotKey) || { id: s.slotKey, name: s.slotKey, impressions: 1, clicks: 1, conversions: 0 }
    bucket.impressions += 1
    bucket.clicks += 1
    if (Number(s.views || 0) >= medianViews) bucket.conversions += 1
    slotBuckets.set(s.slotKey, bucket)
  }

  const slotWeights = allocateBanditWeights([...slotBuckets.values()], 'ucb1')
  const platforms = ['instagram', 'youtube', 'facebook', 'threads', 'linkedin', 'x']
  const quboCandidateSlots = []
  for (const slot of slotWeights) {
    const hour = Number(String(slot.id).split(':')[0]) || 15
    for (const platform of platforms) {
      quboCandidateSlots.push({
        id: `today_${hour}_${platform}`,
        day: 'Today',
        hour,
        platform,
        engagement: Number((0.65 + slot.weight * 0.35).toFixed(3)),
      })
    }
  }

  const quboPlan = optimizePostSchedule({
    slots: quboCandidateSlots,
    targetCount: 6,
    conflictPenalty: 0.35,
    cadencePenalty: 3.5,
    seed: 42,
  })
  return {
    medianViews,
    sampleCount: snaps.length,
    recommendedPrimarySlot: slotWeights[0]?.id || '15:00',
    slotWeights,
    quboSelectedSlots: quboPlan.selectedSlots,
  }
}
