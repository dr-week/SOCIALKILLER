/**
 * Keyword Comment -> 1 Private-Reply DM -> Lead CRM + Counsellor Ping (<125 lines)
 * Enforces Meta's strict 1-private-reply-per-comment rule, YouTube public-reply fallback, and DPDP consent notice.
 */
import { randomUUID } from 'node:crypto'
import { db } from '../../db/sqlite-engine.mjs'
import { getBrandComplianceRules } from '../engine-v2/compliance-repo.mjs'
import { sendTelegramMessage } from '../../integrations/telegram/telegram-approval-bot.mjs'
import { draftCommentReply as sendYouTubeReply } from '../../social/youtube-shorts.mjs'

const apiVersion = () => process.env.META_GRAPH_API_VERSION || 'v27.0'

export async function processKeywordCommentLead({
  commentId,
  brandId = 'danger-labs',
  platformId = 'instagram',
  handle = '@prospect',
  contactName = 'Social Prospect',
  commentText = '',
  intakeFormUrl = 'https://dr-week.github.io/SOCIALKILLER/#intake',
  accessToken = '',
  fetchImpl = fetch,
} = {}) {
  const cid = String(commentId || `cmt-${randomUUID().slice(0, 8)}`)
  const rules = getBrandComplianceRules(brandId)
  const triggerWord = String(rules.leadTriggerWord || 'DOCTOR').toUpperCase()

  if (!String(commentText).toUpperCase().includes(triggerWord)) {
    return { matched: false, triggerWord }
  }

  // Strict 1-reply-per-comment idempotency check (anti-spam & Meta policy compliance)
  const existingReply = db.prepare(`SELECT * FROM lead_reply_dedupe WHERE commentId = ?`).get(cid)
  if (existingReply) {
    return { matched: true, deduplicated: true, leadId: existingReply.leadId, triggerWord }
  }

  const dmBody = `Here is the verified source checklist you requested: ${intakeFormUrl} — Sharing contact details is optional and DPDP-protected (18+ or parent/guardian consent required).`
  let replyDispatch = { mode: 'dry_run_private_reply', message: dmBody }

  if (platformId === 'instagram' && accessToken) {
    const res = await fetchImpl(`https://graph.facebook.com/${apiVersion()}/${encodeURIComponent(cid)}/private_replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: dmBody, access_token: accessToken }),
    })
    replyDispatch = res.ok
      ? { mode: 'instagram_private_reply_live', data: await res.json().catch(() => ({})) }
      : { mode: 'instagram_private_reply_fallback', status: res.status }
  } else if (platformId === 'youtube') {
    // YouTube has no DM API -> single compliant public reply
    replyDispatch = await sendYouTubeReply({ commentId: cid, replyText: dmBody, accessToken, dryRun: !accessToken, fetchImpl })
  }

  const leadId = randomUUID()
  const now = new Date().toISOString()
  db.prepare(`
    INSERT INTO leads
      (id, brandId, contactName, handle, platformId, source, triggerWord, message, email, phone, intent, status, notes, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', '', 'hot_lead', 'new', ?, ?, ?)
  `).run(
    leadId, brandId, String(contactName).slice(0, 100), String(handle).slice(0, 100),
    platformId, 'comment_keyword', triggerWord, String(commentText).slice(0, 2000),
    `Auto-captured via "${triggerWord}" comment (${cid}); DPDP consent notice included.`, now, now
  )

  db.prepare(`
    INSERT INTO lead_reply_dedupe (commentId, brandId, platformId, leadId, repliedAt)
    VALUES (?, ?, ?, ?, ?)
  `).run(cid, brandId, platformId, leadId, now)

  const counsellorPing = await sendTelegramMessage({
    payload: { text: `🔥 New "${triggerWord}" Lead (${platformId}): ${handle} — "${String(commentText).slice(0, 120)}" (CRM ID: ${leadId})` },
    fetchImpl,
  })

  return {
    matched: true,
    deduplicated: false,
    triggerWord,
    leadId,
    replyDispatch,
    counsellorPing,
  }
}
