import type { BotTool } from './mcp-tools'

async function tryApi<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init)
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export const INTERNAL_APP_TOOLS: Record<string, BotTool> = {
  leads_list: {
    name: 'leads_list',
    description: 'Lists recent leads for the active brand (API with Demo Mode fallback).',
    requiresApproval: false,
    schema: { brandId: { type: 'string', required: false } },
    async run(args) {
      const brandId = String(args.brandId || 'default')
      const live = await tryApi<{ leads: unknown[] }>(`/api/leads?brandId=${encodeURIComponent(brandId)}`)
      if (live?.leads) return { source: 'api', count: live.leads.length, leads: live.leads.slice(0, 10) }
      return { source: 'demo', count: 2, leads: [{ contactName: 'Alex Rivera', triggerWord: 'PRICE', status: 'new' }, { contactName: 'Maya Chen', triggerWord: 'DEMO', status: 'contacted' }] }
    },
  },
  leads_create: {
    name: 'leads_create',
    description: 'Creates a new lead in Leads CRM.',
    requiresApproval: false,
    schema: { contactName: { type: 'string', required: true }, triggerWord: { type: 'string', required: false }, brandId: { type: 'string', required: false } },
    async run(args) {
      const payload = { brandId: String(args.brandId || 'default'), contactName: String(args.contactName || 'New Lead'), triggerWord: String(args.triggerWord || '') }
      const live = await tryApi<{ id?: string }>('/api/leads', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
      return { created: true, source: live ? 'api' : 'demo', lead: payload }
    },
  },
  inbox_list_unread: {
    name: 'inbox_list_unread',
    description: 'Lists unread comments/DMs in Community Inbox.',
    requiresApproval: false,
    schema: { brandId: { type: 'string', required: false } },
    async run(args) {
      const brandId = String(args.brandId || 'default')
      const live = await tryApi<{ items: unknown[] }>(`/api/inbox?brandId=${encodeURIComponent(brandId)}`)
      if (live?.items) return { source: 'api', count: live.items.length, items: live.items.slice(0, 5) }
      return { source: 'demo', count: 1, items: [{ from: '@arivera_studio', text: 'PRICE please!', platform: 'instagram' }] }
    },
  },
  inbox_draft_reply: {
    name: 'inbox_draft_reply',
    description: 'Drafts or sends an inbox reply (requires HITL approval).',
    requiresApproval: true,
    schema: { recipient: { type: 'string', required: true }, message: { type: 'string', required: true } },
    async run(args) {
      return { status: 'queued_for_approval', recipient: String(args.recipient), message: String(args.message) }
    },
  },
  ads_get_summary: {
    name: 'ads_get_summary',
    description: 'Returns active ad spend and Paper-Trade guardrail status.',
    requiresApproval: false,
    schema: { brandId: { type: 'string', required: false } },
    async run(args) {
      const brandId = String(args.brandId || 'default')
      const live = await tryApi<Record<string, unknown>>(`/api/ads/summary?brandId=${encodeURIComponent(brandId)}`)
      return live || { source: 'demo', mode: 'paper-trade', maxShiftPct: 15, burnGuard: 'ok' }
    },
  },
  automation_install_preset: {
    name: 'automation_install_preset',
    description: 'Installs a 1-click HITL-safe preset in Automation Studio.',
    requiresApproval: false,
    schema: { presetId: { type: 'string', required: false }, brandId: { type: 'string', required: false } },
    async run(args) {
      const { AUTOMATION_PRESETS, saveLocalPresetRule } = await import('../../automation/automation-presets.ts')
      const preset = AUTOMATION_PRESETS.find(p => p.id === args.presetId) || AUTOMATION_PRESETS[0]
      const rules = saveLocalPresetRule(String(args.brandId || 'default'), preset)
      return { installed: preset.label, totalRules: rules.length }
    },
  },
  social_queue_draft: {
    name: 'social_queue_draft',
    description: 'Queues a social post draft into the local/social queue.',
    requiresApproval: false,
    schema: { text: { type: 'string', required: true }, platform: { type: 'string', required: false } },
    async run(args) {
      const { queueDraft } = await import('../local-queue.ts')
      const item = queueDraft(String(args.text || ''))
      return { queued: true, item }
    },
  },
}
