import { CreateMLCEngine, type MLCEngineInterface } from '@mlc-ai/web-llm'

let engine: MLCEngineInterface | null = null
let activeModel = ''
let aborted = false

self.onmessage = async (event: MessageEvent) => {
  const { type, model, messages, requestId } = event.data || {}

  if (type === 'abort') {
    aborted = true
    return
  }

  if (type !== 'chat') return
  aborted = false

  try {
    if (!engine || activeModel !== model) {
      activeModel = model
      engine = await CreateMLCEngine(model, {
        initProgressCallback: (report) => {
          self.postMessage({
            type: 'init_progress',
            requestId,
            progress: Math.round((report.progress ?? 0) * 100),
            text: report.text || 'Loading model...',
          })
        },
      })
    }

    const chunks = await engine.chat.completions.create({
      messages,
      stream: true,
      temperature: 0.7,
    })

    for await (const chunk of chunks) {
      if (aborted) break
      const delta = chunk.choices?.[0]?.delta?.content
      if (delta) {
        self.postMessage({ type: 'token', requestId, token: delta })
      }
    }
    self.postMessage({ type: 'done', requestId })
  } catch (err) {
    self.postMessage({
      type: 'error',
      requestId,
      message: err instanceof Error ? err.message : 'WebLLM inference failed',
    })
  }
}
