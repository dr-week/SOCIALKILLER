import test from 'node:test'
import assert from 'node:assert/strict'
import { parseKanbanMarkdown, runSdlcCheck } from '../scripts/sdlc-check.mjs'
import { searchCc0Assets } from './media/cc0-asset-hub.mjs'
import { buildSilenceTrimFilter, buildSpeechAutoDuckFilter, buildBlendOverlayFilter } from './media/audio-dsp-filters.mjs'
import { auditCastContinuity, compileLockedShotPrompts } from './media/director/cast-lock.mjs'
import { buildContactSheetArgs, evaluateFfprobeDelivery } from './media/contact-sheet-qc.mjs'
import { fetchLast30DaysPulse } from './marketing/watchers/social-pulse-watcher.mjs'

const offlineFetch = async () => { throw new Error('offline') }

test('Phase 1 Hybrid SDLC: enforces WIP <= 2 and Stage 1 spec contract links', () => {
  const repoReport = runSdlcCheck({ triage: true })
  assert.equal(repoReport.ok, true)

  const overWip = parseKanbanMarkdown([
    '## Building',
    '- [ ] Task 1 ([spec](ecosystem-reuse-and-hybrid-sdlc.md))',
    '- [ ] Task 2 ([spec](ecosystem-reuse-and-hybrid-sdlc.md))',
    '- [ ] Task 3 ([spec](ecosystem-reuse-and-hybrid-sdlc.md))',
  ].join('\n'))
  assert.equal(overWip.ok, false)
  assert.ok(overWip.errors.some((e) => /WIP limit exceeded/i.test(e)))

  const missingSpec = parseKanbanMarkdown('## Building\n- [ ] Unspecced feature work')
  assert.equal(missingSpec.ok, false)
  assert.ok(missingSpec.errors.some((e) => /Stage 1 Spec Gate failed/i.test(e)))
})

test('Phase 2 mr-autocut: CC0 Asset Hub offline fallback & Audio DSP / Blend filtergraphs', async () => {
  const cc0 = await searchCc0Assets({ query: 'studio', mediaType: 'images', fetchImpl: offlineFetch })
  assert.equal(cc0.ok, true)
  assert.ok(cc0.items.length >= 1)

  assert.match(buildSilenceTrimFilter({ thresholdDb: -35 }), /silenceremove=/)
  assert.match(buildSpeechAutoDuckFilter({ targetLufs: -14 }), /sidechaincompress=.*loudnorm=I=-14/)
  assert.match(buildBlendOverlayFilter('energy_flash'), /blend=all_mode=addition/)
})

test('Phase 3 Prompting-Buddha & ffmpeg-skill: Cast continuity lock & 3x2 Contact-Sheet Vision QC', () => {
  const driftAudit = auditCastContinuity({
    castId: 'advisory_mentor',
    shots: [
      { shot: 1, window: '0:00-0:03', visual: 'Calm desk shot in locked charcoal overshirt' },
      { shot: 2, window: '0:03-0:06', visual: 'Actor suddenly wearing a tuxedo and render text on screen' },
    ],
  })
  assert.equal(driftAudit.valid, false)
  assert.ok(driftAudit.issues.some((i) => i.code === 'WARDROBE_LOCK_DRIFT'))
  assert.ok(driftAudit.issues.some((i) => i.code === 'AI_TEXT_FORBIDDEN'))

  const compiled = compileLockedShotPrompts({
    castId: 'advisory_mentor',
    shots: [{ shot: 1, window: '0:00-0:03', visual: 'Medium 9:16 portrait at desk' }],
  })
  assert.match(compiled.compiledShots[0].prompt, /\[CAST LOCK:/)

  const sheet = buildContactSheetArgs({ inputMp4Path: 'a.mp4', outputPngPath: 'grid.png', durationSec: 18 })
  assert.equal(sheet.totalTiles, 6)
  assert.equal(sheet.estimatedTokenSavingsPct, 83)

  const validReel = evaluateFfprobeDelivery({
    platform: 'facebook',
    probeJson: {
      format: { duration: '18.2' },
      streams: [
        { codec_type: 'video', codec_name: 'h264', pix_fmt: 'yuv420p', width: 1080, height: 1920 },
        { codec_type: 'audio', codec_name: 'aac' },
      ],
    },
  })
  assert.equal(validReel.ok, true)

  const landscapeOverlong = evaluateFfprobeDelivery({
    platform: 'facebook',
    probeJson: {
      format: { duration: '125' },
      streams: [{ codec_type: 'video', codec_name: 'h264', pix_fmt: 'yuv420p', width: 1920, height: 1080 }],
    },
  })
  assert.equal(landscapeOverlong.ok, false)
})

test('Phase 4 last30days: 30-day Social Pulse watcher filters recency and creates briefs', async () => {
  const pulse = await fetchLast30DaysPulse({
    query: 'zero-overhead runtimes',
    brandId: 'danger-labs',
    createBriefs: true,
    fetchImpl: offlineFetch,
  })
  assert.equal(pulse.ok, true)
  assert.equal(pulse.windowDays, 30)
  assert.equal(pulse.briefs.length, 2)
})
