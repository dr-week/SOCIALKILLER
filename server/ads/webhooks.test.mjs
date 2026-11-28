import test from 'node:test'
import assert from 'node:assert/strict'
import { sendAlertWebhook } from './connectors/alert-webhook.mjs'
import { ingestRevenueEvent } from './connectors/revenue-webhook.mjs'

test('alert-webhook falls back to dry-run when ALERT_WEBHOOK_URL is unset', async () => {
  const res = await sendAlertWebhook({ title: 'Burn Breaker', message: '>2x hourly spend', severity: 'critical', webhookUrl: '' })
  assert.equal(res.ok, true)
  assert.equal(res.mode, 'dry-run')
  assert.ok(res.payload.content.includes('CRITICAL'))
})

test('alert-webhook posts to Discord/Telegram webhook when URL is provided', async () => {
  let called = false
  const mockFetch = async () => { called = true; return { ok: true, status: 204 } }
  const res = await sendAlertWebhook({ title: 'HITL Pending', message: 'Approve +12% shift', webhookUrl: 'https://discord.example/hook', fetchImpl: mockFetch })
  assert.equal(called, true)
  assert.equal(res.mode, 'live')
})

test('revenue-webhook records daily metric and formats SHA-256 CAPI purchase event', () => {
  const res = ingestRevenueEvent({ campaignId: 'camp-rev-1', amount: 149.5, email: 'buyer@example.com', currency: 'USD' })
  assert.equal(res.ok, true)
  assert.equal(res.revenue, 149.5)
  assert.equal(res.capiEvent.event_name, 'Purchase')
  assert.equal(res.capiEvent.user_data.em[0].length, 64)
})
