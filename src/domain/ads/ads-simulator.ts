export interface SimulationResult {
  latencyMs: number
  totalBudget: number
  shifts: Array<{ id: string; name: string; currentBudget: number; recommendedBudget: number; deltaPct: number }>
  banditWeights: Array<{ id: string; name: string; weightPct: number; roas: number }>
}

export interface TelemetryStatus {
  pacing: 'on_pace' | 'over_pacing' | 'under_pacing'
  pacingLabel: string
  guardrail: 'healthy' | 'clamped' | 'breaker_tripped'
  guardrailLabel: string
}

export function runQuboBanditSimulation(campaigns: any[], totalBudget = 150): SimulationResult {
  const t0 = performance.now()
  const list = campaigns.length ? campaigns : [
    { id: 'demo-1', name: 'TOFU Broad Video', budget: 70, metrics: { spend: 68, revenue: 245, conversions: 9 } },
    { id: 'demo-2', name: 'MOFU Retargeting', budget: 50, metrics: { spend: 48, revenue: 192, conversions: 7 } },
    { id: 'demo-3', name: 'Creative Lab DCT', budget: 30, metrics: { spend: 29, revenue: 52, conversions: 2 } },
  ]
  const scores = list.map((c) => {
    const m = c.metrics || {}
    const spend = Math.max(1, Number(m.spend || 1))
    const roas = Number(m.revenue || 0) / spend
    return { c, roas, score: Math.max(0.1, roas * 1.2 + Number(m.conversions || 0) * 0.05) }
  })
  const sumScore = scores.reduce((acc, s) => acc + s.score, 0) || 1
  const shifts = scores.map(({ c, score }) => {
    const current = Number(c.budget || totalBudget / list.length)
    const rawTarget = (score / sumScore) * totalBudget
    const maxShift = current * 0.15
    const clamped = Math.max(current - maxShift, Math.min(current + maxShift, rawTarget))
    const deltaPct = current > 0 ? ((clamped - current) / current) * 100 : 0
    return {
      id: String(c.id || c.name),
      name: String(c.name || 'Campaign'),
      currentBudget: Number(current.toFixed(2)),
      recommendedBudget: Number(clamped.toFixed(2)),
      deltaPct: Number(deltaPct.toFixed(1)),
    }
  })
  const banditWeights = scores.map(({ c, roas, score }) => ({
    id: String(c.id || c.name),
    name: String(c.name || 'Creative'),
    weightPct: Number(((score / sumScore) * 100).toFixed(1)),
    roas: Number(roas.toFixed(2)),
  }))
  const latencyMs = Number(Math.max(0.12, performance.now() - t0).toFixed(2))
  return { latencyMs, totalBudget, shifts, banditWeights }
}

export function evaluateTelemetry(campaigns: any[]): TelemetryStatus {
  const totalSpend = campaigns.reduce((s, c) => s + Number(c.metrics?.spend || 0), 0)
  const totalBudget = campaigns.reduce((s, c) => s + Number(c.budget || 50), 0) || 100
  const ratio = totalSpend / totalBudget
  const pacing = ratio > 1.15 ? 'over_pacing' : ratio < 0.7 ? 'under_pacing' : 'on_pace'
  const pacingLabel = pacing === 'over_pacing' ? 'Over Pacing (>115%)' : pacing === 'under_pacing' ? 'Under Pacing (<70%)' : 'On Pace'
  const breaker = ratio > 2.0
  const guardrail = breaker ? 'breaker_tripped' : ratio > 1.15 ? 'clamped' : 'healthy'
  const guardrailLabel = breaker ? 'Breaker Tripped (>2x burn)' : guardrail === 'clamped' ? '±15% Clamp Active' : 'Guardrails Healthy (±15%)'
  return { pacing, pacingLabel, guardrail, guardrailLabel }
}
