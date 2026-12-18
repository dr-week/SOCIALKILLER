import test from 'node:test'
import assert from 'node:assert/strict'
import { INTERNAL_APP_TOOLS } from '../src/features/bots/orchestration/internal-app-tools.ts'

test('INTERNAL_APP_TOOLS exposes all internal mini-apps and enforces HITL on inbox_draft_reply', async () => {
  const names = Object.keys(INTERNAL_APP_TOOLS)
  for (const required of ['leads_list', 'leads_create', 'inbox_list_unread', 'inbox_draft_reply', 'ads_get_summary', 'automation_install_preset', 'social_queue_draft']) {
    assert.ok(names.includes(required), `missing ${required}`)
  }
  assert.equal(INTERNAL_APP_TOOLS.inbox_draft_reply.requiresApproval, true)
  const leadsRes = await INTERNAL_APP_TOOLS.leads_list.run({ brandId: 'demo' })
  assert.equal(leadsRes.source, 'demo')
})
