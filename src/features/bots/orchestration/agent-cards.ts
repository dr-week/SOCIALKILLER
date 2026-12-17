export type ModelTier = 'fast' | 'draft' | 'strategy'

export interface AgentCard {
  id: string
  name: string
  role: string
  defaultTier: ModelTier
  allowedTools: string[]
  canDelegateTo: string[]
}

const CARDS: Record<string, AgentCard> = {
  'task-automator': {
    id: 'task-automator',
    name: 'Task Automator',
    role: 'Workflows · Pre-Flight',
    defaultTier: 'fast',
    allowedTools: ['check_posting_slots', 'publish_post'],
    canDelegateTo: ['content-ops', 'researcher'],
  },
  'content-ops': {
    id: 'content-ops',
    name: 'Content Ops',
    role: 'danger.labs Voice · Hooks',
    defaultTier: 'draft',
    allowedTools: ['lookup_hashtag_clusters', 'check_posting_slots', 'publish_post'],
    canDelegateTo: ['researcher'],
  },
  'ad-strategist': {
    id: 'ad-strategist',
    name: 'Ad Strategist',
    role: 'QUBO · Bandits · HITL',
    defaultTier: 'strategy',
    allowedTools: ['propose_budget_shift', 'check_posting_slots'],
    canDelegateTo: ['researcher'],
  },
  researcher: {
    id: 'researcher',
    name: 'Researcher',
    role: 'Trends · Citations',
    defaultTier: 'fast',
    allowedTools: ['lookup_hashtag_clusters'],
    canDelegateTo: [],
  },
}

const DEFAULT_CUSTOM_CARD: Omit<AgentCard, 'id' | 'name' | 'role'> = {
  defaultTier: 'draft',
  allowedTools: ['lookup_hashtag_clusters', 'check_posting_slots'],
  canDelegateTo: ['researcher'],
}

export function getAgentCard(botId: string, name = 'Custom Bot', role = 'Assistant'): AgentCard {
  return CARDS[botId] || { id: botId, name, role, ...DEFAULT_CUSTOM_CARD }
}

export interface HandoffDecision {
  targetBotId: string
  targetName: string
  reason: string
}

export function resolveSpecialistHandoff(primaryBotId: string, text: string): HandoffDecision | null {
  const card = getAgentCard(primaryBotId)
  if (!card.canDelegateTo.length) return null
  const lower = text.toLowerCase()
  if (card.canDelegateTo.includes('content-ops') && /\b(hook|caption|copy|linkedin|instagram|hashtag)\b/.test(lower)) {
    return { targetBotId: 'content-ops', targetName: 'Content Ops', reason: 'Copy & voice specialization' }
  }
  if (card.canDelegateTo.includes('researcher') && /\b(research|trend|compare|citation|audit|policy)\b/.test(lower)) {
    return { targetBotId: 'researcher', targetName: 'Researcher', reason: 'Research & compliance lookup' }
  }
  return null
}
