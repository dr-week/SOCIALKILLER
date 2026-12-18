export function buildShortsMetadata({ title, description, tags = [], containsSyntheticMedia = true }) {
  const cleanTitle = String(title || 'Untitled Short').slice(0, 100)
  const hashtags = tags.map((t) => `#${String(t).replace(/^#/, '')}`).join(' ')
  return {
    snippet: {
      title: cleanTitle.includes('#Shorts') ? cleanTitle : `${cleanTitle} #Shorts`.slice(0, 100),
      description: `${description || ''}\n\n${hashtags}`.trim(),
      categoryId: '22',
    },
    status: {
      privacyStatus: 'private',
      selfDeclaredMadeForKids: false,
      containsSyntheticMedia: Boolean(containsSyntheticMedia),
    },
  }
}

export async function uploadYouTubeShortResumable({
  title,
  description,
  tags = [],
  videoBuffer = null,
  accessToken = process.env.YOUTUBE_ACCESS_TOKEN || '',
  privacyStatus = 'public',
  fetchImpl = fetch,
} = {}) {
  const meta = buildShortsMetadata({ title, description, tags, containsSyntheticMedia: true })
  meta.status.privacyStatus = privacyStatus

  if (!accessToken || !videoBuffer) {
    return {
      platformId: 'youtube',
      status: 'ok',
      mode: 'intent_assisted',
      intentUrl: 'https://studio.youtube.com/',
      metadata: meta,
      message: 'YouTube Short metadata + synthetic-media disclosure prepared for YouTube Studio.',
    }
  }

  const initRes = await fetchImpl(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': 'video/mp4',
        'X-Upload-Content-Length': String(videoBuffer.byteLength),
      },
      body: JSON.stringify(meta),
    }
  )
  const uploadUrl = initRes.headers?.get('location')
  if (!initRes.ok || !uploadUrl) throw new Error(`YouTube resumable init failed (${initRes.status})`)

  const putRes = await fetchImpl(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'video/mp4' },
    body: videoBuffer,
  })
  const uploaded = await putRes.json().catch(() => ({}))
  if (!putRes.ok || !uploaded.id) throw new Error(`YouTube video upload failed (${putRes.status})`)

  return {
    platformId: 'youtube',
    status: 'ok',
    mode: 'live_api',
    externalId: uploaded.id,
    externalUrl: `https://youtube.com/shorts/${uploaded.id}`,
  }
}

export async function draftCommentReply({ commentId, replyText, accessToken, dryRun = true, fetchImpl = fetch }) {
  if (dryRun || !accessToken) {
    return { ok: true, mode: 'dry-run', commentId, replyText }
  }
  const res = await fetchImpl('https://www.googleapis.com/youtube/v3/comments?part=snippet', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet: { parentId: commentId, textOriginal: replyText } }),
  })
  if (!res.ok) throw new Error(`YouTube reply failed: ${res.status}`)
  return { ok: true, mode: 'live', data: await res.json() }
}
