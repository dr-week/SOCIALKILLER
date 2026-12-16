import { streamBrowserLlm, hasWebGpuSupport } from './browser-llm.adapter'

export type BotRuntime = 'cloud' | 'local'
export const RUNTIME_KEY = 'sk_bots_runtime_v1'
export const BYOK_KEY = 'sk_bots_byok_v1'

export function readRuntime(): BotRuntime {
  try {
    const v = localStorage.getItem(RUNTIME_KEY)
    if (v === 'local' && hasWebGpuSupport()) return 'local'
  } catch { /* storage unavailable */ }
  return 'cloud'
}

export function readByokKey(): string {
  try { return (localStorage.getItem(BYOK_KEY) || '').trim() } catch { return '' }
}

export function saveByokKey(key: string): void {
  try {
    const clean = key.trim()
    if (clean) localStorage.setItem(BYOK_KEY, clean)
    else localStorage.removeItem(BYOK_KEY)
  } catch { /* ignore */ }
}

export interface ReplyRequest {
  runtime: BotRuntime
  userId?: string
  brandId?: string
  brandName?: string
  botId: string
  mode: string
  system: string
  text: string
  history?: Array<{ role: string; content: string }>
  approvedTool?: string
  signal: AbortSignal
  onToken: (token: string) => void
}

export interface ReplyResult {
  text: string
  provider: string
  status?: 'ok' | 'waiting_approval' | 'error'
  pendingApproval?: { toolName: string; args: Record<string, unknown> }
}

async function tryDirectByokGemini(byok: string, req: ReplyRequest): Promise<ReplyResult | null> {
  if (!byok.startsWith('AIza')) return null
  const prompt = [req.system, ...(req.history || []).map((m) => `${m.role}: ${m.content}`), `user: ${req.text}`]
    .filter(Boolean)
    .join('\n')
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(byok)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: req.signal,
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  )
  if (!res.ok) return null
  const data = await res.json()
  const text = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim()
  return text ? { text, provider: 'gemini-byok', status: 'ok' } : null
}

/** Resolves with provider label; throws on network/offline failure so callers fall back cleanly. */
export async function runReply(req: ReplyRequest): Promise<ReplyResult> {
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
    return { text: out || 'Done.', provider: 'webllm-local', status: 'ok' }
  }

  const byok = readByokKey()
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (byok) headers['X-BYOK-Key'] = byok
    const res = await fetch('/api/bots/chat', {
      method: 'POST',
      headers,
      signal: req.signal,
      body: JSON.stringify({
        userId: req.userId || 'local-guest',
        brandId: req.brandId || 'default',
        brandName: req.brandName || 'Brand',
        botId: req.botId,
        mode: req.mode,
        system: req.system,
        history: req.history || [],
        text: req.text,
        approvedTool: req.approvedTool || '',
      }),
    })
    if (!res.ok) throw new Error('offline')
    const data = await res.json()
    return {
      text: data.reply || data.text || 'Done.',
      provider: data.provider || 'bot-orchestrator',
      status: data.status || 'ok',
      pendingApproval: data.pendingApproval,
    }
  } catch (err) {
    if (req.signal.aborted) throw err
    if (byok) {
      const direct = await tryDirectByokGemini(byok, req).catch(() => null)
      if (direct) return direct
    }
    throw err
  }
}
