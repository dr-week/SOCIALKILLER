import test from 'node:test'
import assert from 'node:assert/strict'
import { runScriptEngineV2 } from './marketing/engine-v2/script-engine-v2.mjs'
import { pollBrandRssFeeds } from './marketing/watchers/brand-rss-watcher.mjs'
import { recordMetricSnapshot, computeBanditSlotAndPatternWeights } from './marketing/watchers/metrics-snapshot-poller.mjs'
import { renderVariantPackage } from './media/media-pipeline.mjs'
import { buildS3V4PutHeaders } from './media/r2-uploader.mjs'
import { dispatchToSixPlatforms } from './posting/short-video-matrix.mjs'
import { handleTelegramBotCommand } from './integrations/telegram/telegram-approval-bot.mjs'
import { processKeywordCommentLead } from './marketing/leads/keyword-lead-responder.mjs'
import { isRequestAllowed } from './router.mjs'

const silentFetch = async () => { throw new Error('offline') }

test('Script Engine v2 blocks 3 risky claim categories and passes sourced claims', async () => {
  const hiddenCost = await runScriptEngineV2(
    { brandId: 'danger-labs', topic: 'Program overview', customClaimLine: 'We offer no hidden costs at all.' },
    { fetchImpl: silentFetch, historicalPosts: [] }
  )
  assert.equal(hiddenCost.package.riskRoute, 'blocked')
  assert.ok(hiddenCost.validation.errors.some((e) => /no hidden costs/i.test(e)))

  const hostelSafety = await runScriptEngineV2(
    { brandId: 'danger-labs', topic: 'Campus life overview', customClaimLine: 'Enjoy guaranteed hostel safety on campus.' },
    { fetchImpl: silentFetch, historicalPosts: [] }
  )
  assert.equal(hostelSafety.package.riskRoute, 'blocked')

  const unsourcedDays = await runScriptEngineV2(
    { brandId: 'danger-labs', topic: 'Document processing checklist', customClaimLine: 'Approval finishes in 30 days.' },
    { fetchImpl: silentFetch, historicalPosts: [] }
  )
  assert.equal(unsourcedDays.package.riskRoute, 'blocked')

  const sourcedClean = await runScriptEngineV2(
    {
      brandId: 'danger-labs',
      topic: 'Official eligibility circular verification',
      sourceUrls: ['https://www.nmc.org.in/circular-2026'],
      customClaimLine: 'Review window is 30 days per official circular.',
    },
    { fetchImpl: silentFetch, historicalPosts: [] }
  )
  assert.equal(sourcedClean.ok, true)
  assert.equal(sourcedClean.package.riskRoute, 'human_required')
  assert.equal(sourcedClean.package.hooks.length, 8)
  assert.equal(sourcedClean.package.variantA.shots.length, 6)
})

test('RSS regulatory notice (>= 0.7) auto-creates human-gated brief & Bandit->QUBO weights slots', async () => {
  const rss = await pollBrandRssFeeds({
    brandId: 'danger-labs',
    rawXmlItems: [{ title: 'New NMC FMGE eligibility regulation and fee notice', link: 'https://www.nmc.org.in/notice-1' }],
  })
  assert.equal(rss.createdCount, 1)
  assert.equal(rss.briefs[0].triggerKind, 'regulatory_news')

  recordMetricSnapshot({ brandId: 'danger-labs', postId: 'p-1500', slotKey: '15:00', views: 37700, windowKey: '48h' })
  recordMetricSnapshot({ brandId: 'danger-labs', postId: 'p-1800', slotKey: '18:00', views: 9200, windowKey: '48h' })
  const bandit = computeBanditSlotAndPatternWeights('danger-labs')
  assert.equal(bandit.quboSelectedSlots.length, 6)
  assert.ok(bandit.slotWeights.length >= 2)
})

test('Media pipeline builds 9:16 -14 LUFS ASS manifest, regenerates bad shot <=2 tries, and signs R2 SigV4', async () => {
  const badVariant = {
    variantKey: 'A',
    estimatedDurationSec: 18,
    shots: [
      { shot: 1, window: '0:00-0:03', durationSec: 3, visual: 'Clean 9:16 portrait', vo: 'Hook line', onScreenText: 'HOOK' },
      { shot: 2, window: '0:03-0:06', durationSec: 3, visual: 'Shot with extra fingers artifact', vo: 'Second beat', onScreenText: 'BEAT 2' },
    ],
    captions: [{ shot: 1, startSec: 0, endSec: 3, caption: 'Hook line', cardHeader: 'HOOK' }],
  }
  const render = await renderVariantPackage({
    packageId: 'pkg-test',
    brandId: 'danger-labs',
    variant: badVariant,
    profileId: 'free_dev',
    executeFfmpeg: false,
  })
  assert.equal(render.ok, true)
  assert.equal(render.qc.regenCount, 1)
  assert.equal(render.assembly.loudnessTarget, '-14 LUFS')

  const sigHeaders = buildS3V4PutHeaders({
    host: 'media.acc.r2.cloudflarestorage.com',
    objectKey: 'danger-labs/reel.mp4',
    payloadHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    accessKeyId: 'AKIA_TEST',
    secretAccessKey: 'SECRET_TEST',
  })
  assert.match(sigHeaders.Authorization, /^AWS4-HMAC-SHA256 Credential=AKIA_TEST\//)
})

test('6-platform idempotency, Telegram /stop kill switch, DOCTOR lead dedupe, and router origin guard', async () => {
  const run1 = await dispatchToSixPlatforms({ idempotencyKey: 'idem-1', platforms: ['instagram', 'x'] })
  const run2 = await dispatchToSixPlatforms({ idempotencyKey: 'idem-1', platforms: ['instagram', 'x'] })
  assert.equal(run1.count, 2)
  assert.equal(run2.results[0].deduplicated, true)

  const kill = handleTelegramBotCommand({ text: '/stop', brandId: 'danger-labs' })
  assert.equal(kill.killSwitchActive, true)

  const cmtId = `cmt-doc-${Date.now()}`
  const firstLead = await processKeywordCommentLead({
    commentId: cmtId,
    brandId: 'danger-labs',
    platformId: 'instagram',
    handle: '@applicant_parent',
    commentText: 'Can you DM the DOCTOR checklist?',
  })
  const secondLead = await processKeywordCommentLead({
    commentId: cmtId,
    brandId: 'danger-labs',
    platformId: 'instagram',
    handle: '@applicant_parent',
    commentText: 'Can you DM the DOCTOR checklist?',
  })
  assert.equal(firstLead.matched, true)
  assert.equal(firstLead.deduplicated, false)
  assert.equal(secondLead.deduplicated, true)
  assert.equal(firstLead.leadId, secondLead.leadId)

  const blockedForeign = isRequestAllowed(
    { method: 'POST', headers: { host: '127.0.0.1:4174', origin: 'https://evil.example.com' } },
    '/api/engine/run'
  )
  assert.equal(blockedForeign, false)
})
