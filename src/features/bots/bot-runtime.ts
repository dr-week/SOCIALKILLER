import { streamBrowserLlm, hasWebGpuSupport } from './browser-llm.adapter'

export type BotRuntime = 'cloud' | 'local'
export const RUNTIME_KEY = 'sk_bots_runtime_v1'

export function readRuntime(): BotRuntime {
  try {
    const v = localStorage.getItem(RUNTIME_KEY)
    if (v === 'local' && hasWebGpuSupport()) return 'local'
  } catch { /* storage unavailable */ }
  return 'cloud'
}

export interface ReplyRequest {
  runtime: BotRuntime
  botId: string
  mode: string
  system: string
  text: string
  history?: Array<{ role: string; content: string }>
  signal: AbortSignal
  onToken: (token: string) => void
}

/** Resolves with provider label; throws on failure so callers can fall back to Demo Mode. */
export async function runReply(req: ReplyRequest): Promise<{ text: string; provider: string }> {
  if (req.runtime === 'local') {
    const messages = [
      { role: 'system', content: req.system || 'You are a concise social-media marketing assistant.' },
      ...(req.history || []),
      { role: 'user', content: req.text },
    ]
    let out = ''
    for await (const ev of streamBrowserLlm(messages, undefined, req.signal)) {
      if (ev.type === 'token') { out += String(ev.data.token ?? ''); req.onToken(out) }
      else if (ev.type === 'error') throw new Error(String(ev.data.message ?? 'local-llm-error'))
    }
    return { text: out || 'Done.', provider: 'webllm-local' }
  }
  const sys = req.system ? ` (${req.system})` : ''
  const res = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: req.signal,
    body: JSON.stringify({ message: `[${req.botId}|${req.mode}${sys}] ${req.text}`, persona: req.botId }),
  })
  if (!res.ok) throw new Error('offline')
  const data = await res.json()
  return { text: data.reply || data.text || 'Done.', provider: data.provider || 'ai-router' }
}
