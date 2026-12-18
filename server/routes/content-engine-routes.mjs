/**
 * REST Routes for the 4-Step Autonomous Content Engine (/api/engine/*) (<135 lines)
 */
import { pingAbsurdEngine } from '../integrations/absurd/absurd-engine-client.mjs'
import {
  getBrandComplianceRules,
  upsertBrandComplianceRules,
  listContentBriefs,
  listScriptPackages,
} from '../marketing/engine-v2/compliance-repo.mjs'
import { runScriptEngineV2 } from '../marketing/engine-v2/script-engine-v2.mjs'
import { pollBrandRssFeeds } from '../marketing/watchers/brand-rss-watcher.mjs'
import { recordMetricSnapshot, computeBanditSlotAndPatternWeights } from '../marketing/watchers/metrics-snapshot-poller.mjs'
import { evaluateAutonomousTriggers } from '../marketing/watchers/trigger-planner.mjs'
import { renderVariantPackage } from '../media/media-pipeline.mjs'
import { getDailySpendUsd, ENGINE_PROFILES } from '../media/media-profiles.mjs'
import { dispatchToSixPlatforms } from '../posting/short-video-matrix.mjs'
import { buildTelegramApprovalCard, sendTelegramMessage, handleTelegramBotCommand } from '../integrations/telegram/telegram-approval-bot.mjs'
import { processKeywordCommentLead } from '../marketing/leads/keyword-lead-responder.mjs'
import { handleContentEngineExtraRoutes } from './content-engine-extra-routes.mjs'

export async function handleContentEngineRoutes({ req, res, url, json, readJsonBody }) {
  if (!url.pathname.startsWith('/api/engine')) return false
  const brandId = url.searchParams.get('brandId') || 'danger-labs'

  try {
    if (await handleContentEngineExtraRoutes({ req, res, url, json, readJsonBody, brandId })) return true
    if (req.method === 'GET' && url.pathname === '/api/engine/status') {
      const sidecar = await pingAbsurdEngine()
      const bandit = computeBanditSlotAndPatternWeights(brandId)
      const rules = getBrandComplianceRules(brandId)
      return json(res, 200, {
        success: true,
        brandId,
        sidecar,
        dailySpendUsd: getDailySpendUsd(brandId),
        profiles: Object.values(ENGINE_PROFILES),
        complianceRules: rules,
        bandit,
        recentPackages: listScriptPackages(brandId, 8),
        recentBriefs: listContentBriefs(brandId, 8),
      })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/compliance') {
      const body = await readJsonBody(req)
      const updated = upsertBrandComplianceRules(body.brandId || brandId, body)
      return json(res, 200, { success: true, complianceRules: updated })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/run') {
      const body = await readJsonBody(req)
      const bid = body.brandId || brandId
      const scriptOut = await runScriptEngineV2({ ...body, brandId: bid })
      let renderOut = null
      let approvalCard = null

      if (scriptOut.ok && body.renderMedia !== false) {
        renderOut = await renderVariantPackage({
          packageId: scriptOut.package.id,
          brandId: bid,
          variant: scriptOut.package.variantA,
          profileId: body.engineProfile || 'free_dev',
          executeFfmpeg: Boolean(body.executeFfmpeg),
        })
      }

      if (scriptOut.package.riskRoute === 'human_required') {
        const card = buildTelegramApprovalCard(scriptOut.package, renderOut?.publicUrl || '')
        approvalCard = await sendTelegramMessage({ payload: card })
      }

      return json(res, 200, { success: true, ...scriptOut, render: renderOut, approvalCard })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/triggers/evaluate') {
      const body = await readJsonBody(req).catch(() => ({}))
      const bid = body.brandId || brandId
      const rss = await pollBrandRssFeeds({ brandId: bid, rawXmlItems: body.rawXmlItems || null })
      const triggers = evaluateAutonomousTriggers({ brandId: bid, runDailySlot: body.runDailySlot !== false, competitorUncoveredTopics: body.competitorUncoveredTopics || [] })
      return json(res, 200, { success: true, rss, triggers })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/metrics') {
      const body = await readJsonBody(req)
      const snap = recordMetricSnapshot({ ...body, brandId: body.brandId || brandId })
      const bandit = computeBanditSlotAndPatternWeights(snap.brandId)
      return json(res, 201, { success: true, snapshot: snap, bandit })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/publish') {
      const body = await readJsonBody(req)
      const dispatched = await dispatchToSixPlatforms(body)
      return json(res, 200, { success: true, ...dispatched })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/leads/comment') {
      const body = await readJsonBody(req)
      const outcome = await processKeywordCommentLead({ ...body, brandId: body.brandId || brandId })
      return json(res, 200, { success: true, ...outcome })
    }

    if (req.method === 'POST' && url.pathname === '/api/engine/telegram/webhook') {
      const body = await readJsonBody(req)
      const outcome = handleTelegramBotCommand({
        text: body.message?.text || body.text || '',
        callbackData: body.callback_query?.data || body.callbackData || '',
        brandId: body.brandId || brandId,
      })
      return json(res, 200, { success: true, ...outcome })
    }

    return json(res, 404, { success: false, error: 'Engine endpoint not found.' })
  } catch (err) {
    return json(res, 500, { success: false, error: err?.message || 'Content engine error' })
  }
}
