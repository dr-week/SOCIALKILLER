export const DEMO_CAMPAIGNS = [
  {
    id: 'demo-tofu-1',
    name: 'TOFU Broad — 3-2-2 DCT',
    platform: 'meta',
    status: 'active',
    budget: 70,
    metrics: { spend: 68.4, revenue: 259.92, conversions: 9, clicks: 312, impressions: 14200 },
  },
  {
    id: 'demo-mofu-2',
    name: 'MOFU Retargeting (7d/30d)',
    platform: 'meta',
    status: 'active',
    budget: 50,
    metrics: { spend: 46.2, revenue: 212.52, conversions: 8, clicks: 198, impressions: 6400 },
  },
  {
    id: 'demo-lab-3',
    name: 'Creative Sandbox Lab',
    platform: 'google',
    status: 'active',
    budget: 30,
    metrics: { spend: 28.5, revenue: 62.7, conversions: 2, clicks: 94, impressions: 4100 },
  },
]

export const DEMO_APPROVALS = [
  {
    id: 'demo-audit-1',
    action: 'SHIFT_BUDGET +12.5% → TOFU Broad — 3-2-2 DCT',
    reason: 'QUBO solver detected 3.80x ROAS vs 2.20x sandbox; clamped within ±15% guardrail.',
  },
]

export const DEMO_AUDIT_REPORT = [
  '[DEMO / OFFLINE MODE] AI Copilot Audit Summary:',
  '• Blended ROAS: 3.74x across 3 active campaigns ($143.10 spend → $535.14 revenue)',
  '• QUBO Budget Solver: Shift +$8.75/day from Creative Sandbox Lab to TOFU Broad (3.80x ROAS)',
  '• Intraday Pacing: On Pace (95.4% of daily cap) · Circuit Breaker: Healthy (<2x hourly burn)',
].join('\n')
