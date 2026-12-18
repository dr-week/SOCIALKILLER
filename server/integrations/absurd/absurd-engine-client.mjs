/**
 * Sidecar Bridge to dr-week/absurd-lowpoly-content-engine (/v1 & /research/ground)
 * Gracefully degrades to local Node execution when ABSURD_ENGINE_URL is offline.
 */

const DEFAULT_BASE_URL = process.env.ABSURD_ENGINE_URL || 'http://127.0.0.1:8000'

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const apiKey = (process.env.ABSURD_PUBLIC_API_KEY || '').trim()
  if (apiKey) headers['X-API-Key'] = apiKey
  return headers
}

export async function pingAbsurdEngine({ baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch, timeoutMs = 1200 } = {}) {
  try {
    const res = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/v1/health`, {
      headers: buildHeaders(),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) return { online: false, status: res.status }
    const data = await res.json()
    return { online: true, baseUrl, capabilities: data.capabilities || [], version: data.version || 'v1' }
  } catch (err) {
    return { online: false, error: err?.message || 'Sidecar unreachable' }
  }
}

export async function requestAbsurdScript({
  prompt,
  durationSeconds = 18,
  hookType = 'auto',
  tone = 'direct',
  baseUrl = DEFAULT_BASE_URL,
  fetchImpl = fetch,
  timeoutMs = 2500,
} = {}) {
  try {
    const res = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/v1/scripts/generate`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        prompt: String(prompt || '').trim(),
        duration_seconds: durationSeconds,
        hook_type: hookType,
        tone,
        format: 'both',
      }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) return null
    const data = await res.json()
    return data?.ok ? { provider: 'absurd-engine-v1', ...data } : null
  } catch {
    return null
  }
}

export async function requestAbsurdResearchGrounding({
  topic,
  baseUrl = DEFAULT_BASE_URL,
  fetchImpl = fetch,
  timeoutMs = 2000,
} = {}) {
  try {
    const res = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/research/ground`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ topic: String(topic || '').trim() }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}
