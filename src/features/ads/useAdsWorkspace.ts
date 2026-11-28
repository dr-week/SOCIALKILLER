import { ref, computed } from 'vue'
import { generateAdFramework, type AdFrameworkId } from '../../domain/ads/ad-frameworks'
import { runQuboBanditSimulation, evaluateTelemetry, type SimulationResult } from '../../domain/ads/ads-simulator'
import { DEMO_CAMPAIGNS, DEMO_APPROVALS, DEMO_AUDIT_REPORT } from './ads-demo-data'

export function useAdsWorkspace() {
  const campaigns = ref<any[]>([])
  const approvals = ref<any[]>([])
  const auditReport = ref<string>('')
  const simulation = ref<SimulationResult | null>(null)
  const loading = ref(false)
  const paperTrade = ref(true)
  const selectedFramework = ref<AdFrameworkId>('3-2-2-dct')
  const dailyBudget = ref(100)

  const frameworkPreview = computed(() => generateAdFramework(selectedFramework.value, dailyBudget.value))
  const telemetry = computed(() => evaluateTelemetry(campaigns.value))

  const totals = computed(() => {
    let spend = 0, revenue = 0, conversions = 0, clicks = 0, impressions = 0
    for (const c of campaigns.value) {
      const m = c.metrics || {}
      spend += Number(m.spend || 0)
      revenue += Number(m.revenue || 0)
      conversions += Number(m.conversions || 0)
      clicks += Number(m.clicks || 0)
      impressions += Number(m.impressions || 0)
    }
    return {
      spend: spend.toFixed(2),
      roas: spend > 0 ? (revenue / spend).toFixed(2) : '0.00',
      cpa: conversions > 0 ? (spend / conversions).toFixed(2) : '0.00',
      ctr: impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00',
    }
  })

  function loadDemoState() {
    campaigns.value = DEMO_CAMPAIGNS
    approvals.value = DEMO_APPROVALS
  }

  async function refresh() {
    loading.value = true
    try {
      const [cRes, aRes] = await Promise.all([fetch('/api/ads/campaigns'), fetch('/api/ads/approvals')])
      if (!cRes.ok || !aRes.ok) { loadDemoState(); return }
      const [cData, aData] = await Promise.all([cRes.json(), aRes.json()])
      campaigns.value = cData.campaigns || []
      approvals.value = aData.pending || []
    } catch {
      loadDemoState()
    } finally {
      loading.value = false
    }
  }

  async function syncAndAudit() {
    loading.value = true
    try {
      const syncRes = await fetch('/api/ads/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      if (!syncRes.ok) { loadDemoState(); auditReport.value = DEMO_AUDIT_REPORT; return }
      const res = await fetch('/api/ads/audit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const data = await res.json()
      auditReport.value = data.recommendation || DEMO_AUDIT_REPORT
      await refresh()
    } catch {
      loadDemoState()
      auditReport.value = DEMO_AUDIT_REPORT
    } finally {
      loading.value = false
    }
  }

  async function executeApproval(auditId: string, decision: 'approve' | 'reject') {
    try {
      const res = await fetch('/api/ads/approvals/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auditId, decision, paperTrade: paperTrade.value }),
      })
      if (!res.ok) { approvals.value = approvals.value.filter((a) => a.id !== auditId); return }
      await refresh()
    } catch {
      approvals.value = approvals.value.filter((a) => a.id !== auditId)
    }
  }

  async function runSimulation() {
    try {
      const res = await fetch('/api/ads/qubo-allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ totalBudget: dailyBudget.value }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.shifts) { simulation.value = data; return }
      }
    } catch { /* fallback to local QUBO + Bandit simulator */ }
    simulation.value = runQuboBanditSimulation(campaigns.value, dailyBudget.value)
  }

  return { campaigns, approvals, auditReport, simulation, telemetry, loading, paperTrade, selectedFramework, dailyBudget, frameworkPreview, totals, refresh, syncAndAudit, executeApproval, runSimulation }
}
