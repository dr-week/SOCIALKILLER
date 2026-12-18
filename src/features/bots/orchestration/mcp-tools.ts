import { INTERNAL_APP_TOOLS } from './internal-app-tools'

export interface ToolParamSchema {
  type: 'string' | 'number' | 'boolean'
  required?: boolean
  min?: number
  max?: number
}

export interface BotTool {
  name: string
  description: string
  requiresApproval: boolean
  schema: Record<string, ToolParamSchema>
  run: (args: Record<string, unknown>) => Promise<Record<string, unknown>>
}

const TOOLS: Record<string, BotTool> = {
  ...INTERNAL_APP_TOOLS,
  lookup_hashtag_clusters: {
    name: 'lookup_hashtag_clusters',
    description: 'Returns danger.labs 3–5 niche hashtags for a topic.',
    requiresApproval: false,
    schema: { topic: { type: 'string', required: false } },
    async run(args) {
      const topic = String(args.topic || 'general')
      return { topic, hashtags: ['#dangerlabs', '#indiecreator', '#buildinpublic', '#creativeops'] }
    },
  },
  check_posting_slots: {
    name: 'check_posting_slots',
    description: 'Checks next available posting slot within the 29-day Meta window.',
    requiresApproval: false,
    schema: {},
    async run() {
      return { nextSlot: 'Tomorrow 18:30 IST', windowDaysRemaining: 29 }
    },
  },
  publish_post: {
    name: 'publish_post',
    description: 'Publishes or schedules a post to connected social channels.',
    requiresApproval: true,
    schema: { platform: { type: 'string', required: true } },
    async run(args) {
      return { queued: true, platform: String(args.platform || 'instagram'), status: 'scheduled' }
    },
  },
  propose_budget_shift: {
    name: 'propose_budget_shift',
    description: 'Proposes an ad budget shift (capped at ±15% Paper-Trade HITL).',
    requiresApproval: true,
    schema: { shiftPct: { type: 'number', required: true, min: -15, max: 15 } },
    async run(args) {
      return { proposedShiftPct: Number(args.shiftPct), mode: 'paper-trade', status: 'queued_for_approval' }
    },
  },
  match_keyword_trigger: {
    name: 'match_keyword_trigger',
    description: 'Matches an incoming message against configured keyword triggers (PRICE, INFO, LINK, HIRE, DEMO).',
    requiresApproval: false,
    schema: { text: { type: 'string', required: true }, brandId: { type: 'string', required: false } },
    async run(args) {
      const { loadLocalTriggers, matchKeywordTrigger } = await import('../../leads/triggers-store.ts')
      const list = loadLocalTriggers(String(args.brandId || 'default'))
      const hit = matchKeywordTrigger(String(args.text || ''), list)
      return hit ? { matched: true, keyword: hit.keyword, action: hit.action, replyTemplate: hit.replyTemplate } : { matched: false }
    },
  },
}

export function getBotTool(name: string): BotTool | undefined {
  return TOOLS[name]
}

export function listBotTools(): Array<Pick<BotTool, 'name' | 'description' | 'requiresApproval'>> {
  return Object.values(TOOLS).map(({ name, description, requiresApproval }) => ({
    name,
    description,
    requiresApproval,
  }))
}
