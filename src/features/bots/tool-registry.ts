export interface BotTool {
  name: string
  description: string
  requiresApproval: boolean
  run: (args: Record<string, unknown>) => Promise<Record<string, unknown>>
}

const TOOLS: Record<string, BotTool> = {
  lookup_hashtag_clusters: {
    name: 'lookup_hashtag_clusters',
    description: 'Returns danger.labs 3–5 niche hashtags for a topic.',
    requiresApproval: false,
    async run(args) {
      const topic = String(args.topic || 'general')
      return { topic, hashtags: ['#dangerlabs', '#indiecreator', '#buildinpublic', '#creativeops'] }
    },
  },
  check_posting_slots: {
    name: 'check_posting_slots',
    description: 'Checks next available posting slot within the 29-day Meta window.',
    requiresApproval: false,
    async run() {
      return { nextSlot: 'Tomorrow 18:30 IST', windowDaysRemaining: 29 }
    },
  },
  publish_post: {
    name: 'publish_post',
    description: 'Publishes or schedules a post to connected social channels.',
    requiresApproval: true,
    async run(args) {
      return { queued: true, platform: args.platform || 'instagram', status: 'scheduled' }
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
