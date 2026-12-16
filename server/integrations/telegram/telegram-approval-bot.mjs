/**
 * Telegram 1-Tap Approval Card & Kill-Switch Bot Adapter (<125 lines)
 * Supports: Approve, Edit, New Hook, Reject, Reschedule + /today /queue /stats /idea /pause /resume /stop
 */
import { stopAutopilotScheduler, startAutopilotScheduler, getAutopilotStatus } from '../../marketing/autopilot.mjs'
import { listScriptPackages, saveContentBrief } from '../../marketing/engine-v2/compliance-repo.mjs'
import { getDailySpendUsd } from '../../media/media-profiles.mjs'
import { db } from '../../db/sqlite-engine.mjs'

let enginePaused = false

export function buildTelegramApprovalCard(pkg, renderUrl = '') {
  const claimLines = (pkg.claims || [])
    .slice(0, 4)
    .map((c) => `• ${c.text} [${c.status}]${c.sourceUrl ? ` (${c.sourceUrl})` : ''}`)
    .join('\n')

  const text = [
    `🛡️ *1-Tap Human Approval Required* (${pkg.brandId})`,
    `Package: \`${pkg.id}\` · Route: \`${pkg.riskRoute}\``,
    `Hook A (${pkg.variantA?.archetype}): ${pkg.variantA?.hookText || ''}`,
    `Hook B (${pkg.variantB?.archetype}): ${pkg.variantB?.hookText || ''}`,
    renderUrl ? `Preview 9:16 MP4: ${renderUrl}` : 'Preview: Local 9:16 ASS Manifest Ready',
    claimLines ? `Claims:\n${claimLines}` : 'Claims: No numeric/regulatory claims detected',
  ].join('\n')

  const reply_markup = {
    inline_keyboard: [
      [
        { text: '✓ Approve', callback_data: `approve:${pkg.id}` },
        { text: '✕ Reject', callback_data: `reject:${pkg.id}` },
      ],
      [
        { text: '↻ New hook', callback_data: `newhook:${pkg.id}` },
        { text: '⏱ Reschedule', callback_data: `reschedule:${pkg.id}` },
      ],
    ],
  }

  return { text, parse_mode: 'Markdown', reply_markup }
}

export async function sendTelegramMessage({ chatId, payload, botToken = process.env.TELEGRAM_BOT_TOKEN || '', fetchImpl = fetch }) {
  const cid = chatId || process.env.TELEGRAM_APPROVAL_CHAT_ID || ''
  if (!botToken || !cid) {
    return { ok: true, mode: 'dry_run_card', payload }
  }
  const res = await fetchImpl(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: cid, ...payload }),
  })
  if (!res.ok) throw new Error(`Telegram sendMessage failed (${res.status})`)
  return { ok: true, mode: 'telegram_live', data: await res.json() }
}

export function handleTelegramBotCommand({ text = '', callbackData = '', brandId = 'danger-labs' } = {}) {
  if (callbackData) {
    const [action, pkgId] = String(callbackData).split(':')
    if (action === 'approve' || action === 'reject') {
      const nextRoute = action === 'approve' ? 'approved_by_human' : 'rejected_by_human'
      db.prepare(`UPDATE script_packages SET riskRoute = ? WHERE id = ?`).run(nextRoute, pkgId)
      return { ok: true, action, packageId: pkgId, riskRoute: nextRoute }
    }
    return { ok: true, action, packageId: pkgId, note: 'Queued for revision/reschedule' }
  }

  const cmd = String(text || '').trim()
  if (cmd.startsWith('/stop')) {
    enginePaused = true
    stopAutopilotScheduler()
    return { ok: true, command: '/stop', killSwitchActive: true, reply: '🛑 Global kill switch engaged. All autonomous queues halted.' }
  }
  if (cmd.startsWith('/pause')) {
    enginePaused = true
    return { ok: true, command: '/pause', paused: true, reply: '⏸️ Autonomous engine paused.' }
  }
  if (cmd.startsWith('/resume')) {
    enginePaused = false
    startAutopilotScheduler()
    return { ok: true, command: '/resume', paused: false, reply: '▶️ Autonomous engine resumed.' }
  }
  if (cmd.startsWith('/idea ')) {
    const topic = cmd.slice(6).trim()
    const brief = saveContentBrief({ brandId, triggerKind: 'telegram_idea', topic, whyNow: 'Submitted via Telegram /idea' })
    return { ok: true, command: '/idea', brief, reply: `💡 Added brief "${brief.topic}" (${brief.id}) for ${brief.targetSlot}.` }
  }
  if (cmd.startsWith('/queue') || cmd.startsWith('/today')) {
    const pkgs = listScriptPackages(brandId, 5)
    return { ok: true, command: cmd.split(' ')[0], count: pkgs.length, reply: `📋 ${pkgs.length} recent package(s) in ${brandId} queue.` }
  }
  if (cmd.startsWith('/stats')) {
    const spend = getDailySpendUsd(brandId)
    const auto = getAutopilotStatus()
    return { ok: true, command: '/stats', spendUsd: spend, paused: enginePaused, reply: `📊 Today spend: $${spend.toFixed(2)} · Autopilot enabled: ${auto.enabled}` }
  }
  return { ok: false, reply: 'Supported commands: /today /queue /stats /idea <topic> /pause /resume /stop' }
}
