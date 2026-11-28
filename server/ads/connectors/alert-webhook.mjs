export async function sendAlertWebhook({ title, message, severity = 'warning', webhookUrl = process.env.ALERT_WEBHOOK_URL, fetchImpl = fetch }) {
  const payload = {
    content: `[${severity.toUpperCase()}] **${title}** — ${message}`,
    text: `[${severity.toUpperCase()}] ${title}: ${message}`,
  }
  if (!webhookUrl) {
    return { ok: true, mode: 'dry-run', payload }
  }
  const res = await fetchImpl(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error(`Alert webhook failed: ${res.status}`)
  return { ok: true, mode: 'live', status: res.status }
}
