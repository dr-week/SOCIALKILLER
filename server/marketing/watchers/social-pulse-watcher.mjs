/**
 * Last-30-Days Multi-Source Social Pulse Watcher (<115 lines)
 * Distilled from mvanhorn/last30days-skill: queries 30-day recency-filtered public JSON feeds
 * (Hacker News Algolia + Reddit Top/Month) with zero API keys and deterministic offline fallback.
 */
import { saveContentBrief } from '../engine-v2/compliance-repo.mjs'

const THIRTY_DAYS_SEC = 30 * 24 * 3600

export async function fetchLast30DaysPulse({
  query = 'local-first software',
  brandId = 'danger-labs',
  createBriefs = false,
  limit = 6,
  nowMs = Date.now(),
  fetchImpl = fetch,
} = {}) {
  const cleanQuery = String(query || 'local-first software').trim().slice(0, 80) || 'local-first software'
  const sinceEpochSec = Math.floor(nowMs / 1000) - THIRTY_DAYS_SEC
  const boundedLimit = Math.max(1, Math.min(10, Number(limit) || 6))
  const signals = []

  // 1. Hacker News Algolia 30-Day Recency Filter (zero API key)
  try {
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(cleanQuery)}&tags=story&numericFilters=created_at_i>${sinceEpochSec}&hitsPerPage=${boundedLimit}`
    const hnRes = await fetchImpl(hnUrl, { signal: AbortSignal.timeout(2500) })
    if (hnRes.ok) {
      const hnData = await hnRes.json()
      for (const hit of (hnData?.hits || []).slice(0, boundedLimit)) {
        if (!hit?.title) continue
        signals.push({
          source: 'hackernews_30d',
          title: String(hit.title).slice(0, 140),
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          points: Number(hit.points || 0),
          comments: Number(hit.num_comments || 0),
          publishedAt: hit.created_at || new Date(nowMs).toISOString(),
        })
      }
    }
  } catch {
    // Offline or timeout — continue
  }

  // 2. Reddit Public 30-Day Top JSON (zero API key)
  try {
    const rdUrl = `https://www.reddit.com/search.json?q=${encodeURIComponent(cleanQuery)}&sort=top&t=month&limit=${boundedLimit}`
    const rdRes = await fetchImpl(rdUrl, {
      headers: { 'User-Agent': 'SOCIALKILLER-PulseWatcher/1.0' },
      signal: AbortSignal.timeout(2500),
    })
    if (rdRes.ok) {
      const rdData = await rdRes.json()
      for (const child of (rdData?.data?.children || []).slice(0, boundedLimit)) {
        const post = child?.data
        if (!post?.title) continue
        signals.push({
          source: 'reddit_30d',
          title: String(post.title).slice(0, 140),
          url: `https://www.reddit.com${post.permalink || ''}`,
          points: Number(post.ups || 0),
          comments: Number(post.num_comments || 0),
          publishedAt: post.created_utc ? new Date(post.created_utc * 1000).toISOString() : new Date(nowMs).toISOString(),
        })
      }
    }
  } catch {
    // Offline or rate-limited — continue
  }

  const isFallback = signals.length === 0
  if (isFallback) {
    signals.push(
      {
        source: 'offline_30d_digest',
        title: `What teams get wrong about ${cleanQuery} in production`,
        url: 'https://news.ycombinator.com',
        points: 180,
        comments: 64,
        publishedAt: new Date(nowMs).toISOString(),
      },
      {
        source: 'offline_30d_digest',
        title: `Real cost & checklist breakdown for ${cleanQuery} (30-day audience FAQ)`,
        url: 'https://www.reddit.com',
        points: 145,
        comments: 52,
        publishedAt: new Date(nowMs).toISOString(),
      }
    )
  }

  const ranked = signals
    .sort((a, b) => (b.points + b.comments * 2) - (a.points + a.comments * 2))
    .slice(0, boundedLimit)

  const briefs = createBriefs
    ? ranked.slice(0, 2).map((sig) =>
        saveContentBrief({
          brandId,
          triggerKind: 'social_pulse_30d',
          topic: sig.title,
          whyNow: `30-day pulse (${sig.source}: ${sig.points} pts, ${sig.comments} comments)`,
          patternKey: 'objection',
          sourceUrls: sig.url ? [sig.url] : [],
        })
      )
    : []

  return {
    ok: true,
    query: cleanQuery,
    windowDays: 30,
    sinceEpochSec,
    isFallback,
    count: ranked.length,
    signals: ranked,
    briefs,
  }
}
