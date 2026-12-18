export interface Env {
  GEMINI_API_KEY?: string
  OPENROUTER_API_KEY?: string
  GROQ_API_KEY?: string
}

interface ProviderTarget {
  name: string
  url: string
  model: string
  key?: string
}

export function buildFallbackChain(env: Env): ProviderTarget[] {
  return [
    {
      name: 'gemini-flash-lite',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      model: 'gemini-3.5-flash-lite',
      key: env.GEMINI_API_KEY,
    },
    {
      name: 'openrouter-free',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openrouter/free',
      key: env.OPENROUTER_API_KEY,
    },
    {
      name: 'groq-fast',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'openai/gpt-oss-120b',
      key: env.GROQ_API_KEY,
    },
  ].filter(p => Boolean(p.key))
}

export async function routeWithFailover(
  env: Env,
  body: Record<string, unknown>,
  tier: 'fast' | 'draft' | 'strategy' = 'draft',
): Promise<Response> {
  const chain = buildFallbackChain(env)
  const ordered = tier === 'strategy' ? [...chain].reverse() : chain
  for (const target of ordered) {
    const res = await fetch(target.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${target.key}`,
      },
      body: JSON.stringify({ ...body, model: target.model, stream: true }),
    })

    const remaining = Number(res.headers.get('x-ratelimit-remaining') ?? '1')
    if (res.status === 429 || remaining <= 0 || !res.ok) continue
    const headers = new Headers(res.headers)
    headers.set('X-Model-Tier', tier)
    headers.set('X-Provider-Used', target.name)
    return new Response(res.body, { status: res.status, headers })
  }
  return new Response(JSON.stringify({ error: 'All free-tier providers exhausted' }), { status: 429 })
}
