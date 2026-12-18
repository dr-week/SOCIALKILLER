export type QueuePostStatus = 'draft' | 'scheduled' | 'posted' | 'failed'

export interface QueuedSocialPost {
  id: string
  brandId: string
  platform: string
  text: string
  status: QueuePostStatus
  scheduledAt?: string
  createdAt: string
}

const LS_KEY = 'socialkiller_social_queue_v1'
const MIN_AHEAD_MS = 20 * 60 * 1000
const MAX_AHEAD_MS = 29 * 24 * 60 * 60 * 1000

export function isWithinMetaWindow(isoDate: string, nowMs = Date.now()): boolean {
  const ts = Date.parse(isoDate)
  if (!Number.isFinite(ts)) return false
  const diff = ts - nowMs
  return diff >= MIN_AHEAD_MS && diff <= MAX_AHEAD_MS
}

export function loadSocialQueue(brandId: string): QueuedSocialPost[] {
  try {
    const raw = localStorage.getItem(`${LS_KEY}_${brandId}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return []
}

export function saveSocialQueue(brandId: string, items: QueuedSocialPost[]): void {
  try { localStorage.setItem(`${LS_KEY}_${brandId}`, JSON.stringify(items)) } catch {}
}

export function addSocialQueuePost(
  brandId: string,
  input: { platform: string; text: string; status?: QueuePostStatus; scheduledAt?: string },
): QueuedSocialPost[] {
  const next: QueuedSocialPost = {
    id: `sq_${Date.now()}`,
    brandId,
    platform: input.platform || 'instagram',
    text: input.text.trim(),
    status: input.status || 'draft',
    scheduledAt: input.scheduledAt,
    createdAt: new Date().toISOString(),
  }
  const list = [next, ...loadSocialQueue(brandId)]
  saveSocialQueue(brandId, list)
  return list
}

export function setSocialQueueStatus(brandId: string, id: string, status: QueuePostStatus): QueuedSocialPost[] {
  const list = loadSocialQueue(brandId).map(item => (item.id === id ? { ...item, status } : item))
  saveSocialQueue(brandId, list)
  return list
}
