/**
 * Per-Brand RSS & Regulatory Notice Watcher (<120 lines)
 * Parses RSS XML feeds, scores relevance against brand keywords, and creates human-gated briefs (>= 0.7).
 */
import { getBrandComplianceRules, saveContentBrief } from '../engine-v2/compliance-repo.mjs'

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  if (!m) return ''
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '').trim()
}

export function parseRssXml(xmlText = '', maxItems = 8) {
  const items = []
  const matches = String(xmlText).match(/<item[\s\S]*?<\/item>/gi) || []
  for (const block of matches.slice(0, maxItems)) {
    const title = extractTag(block, 'title')
    const link = extractTag(block, 'link')
    const pubDate = extractTag(block, 'pubDate')
    if (title) items.push({ title, link, pubDate })
  }
  return items
}

export function scoreHeadlineRelevance(title = '', keywords = []) {
  const lower = String(title).toLowerCase()
  if (!lower) return 0
  let hits = 0
  for (const kw of keywords) {
    if (kw && lower.includes(String(kw).toLowerCase())) hits += 1
  }
  if (hits === 0) return 0.35
  return Number(Math.min(0.98, 0.55 + hits * 0.18).toFixed(2))
}

export async function pollBrandRssFeeds({
  brandId = 'danger-labs',
  rawXmlItems = null,
  fetchImpl = fetch,
  minRelevance = 0.7,
} = {}) {
  const rules = getBrandComplianceRules(brandId)
  const collected = []

  if (Array.isArray(rawXmlItems)) {
    collected.push(...rawXmlItems)
  } else {
    for (const feedUrl of (rules.rssFeeds || []).slice(0, 4)) {
      try {
        const res = await fetchImpl(feedUrl, { signal: AbortSignal.timeout(2500) })
        if (res.ok) {
          const xml = await res.text()
          collected.push(...parseRssXml(xml, 5))
        }
      } catch {
        // Offline or feed timeout — skip gracefully
      }
    }
  }

  const createdBriefs = []
  for (const item of collected) {
    const relevance = scoreHeadlineRelevance(item.title, rules.sensitiveKeywords)
    if (relevance >= minRelevance) {
      const brief = saveContentBrief({
        brandId,
        triggerKind: 'regulatory_news',
        topic: item.title.slice(0, 120),
        whyNow: `Live RSS alert scored ${relevance} (>= ${minRelevance} threshold)`,
        targetSlot: '15:00',
        patternKey: 'news_explainer',
        relevanceScore: relevance,
        sourceUrls: item.link ? [item.link] : [],
      })
      createdBriefs.push(brief)
    }
  }

  return {
    scannedCount: collected.length,
    createdCount: createdBriefs.length,
    briefs: createdBriefs,
  }
}
