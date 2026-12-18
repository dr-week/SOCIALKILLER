import { loadLocalTriggers, matchKeywordTrigger } from '../leads/triggers-store.ts'

export type InboxIntent = 'PRICE' | 'DEMO' | 'HIRE' | 'SUPPORT' | 'GENERAL'

export function classifyInboxIntent(text: string, brandId = 'default'): InboxIntent {
  const triggers = loadLocalTriggers(brandId)
  const hit = matchKeywordTrigger(text, triggers)
  if (hit) {
    const kw = hit.keyword.toUpperCase()
    if (kw === 'PRICE' || kw === 'DEMO' || kw === 'HIRE') return kw
  }
  const lower = String(text || '').toLowerCase()
  if (/help|issue|bug|broken|error|support/.test(lower)) return 'SUPPORT'
  if (/price|cost|rate|quote|package/.test(lower)) return 'PRICE'
  if (/demo|trial|preview|see it/.test(lower)) return 'DEMO'
  if (/hire|retainer|agency|book/.test(lower)) return 'HIRE'
  return 'GENERAL'
}
