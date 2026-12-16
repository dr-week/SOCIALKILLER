export interface StreamEvent {
  type: 'token' | 'tool_call' | 'provider_switch' | 'done' | 'error'
  data: Record<string, unknown>
}

export interface StreamRequest {
  endpoint: string
  messages: Array<{ role: string; content: string }>
  botId: string
  byokKey?: string
  signal?: AbortSignal
}

export async function* streamChatEvents(req: StreamRequest): AsyncGenerator<StreamEvent> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (req.byokKey) headers['X-BYOK-Key'] = req.byokKey

  const res = await fetch(req.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ botId: req.botId, messages: req.messages, stream: true }),
    signal: req.signal,
  })

  if (!res.ok || !res.body) {
    yield { type: 'error', data: { message: `Stream failed (${res.status})` } }
    return
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const raw = line.slice(6).trim()
      if (raw === '[DONE]') {
        yield { type: 'done', data: {} }
        return
      }
      try {
        yield JSON.parse(raw) as StreamEvent
      } catch {
        // Ignore partial keepalive frames
      }
    }
  }
}
