/**
 * Facebook Page Reels Publisher (start -> hosted file_url upload -> finish) (<80 lines)
 * Requires Page access token with pages_manage_posts. Never exposes tokens to AI agents.
 */

const apiVersion = () => process.env.META_GRAPH_API_VERSION || 'v27.0'
const graphUrl = (path) => `https://graph.facebook.com/${apiVersion()}/${path}`

export async function publishFacebookPageReel({
  pageId,
  accessToken,
  videoUrl,
  description = '',
  fetchImpl = fetch,
} = {}) {
  const pid = pageId || process.env.FACEBOOK_PAGE_ID || ''
  const token = accessToken || process.env.FACEBOOK_PAGE_ACCESS_TOKEN || ''

  if (!pid || !token || !videoUrl) {
    return {
      platformId: 'facebook',
      status: 'ok',
      mode: 'intent_assisted',
      intentUrl: 'https://business.facebook.com/latest/reels_composer',
      message: 'Configure FACEBOOK_PAGE_ID + Page token + public videoUrl for direct Reels API publishing.',
    }
  }

  // Phase 1: Start session
  const startRes = await fetchImpl(graphUrl(`${encodeURIComponent(pid)}/video_reels`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ upload_phase: 'start', access_token: token }),
  })
  const startData = await startRes.json().catch(() => ({}))
  if (!startRes.ok || !startData.video_id) {
    throw new Error(startData.error?.message || `FB Reels start failed (${startRes.status})`)
  }

  // Phase 2: Hosted URL upload
  const uploadRes = await fetchImpl(`https://rupload.facebook.com/video-upload/${apiVersion()}/${startData.video_id}`, {
    method: 'POST',
    headers: { Authorization: `OAuth ${token}`, file_url: videoUrl },
  })
  if (!uploadRes.ok) throw new Error(`FB Reels hosted upload failed (${uploadRes.status})`)

  // Phase 3: Finish & publish
  const finishRes = await fetchImpl(graphUrl(`${encodeURIComponent(pid)}/video_reels`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      upload_phase: 'finish',
      video_id: startData.video_id,
      video_state: 'PUBLISHED',
      description,
      access_token: token,
    }),
  })
  const finishData = await finishRes.json().catch(() => ({}))
  if (!finishRes.ok) throw new Error(finishData.error?.message || `FB Reels finish failed (${finishRes.status})`)

  return {
    platformId: 'facebook',
    status: 'ok',
    mode: 'live_api',
    externalId: startData.video_id,
    externalUrl: `https://www.facebook.com/reel/${startData.video_id}`,
  }
}
