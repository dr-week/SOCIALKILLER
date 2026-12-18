import test from 'node:test'
import assert from 'node:assert/strict'
import { AUTOMATION_PRESETS } from '../src/features/automation/automation-presets.ts'

test('AUTOMATION_PRESETS provides 3 HITL-safe studio presets with cooldowns', () => {
  assert.equal(AUTOMATION_PRESETS.length, 3)
  for (const p of AUTOMATION_PRESETS) {
    assert.ok(p.label.length > 0)
    assert.equal(p.requiresApproval, true)
    assert.ok(p.cooldownMinutes >= 15)
    assert.ok(p.rule.actions.length >= 1)
  }
})
