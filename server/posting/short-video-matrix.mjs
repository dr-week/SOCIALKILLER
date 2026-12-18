/**
 * Unified 6-Platform Short-Video Matrix Dispatcher (<125 lines)
 * Enforces idempotency keys, x3 retry on 429/5xx, publisher-only token isolation, and X spend gate.
 */
import { publishInstagramMedia } from '../integrations/meta/instagram-publishing.mjs'
import { publishFacebookPageReel } from '../integrations/meta/facebook-reels.mjs'
import { publishThreadsVideo } from '../integrations/meta/threads-publishing.mjs'
import { uploadYouTubeShortResumable } from '../social/youtube-shorts.mjs'
import { post as postLinkedIn } from './linkedin/index.mjs'
import { post as postX } from './x/index.mjs'

const publishedIdempotencyKeys = new Map()

export async function withAdapterRetry(fn, { maxRetries = 3, baseDelayMs = 40 } = {}) {
  let lastErr = null
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn(attempt)
    } catch (err) {
      lastErr = err
      const retryable = /\b(429|500|502|503|504|timeout|rate limit)\b/i.test(String(err?.message || ''))
      if (!retryable || attempt === maxRetries) throw err
      await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, attempt)))
    }
  }
  throw lastErr
}

export async function dispatchToSixPlatforms({
  idempotencyKey,
  videoUrl,
  platformCopy = {},
  platforms = ['instagram', 'youtube', 'facebook', 'threads', 'linkedin', 'x'],
  credentialsByPlatform = {},
  fetchImpl = fetch,
} = {}) {
  const results = []

  for (const platformId of platforms) {
    const dedupeKey = idempotencyKey ? `${idempotencyKey}:${platformId}` : null
    if (dedupeKey && publishedIdempotencyKeys.has(dedupeKey)) {
      results.push({ ...publishedIdempotencyKeys.get(dedupeKey), deduplicated: true })
      continue
    }

    const copy = String(platformCopy[platformId] || platformCopy.instagram || '').trim()
    const creds = credentialsByPlatform[platformId] || {}

    const outcome = await withAdapterRetry(async () => {
      if (platformId === 'instagram') {
        return publishInstagramMedia({ body: copy, videoUrl, credentials: creds })
      }
      if (platformId === 'youtube') {
        return uploadYouTubeShortResumable({ title: copy.split('\n')[0], description: copy, accessToken: creds.accessToken, fetchImpl })
      }
      if (platformId === 'facebook') {
        return publishFacebookPageReel({ pageId: creds.pageId, accessToken: creds.accessToken, videoUrl, description: copy, fetchImpl })
      }
      if (platformId === 'threads') {
        return publishThreadsVideo({ threadsUserId: creds.threadsUserId, accessToken: creds.accessToken, videoUrl, text: copy, fetchImpl, pollDelayMs: 0 })
      }
      if (platformId === 'linkedin') {
        return postLinkedIn({ body: `${copy}${videoUrl ? `\n\nVideo: ${videoUrl}` : ''}`, credentials: creds })
      }
      if (platformId === 'x') {
        if (process.env.X_PAID_PUBLISH_ENABLED !== 'true') {
          return {
            platformId: 'x',
            status: 'ok',
            mode: 'pay_per_use_guarded',
            intentUrl: `https://x.com/intent/post?text=${encodeURIComponent(copy.slice(0, 260))}`,
            message: 'X pay-per-use guard active; ready via 1-click Web Intent unless X_PAID_PUBLISH_ENABLED=true.',
          }
        }
        return postX({ body: copy, credentials: creds })
      }
      return { platformId, status: 'skipped', reason: 'Unsupported platform' }
    })

    if (dedupeKey) publishedIdempotencyKeys.set(dedupeKey, outcome)
    results.push(outcome)
  }

  return { idempotencyKey: idempotencyKey || null, count: results.length, results }
}
