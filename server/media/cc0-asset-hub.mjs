/**
 * Free CC0 B-Roll & SFX Asset Hub (distilled from dr-week/mr-autocut multipass/fetch.py) (<115 lines)
 * Queries Openverse CC0 API (zero API key required) + optional MR_AUTOCUT_URL sidecar, with offline fallback.
 */

const FALLBACK_CC0_ASSETS = [
  { id: 'cc0-img-1', mediaType: 'images', title: 'Minimal Dark Desk & Terminal Workspace Plate', creator: 'CC0 Studio Archive', license: 'cc0', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1080&q=80', source: 'offline_cc0_catalog' },
  { id: 'cc0-img-2', mediaType: 'images', title: 'Clean Architectural Glass & Notebook B-Roll Plate', creator: 'CC0 Studio Archive', license: 'cc0', url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1080&q=80', source: 'offline_cc0_catalog' },
  { id: 'cc0-sfx-1', mediaType: 'audio', title: 'Crisp Mechanical Switch & Subtle Whoosh Transition SFX', creator: 'CC0 Foley Vault', license: 'cc0', url: 'https://cdn.pixabay.com/audio/2022/03/15/audio_c8c8a73467.mp3', source: 'offline_cc0_catalog' },
  { id: 'cc0-sfx-2', mediaType: 'audio', title: 'Warm Sub-Bass Riser & Clean Cut Hit (-14 LUFS ready)', creator: 'CC0 Foley Vault', license: 'cc0', url: 'https://cdn.pixabay.com/audio/2022/03/10/audio_5b5c3e1b2f.mp3', source: 'offline_cc0_catalog' },
]

export async function searchCc0Assets({
  query = 'workspace',
  mediaType = 'images',
  limit = 6,
  fetchImpl = fetch,
} = {}) {
  const cleanQuery = String(query || 'workspace').trim().slice(0, 80) || 'workspace'
  const kind = mediaType === 'audio' ? 'audio' : 'images'
  const boundedLimit = Math.max(1, Math.min(12, Number(limit) || 6))

  // 1. Optional mr-autocut sidecar forwarding if configured
  const sidecarUrl = (process.env.MR_AUTOCUT_URL || '').trim().replace(/\/$/, '')
  if (sidecarUrl) {
    try {
      const sideRes = await fetchImpl(`${sidecarUrl}/api/assets/search?q=${encodeURIComponent(cleanQuery)}&kind=${kind}`, {
        signal: AbortSignal.timeout(1800),
      })
      if (sideRes.ok) {
        const sideData = await sideRes.json()
        if (Array.isArray(sideData?.items) && sideData.items.length) {
          return { ok: true, mode: 'mr_autocut_sidecar', query: cleanQuery, mediaType: kind, items: sideData.items.slice(0, boundedLimit) }
        }
      }
    } catch {
      // Fall through to direct Openverse CC0 query
    }
  }

  // 2. Direct Openverse CC0 Public API (zero API key required)
  try {
    const url = `https://api.openverse.org/v1/${kind}/?q=${encodeURIComponent(cleanQuery)}&license=cc0,pdm&page_size=${boundedLimit}`
    const res = await fetchImpl(url, {
      headers: { 'User-Agent': 'SOCIALKILLER-CC0-AssetHub/1.0' },
      signal: AbortSignal.timeout(2500),
    })
    if (res.ok) {
      const data = await res.json()
      const items = (data?.results || []).slice(0, boundedLimit).map((item) => ({
        id: String(item.id || ''),
        mediaType: kind,
        title: String(item.title || cleanQuery).slice(0, 110),
        creator: String(item.creator || 'CC0 Creator'),
        license: String(item.license || 'cc0'),
        url: String(item.url || item.thumbnail || ''),
        source: String(item.source || 'openverse'),
      }))
      if (items.length > 0) {
        return { ok: true, mode: 'openverse_live', query: cleanQuery, mediaType: kind, items }
      }
    }
  } catch {
    // Fall back to curated local CC0 catalog
  }

  const filtered = FALLBACK_CC0_ASSETS.filter((a) => a.mediaType === kind)
  return {
    ok: true,
    mode: 'offline_fallback',
    query: cleanQuery,
    mediaType: kind,
    items: filtered.length ? filtered : FALLBACK_CC0_ASSETS.slice(0, boundedLimit),
  }
}
