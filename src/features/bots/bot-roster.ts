export type BotStatus = 'idle' | 'thinking' | 'working' | 'waiting' | 'blocked' | 'done'
export type BotMode = 'Fast' | 'Auto' | 'Deep'

export interface BotProfile {
  id: string
  name: string
  role: string
  accent: string
  starters: string[]
  followUps: string[]
}

export const BOT_ROSTER: BotProfile[] = [
  {
    id: 'task-automator',
    name: 'Task Automator',
    role: 'Workflows · Pre-Flight · Scheduling',
    accent: '#6366f1',
    starters: [
      'Check Meta 29-day window & schedule queue',
      'Run pre-flight guard on my next Instagram post',
      'Draft a LinkedIn automation routine',
    ],
    followUps: ['Open Artifact', 'Run Pre-Flight Check', 'Queue for Approval'],
  },
  {
    id: 'content-ops',
    name: 'Content Ops',
    role: 'danger.labs Voice · Hooks · 3–5 Hashtags',
    accent: '#ed8fff',
    starters: [
      'Write a danger.labs Instagram hook + 5 hashtags',
      'Draft a LinkedIn post ending with Follow @DANGER.LABS',
      'Rewrite caption to remove meta/process lines',
    ],
    followUps: ['Validate 5 Hashtags', 'Copy Caption', 'Save to Artifact'],
  },
  {
    id: 'ad-strategist',
    name: 'Ad Strategist',
    role: 'QUBO Budget · Bandits · Paper-Trade HITL',
    accent: '#59ddb6',
    starters: [
      'Run QUBO cross-channel budget split ($100/day)',
      'Audit 3-2-2 DCT campaign CPA & fatigue',
      'Check intraday pacing & spend guardrails',
    ],
    followUps: ['Simulate QUBO Split', 'Check Guardrails', 'Export Blueprint'],
  },
  {
    id: 'researcher',
    name: 'Researcher',
    role: 'Trends · Competitor Audit · Citations',
    accent: '#54d6ee',
    starters: [
      'Summarize top viral hooks from agent-knowledge/',
      'Compare Meta Business Suite vs LinkedIn limits',
      'Build a 7-day content sprint table',
    ],
    followUps: ['Expand Table', 'Copy Summary', 'Pin to Artifact'],
  },
]
