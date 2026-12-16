import test from 'node:test'
import assert from 'node:assert/strict'
import { validateDangerLabsCaption } from '../server/marketing/danger-labs-voice-guard.mjs'

test('accepts valid Instagram caption with hook first line and 5 hashtags', () => {
  const caption = 'Stop guessing your ad budget.\nHere is how we cut CPA by 32%.\n#marketing #ads #growth #design #dangerlabs'
  const res = validateDangerLabsCaption({ caption, platform: 'instagram' })
  assert.equal(res.valid, true)
  assert.equal(res.hashtags.length, 5)
})

test('accepts valid LinkedIn caption with Follow @DANGER.LABS and 3-5 hashtags', () => {
  const caption = 'Local-first agency OS.\nBuilt for creators.\nFollow @DANGER.LABS\n#agency #automation #ai'
  const res = validateDangerLabsCaption({ caption, platform: 'linkedin' })
  assert.equal(res.valid, true)
})

test('rejects duplicate captions, >5 hashtags, and missing hook', () => {
  const dup = 'Hook line\nBody\n#a #b #c #d #e'
  const resDup = validateDangerLabsCaption({ caption: dup, platform: 'instagram', existingCaptions: [dup] })
  assert.equal(resDup.valid, false)

  const tooMany = '#a #b #c #d #e #f'
  const resMany = validateDangerLabsCaption({ caption: tooMany, platform: 'instagram' })
  assert.equal(resMany.valid, false)
})
