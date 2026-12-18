export type BotStatus = 'idle' | 'thinking' | 'working' | 'waiting' | 'done'
export type BotMode = 'Fast' | 'Auto' | 'Deep'
export type BotColorToken = 'amber' | 'coral' | 'violet' | 'cyan' | 'slate'
export type BotIconKey = 'bot' | 'sparkles' | 'zap' | 'compass' | 'terminal'

export const BOT_COLOR_HEX: Record<BotColorToken, string> = {
  amber: '#f59e0b',
  coral: '#ff7b88',
  violet: '#b495ff',
  cyan: '#54d6ee',
  slate: '#94a3b8',
}

export interface BotProfile {
  id: string
  name: string
  role: string
  icon: BotIconKey
  color: BotColorToken
  instructions?: string
  starters: string[]
}

export interface ChatAttachment {
  id: string
  name: string
  size: number
}

export interface AgentTurnTrace {
  tier: 'fast' | 'draft' | 'strategy'
  provider: string
  handoff?: string
  tools: string[]
  memoryUsed?: boolean
}

export interface BotMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  provider?: string
  attachments?: ChatAttachment[]
  trace?: AgentTurnTrace
}

export interface BotChatThread {
  id: string
  botId: string
  title: string
  updatedAt: string
  messages: BotMessage[]
}

export interface BotReportItem {
  id: string
  botId: string
  title: string
  content: string
  createdAt: string
}

export const DEFAULT_BOTS: BotProfile[] = [
  { id: 'task-automator', name: 'Task Automator', role: 'Workflows · Pre-Flight', icon: 'zap', color: 'violet', starters: ['Check Meta 29-day schedule window', 'Run pre-flight guard on next post'] },
  { id: 'content-ops', name: 'Content Ops', role: 'danger.labs Voice · Hooks', icon: 'sparkles', color: 'coral', starters: ['Write Instagram hook + 5 hashtags', 'Draft LinkedIn post with Follow @DANGER.LABS'] },
  { id: 'ad-strategist', name: 'Ad Strategist', role: 'QUBO · Bandits · HITL', icon: 'compass', color: 'amber', starters: ['Run QUBO $100/day budget split', 'Audit 3-2-2 DCT CPA & fatigue'] },
  { id: 'researcher', name: 'Researcher', role: 'Trends · Citations', icon: 'terminal', color: 'cyan', starters: ['Summarize top viral hooks', 'Compare Meta vs LinkedIn limits'] },
]
