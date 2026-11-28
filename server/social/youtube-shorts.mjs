export function buildShortsMetadata({ title, description, tags = [] }) {
  const cleanTitle = String(title || 'Untitled Short').slice(0, 100)
  const hashtags = tags.map((t) => `#${String(t).replace(/^#/, '')}`).join(' ')
  return {
    snippet: {
      title: cleanTitle.includes('#Shorts') ? cleanTitle : `${cleanTitle} #Shorts`.slice(0, 100),
      description: `${description || ''}\n\n${hashtags}`.trim(),
      categoryId: '22',
    },
    status: { privacyStatus: 'private', selfDeclaredMadeForKids: false },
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
