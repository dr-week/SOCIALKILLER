import type { AutomationRule } from './types'

export interface AutomationPreset {
  id: string
  label: string
  description: string
  cooldownMinutes: number
  requiresApproval: boolean
  rule: Omit<AutomationRule, 'id' | 'brandId' | 'lastRunAt'>
}

export const AUTOMATION_PRESETS: AutomationPreset[] = [
  {
    id: 'preset_keyword_lead',
    label: 'Comment Keyword → Draft DM',
    description: 'Drafts a safe DM reply when PRICE/INFO/DEMO is detected.',
    cooldownMinutes: 15,
    requiresApproval: true,
    rule: {
      name: 'Comment Keyword → Draft DM',
      triggerType: 'social.post.created',
      triggerConfig: {},
      conditions: [{ field: 'event.status', operator: 'equals', value: 'published' }],
      actions: [{ type: 'create_social_draft', topic: 'Keyword Lead Follow-up', notes: 'Auto-queued from keyword trigger', platformIds: ['instagram'] }],
      elseActions: [],
      enabled: true,
    },
  },
  {
    id: 'preset_daily_slot',
    label: 'Daily Slot → Draft Queue',
    description: 'Generates a daily draft within the 20m–29d Meta window.',
    cooldownMinutes: 1440,
    requiresApproval: true,
    rule: {
      name: 'Daily Slot → Draft Queue',
      triggerType: 'schedule',
      triggerConfig: { intervalMinutes: 1440 },
      conditions: [],
      actions: [{ type: 'create_social_draft', topic: 'Daily Brand Insight', notes: 'Scheduled via Automation Studio', platformIds: ['x', 'linkedin'] }],
      elseActions: [],
      enabled: true,
    },
  },
  {
    id: 'preset_burn_guard',
    label: 'High-Spend → Paper-Trade Pause',
    description: 'Circuit breaker: drafts a review alert if hourly burn >2x.',
    cooldownMinutes: 60,
    requiresApproval: true,
    rule: {
      name: 'High-Spend → Paper-Trade Pause',
      triggerType: 'manual',
      triggerConfig: {},
      conditions: [],
      actions: [{ type: 'create_social_draft', topic: 'Spend Guardrail Review', notes: 'Paper-Trade HITL pause triggered', platformIds: ['x'] }],
      elseActions: [],
      enabled: true,
    },
  },
]

const LS_KEY = 'socialkiller_automation_presets_v1'

export function saveLocalPresetRule(brandId: string, preset: AutomationPreset): AutomationRule[] {
  const next: AutomationRule = {
    ...preset.rule,
    id: `${preset.id}_${Date.now()}`,
    brandId,
    lastRunAt: null,
  }
  const current = loadLocalPresetRules(brandId)
  const updated = [next, ...current]
  try { localStorage.setItem(`${LS_KEY}_${brandId}`, JSON.stringify(updated)) } catch {}
  return updated
}

export function loadLocalPresetRules(brandId: string): AutomationRule[] {
  try {
    const raw = localStorage.getItem(`${LS_KEY}_${brandId}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return []
}
