/** Browser-only draft queue for static GitHub Pages. Nothing is ever published from here. */
const KEY = 'sk_local_draft_queue_v1'

export interface QueuedDraft { id: string; text: string; status: 'pending_approval'; createdAt: string }

function store(): Storage | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}

export function readQueue(): QueuedDraft[] {
  try { return JSON.parse(store()?.getItem(KEY) || '[]') } catch { return [] }
}

export function queueDraft(text: string): QueuedDraft {
  const item: QueuedDraft = { id: `d_${Date.now()}`, text: text.slice(0, 2000), status: 'pending_approval', createdAt: new Date().toISOString() }
  store()?.setItem(KEY, JSON.stringify([item, ...readQueue()].slice(0, 50)))
  return item
}

export function exportQueueJson(): string {
  return JSON.stringify(readQueue(), null, 2)
}

export function removeDraft(id: string): QueuedDraft[] {
  const next = readQueue().filter((d) => d.id !== id)
  store()?.setItem(KEY, JSON.stringify(next))
  return next
}

export function clearQueue(): void {
  store()?.removeItem(KEY)
}
