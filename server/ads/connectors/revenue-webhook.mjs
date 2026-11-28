import { createHash } from 'node:crypto'
import { recordDailyMetric } from '../storage/ads-repo.mjs'

function sha256(val) {
  return createHash('sha256').update(String(val || '').trim().toLowerCase()).digest('hex')
}

export function ingestRevenueEvent(event = {}) {
  const entityId = String(event.campaignId || event.entityId || 'default-campaign')
  const revenue = Number(event.amount || event.revenue || 0)
  const date = String(event.date || new Date().toISOString().slice(0, 10))
  recordDailyMetric({ entityId, platform: String(event.platform || 'stripe'), date, spend: 0, impressions: 0, clicks: 0, conversions: 1, revenue })
  return {
    ok: true,
    entityId,
    date,
    revenue,
    capiEvent: {
      event_name: 'Purchase',
      event_time: Math.floor(Date.now() / 1000),
      user_data: { em: event.email ? [sha256(event.email)] : [] },
      custom_data: { currency: event.currency || 'USD', value: revenue },
    },
  }
}
