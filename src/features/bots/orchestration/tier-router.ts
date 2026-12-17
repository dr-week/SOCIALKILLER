import type { ModelTier } from './agent-cards'

export interface TierRoute {
  tier: ModelTier
  providers: string[]
  reason: string
}

const CHAINS: Record<ModelTier, string[]> = {
  fast: ['gemini-flash-lite', 'groq-fast', 'openrouter-free'],
  draft: ['gemini-flash-lite', 'openrouter-free', 'groq-fast'],
  strategy: ['openrouter-free', 'gemini-flash-lite', 'groq-fast'],
}

export function classifyTurnTier(text: string, mode: string, defaultTier: ModelTier): TierRoute {
  const lower = text.toLowerCase()
  if (mode === 'Deep' || /\b(strategy|budget|qubo|plan|architecture|audit)\b/.test(lower)) {
    return { tier: 'strategy', providers: CHAINS.strategy, reason: 'Deep/strategy intent' }
  }
  if (mode === 'Fast' || text.length < 48) {
    return { tier: 'fast', providers: CHAINS.fast, reason: 'Short/fast intent' }
  }
  return { tier: defaultTier, providers: CHAINS[defaultTier], reason: `Default card tier (${defaultTier})` }
}

export function pickNextProvider(tier: ModelTier, failedProvider?: string): string | null {
  const chain = CHAINS[tier]
  if (!failedProvider) return chain[0] || null
  const idx = chain.indexOf(failedProvider)
  return idx >= 0 && idx + 1 < chain.length ? chain[idx + 1] : null
}
