export type TriggerAction = 'dm_reply' | 'create_lead' | 'send_link'

export interface KeywordTrigger {
  id: string
  brandId: string
  keyword: string
  action: TriggerAction
  replyTemplate: string
  enabled: boolean
}

const STORAGE_KEY = 'socialkiller_keyword_triggers_v1'

export function defaultTriggers(brandId: string): KeywordTrigger[] {
  return [
    { id: 'trg_price', brandId, keyword: 'PRICE', action: 'dm_reply', replyTemplate: 'Sent pricing & packages link to your DM.', enabled: true },
    { id: 'trg_info', brandId, keyword: 'INFO', action: 'dm_reply', replyTemplate: 'Here is our studio overview and next steps.', enabled: true },
    { id: 'trg_link', brandId, keyword: 'LINK', action: 'send_link', replyTemplate: 'https://dr-week.github.io/SOCIALKILLER/', enabled: true },
    { id: 'trg_hire', brandId, keyword: 'HIRE', action: 'create_lead', replyTemplate: 'Thanks! Added to our studio intake queue.', enabled: true },
    { id: 'trg_demo', brandId, keyword: 'DEMO', action: 'dm_reply', replyTemplate: 'Try the live interactive demo at ?app=home.', enabled: true },
  ]
}

export function matchKeywordTrigger(text: string, triggers: KeywordTrigger[]): KeywordTrigger | null {
  const upper = String(text || '').toUpperCase()
  for (const t of triggers) {
    if (!t.enabled || !t.keyword.trim()) continue
    const kw = t.keyword.trim().toUpperCase()
    if (new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(upper)) return t
  }
  return null
}

export function loadLocalTriggers(brandId: string): KeywordTrigger[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${brandId}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {}
  return defaultTriggers(brandId)
}

export function saveLocalTriggers(brandId: string, list: KeywordTrigger[]): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}_${brandId}`, JSON.stringify(list))
  } catch {}
}

export async function fetchTriggers(brandId: string): Promise<KeywordTrigger[]> {
  try {
    const res = await fetch(`/api/triggers?brandId=${encodeURIComponent(brandId)}`)
    if (!res.ok) throw new Error('offline')
    const data = await res.json()
    if (Array.isArray(data.triggers)) {
      saveLocalTriggers(brandId, data.triggers)
      return data.triggers
    }
  } catch {}
  return loadLocalTriggers(brandId)
}

export async function upsertTriggerApi(brandId: string, item: Omit<KeywordTrigger, 'id' | 'brandId'> & { id?: string }): Promise<KeywordTrigger[]> {
  const current = loadLocalTriggers(brandId)
  const id = item.id || `trg_${Date.now()}`
  const nextItem: KeywordTrigger = { ...item, id, brandId, keyword: item.keyword.trim().toUpperCase() }
  const idx = current.findIndex(t => t.id === id)
  const next = idx >= 0 ? current.map(t => (t.id === id ? nextItem : t)) : [nextItem, ...current]
  saveLocalTriggers(brandId, next)
  try {
    await fetch('/api/triggers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextItem),
    })
  } catch {}
  return next
}

export async function deleteTriggerApi(brandId: string, id: string): Promise<KeywordTrigger[]> {
  const next = loadLocalTriggers(brandId).filter(t => t.id !== id)
  saveLocalTriggers(brandId, next)
  try {
    await fetch(`/api/triggers/${encodeURIComponent(id)}?brandId=${encodeURIComponent(brandId)}`, { method: 'DELETE' })
  } catch {}
  return next
}
