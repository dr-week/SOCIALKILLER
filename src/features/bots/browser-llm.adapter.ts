import { ref } from 'vue'
import type { StreamEvent } from './sse-stream.client'

export const DEFAULT_BROWSER_MODEL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC'

export const browserLlmProgress = ref<{ active: boolean; percent: number; text: string }>({
  active: false,
  percent: 0,
  text: '',
})

let worker: Worker | null = null

export function hasWebGpuSupport(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator
}

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./browser-llm.worker.ts', import.meta.url), { type: 'module' })
  }
  return worker
}

export async function* streamBrowserLlm(
  messages: Array<{ role: string; content: string }>,
  model = DEFAULT_BROWSER_MODEL,
  signal?: AbortSignal,
): AsyncGenerator<StreamEvent> {
  if (!hasWebGpuSupport()) {
    yield { type: 'error', data: { message: 'WebGPU unavailable — switch to Cloud / BYOK.' } }
    return
  }

  const w = getWorker()
  const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const queue: StreamEvent[] = []
  let wake: (() => void) | null = null
  let finished = false

  const push = (ev: StreamEvent) => {
    queue.push(ev)
    wake?.()
    wake = null
  }

  const onMessage = (e: MessageEvent) => {
    const d = e.data || {}
    if (d.requestId !== requestId) return
    if (d.type === 'init_progress') {
      browserLlmProgress.value = { active: d.progress < 100, percent: d.progress, text: d.text }
      return
    }
    if (d.type === 'token') push({ type: 'token', data: { token: d.token } })
    else if (d.type === 'done') { finished = true; push({ type: 'done', data: {} }) }
    else if (d.type === 'error') { finished = true; push({ type: 'error', data: { message: d.message } }) }
  }

  const onAbort = () => {
    w.postMessage({ type: 'abort', requestId })
    finished = true
    push({ type: 'done', data: {} })
  }

  w.addEventListener('message', onMessage)
  signal?.addEventListener('abort', onAbort, { once: true })
  w.postMessage({ type: 'chat', requestId, model, messages })

  try {
    while (!finished || queue.length > 0) {
      if (queue.length === 0) {
        await new Promise<void>((r) => { wake = r })
      }
      while (queue.length > 0) {
        const next = queue.shift()!
        yield next
        if (next.type === 'done' || next.type === 'error') return
      }
    }
  } finally {
    w.removeEventListener('message', onMessage)
    signal?.removeEventListener('abort', onAbort)
    browserLlmProgress.value.active = false
  }
}
