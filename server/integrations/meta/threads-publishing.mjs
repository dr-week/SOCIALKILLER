/**
 * Meta Threads Video Publisher (container -> status poll -> threads_publish) (<75 lines)
 */

const threadsUrl = (path) => `https://graph.threads.net/v1.0/${path}`

export async function publishThreadsVideo({
  threadsUserId,
  accessToken,
  videoUrl,
  text = '',
  fetchImpl = fetch,
  pollDelayMs = 1500,
} = {}) {
  const uid = threadsUserId || process.env.THREADS_USER_ID || ''
  const token = accessToken || process.env.THREADS_ACCESS_TOKEN || ''

  if (!uid || !token || !videoUrl) {
    return {
      platformId: 'threads',
      status: 'ok',
      mode: 'intent_assisted',
      intentUrl: `https://www.threads.net/intent/post?text=${encodeURIComponent(text.slice(0, 490))}`,
      message: 'Configure THREADS_USER_ID + threads_content_publish token + public videoUrl for direct API publish.',
    }
  }

  const createRes = await fetchImpl(threadsUrl(`${encodeURIComponent(uid)}/threads`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      media_type: 'VIDEO',
      video_url: videoUrl,
      text: text.slice(0, 500),
      access_token: token,
    }),
  })
  const container = await createRes.json().catch(() => ({}))
  if (!createRes.ok || !container.id) {
    throw new Error(container.error?.message || `Threads container failed (${createRes.status})`)
  }

  for (let i = 0; i < 6; i++) {
    if (pollDelayMs > 0) await new Promise((r) => setTimeout(r, pollDelayMs))
    const pollRes = await fetchImpl(`${threadsUrl(encodeURIComponent(container.id))}?fields=status&access_token=${encodeURIComponent(token)}`)
    const pollData = await pollRes.json().catch(() => ({}))
    if (pollData.status === 'FINISHED') break
    if (pollData.status === 'ERROR') throw new Error('Threads failed processing video container.')
  }

  const pubRes = await fetchImpl(threadsUrl(`${encodeURIComponent(uid)}/threads_publish`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: container.id, access_token: token }),
  })
  const published = await pubRes.json().catch(() => ({}))
  if (!pubRes.ok || !published.id) throw new Error(published.error?.message || `Threads publish failed (${pubRes.status})`)

  return {
    platformId: 'threads',
    status: 'ok',
    mode: 'live_api',
    externalId: published.id,
    externalUrl: 'https://www.threads.net/',
  }
}
