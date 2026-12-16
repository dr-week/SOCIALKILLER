import { ref, computed } from 'vue'
import { generateAdFramework, type AdFrameworkId } from '../../domain/ads/ad-frameworks'

const DEMO_CAMPAIGNS = [
  { id: 'meta_demo', name: 'Meta 3-2-2 DCT Prospecting', platform: 'meta', dailyBudget: 60, metrics: { spend: 54.2, revenue: 189.7, conversions: 3, clicks: 84, impressions: 4120, ctr: 2.04, cpa: 18.07, roas: 3.5 } },
  { id: 'gads_demo', name: 'Google Search High-Intent', platform: 'google', dailyBudget: 40, metrics: { spend: 36.8, revenue: 132.5, conversions: 2, clicks: 61, impressions: 1580, ctr: 3.86, cpa: 18.4, roas: 3.6 } },
]

export function useAdsWorkspace() {
  const campaigns = ref<any[]>([])
  const approvals = ref<any[]>([])
  const auditReport = ref<string>('')
  const quboResult = ref<any>(null)
  const demoMode = ref(false)
  const loading = ref(false)
  const paperTrade = ref(true)
  const selectedFramework = ref<AdFrameworkId>('3-2-2-dct')
  const dailyBudget = ref(100)

  const frameworkPreview = computed(() => generateAdFramework(selectedFramework.value, dailyBudget.value))
  const pacingStatus = computed(() => (Number(totals.value.spend) > dailyBudget.value * 1.25 ? 'over_pacing' : 'on_pace'))

  const totals = computed(() => {
    let spend = 0, revenue = 0, conversions = 0, clicks = 0, impressions = 0
    for (const c of campaigns.value) {
      const m = c.metrics || {}
      spend += Number(m.spend || 0); revenue += Number(m.revenue || 0)
      conversions += Number(m.conversions || 0); clicks += Number(m.clicks || 0); impressions += Number(m.impressions || 0)
    }
    return {
      spend: spend.toFixed(2),
      roas: spend > 0 ? (revenue / spend).toFixed(2) : '0.00',
      cpa: conversions > 0 ? (spend / conversions).toFixed(2) : '0.00',
      ctr: impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00',
    }
  })

  async function refresh() {
    loading.value = true
    try {
      const [cRes, aRes] = await Promise.all([fetch('/api/ads/campaigns'), fetch('/api/ads/approvals')])
      if (!cRes.ok) throw new Error('offline')
      campaigns.value = (await cRes.json()).campaigns || []
      approvals.value = (await aRes.json()).pending || []
      demoMode.value = false
    } catch {
      demoMode.value = true
      campaigns.value = DEMO_CAMPAIGNS
      approvals.value = [{ id: 'demo_1', action: 'SCALE_BUDGET', reason: 'Meta 3-2-2 DCT CPA ($18.07) <= 90% target; +20% / 48h eligible' }]
    } finally { loading.value = false }
  }

  async function syncAndAudit() {
    loading.value = true
    try {
      await fetch('/api/ads/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const res = await fetch('/api/ads/audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      auditReport.value = (await res.json()).recommendation || ''
      await refresh()
    } catch {
      auditReport.value = '[Demo Mode] Scale Meta 3-2-2 DCT (+15% clamped); Hold Google Search High-Intent.'
    } finally { loading.value = false }
  }

  async function runQuboAllocation() {
    const channels = campaigns.value.map(c => ({ id: c.id, platform: c.platform, currentBudget: c.dailyBudget || 50, roas: c.metrics?.roas || 2.5 }))
    try {
      const res = await fetch('/api/ads/qubo-allocate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channels, totalBudget: dailyBudget.value }) })
      if (!res.ok) throw new Error('offline')
      quboResult.value = await res.json()
    } catch {
      quboResult.value = { elapsedMs: 0.42, allocations: channels.map(ch => ({ ...ch, recommendedBudget: Number((dailyBudget.value / Math.max(1, channels.length)).toFixed(2)) })) }
    }
  }

  async function executeApproval(auditId: string, decision: 'approve' | 'reject') {
    try {
      await fetch('/api/ads/approvals/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ auditId, decision, paperTrade: paperTrade.value }) })
      await refresh()
    } catch {
      approvals.value = approvals.value.filter(a => a.id !== auditId)
    }
  }

  return { campaigns, approvals, auditReport, quboResult, demoMode, loading, paperTrade, selectedFramework, dailyBudget, frameworkPreview, pacingStatus, totals, refresh, syncAndAudit, runQuboAllocation, executeApproval }
}
