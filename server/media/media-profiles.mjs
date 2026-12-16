/**
 * Swappable Video & Audio Engine Profiles + Daily Budget Cap Guardrail (<110 lines)
 * Prevents cost runaway before any paid clip or TTS generation starts.
 */
import { randomUUID } from 'node:crypto'
import { db } from '../db/sqlite-engine.mjs'
import { getBrandComplianceRules } from '../marketing/engine-v2/compliance-repo.mjs'

export const ENGINE_PROFILES = {
  free_dev: {
    id: 'free_dev',
    label: 'Local $0 Dev Profile (Storyboard Plates + edge-tts + FFmpeg)',
    videoEngine: 'storyboard-kenburns',
    ttsEngine: 'edge-tts',
    clipCostPerSecUsd: 0,
    ttsCostPerRenderUsd: 0,
    resolution: '1080x1920',
  },
  prod_flash_720p: {
    id: 'prod_flash_720p',
    label: 'Gemini Omni Flash 720p + ElevenLabs TTS + FFmpeg Upscale',
    videoEngine: 'gemini-omni-flash',
    ttsEngine: 'elevenlabs-tts',
    clipCostPerSecUsd: 0.07,
    ttsCostPerRenderUsd: 0.08,
    resolution: '1080x1920',
  },
}

export function getTodayKey(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

export function getDailySpendUsd(brandId = 'danger-labs', dayKey = getTodayKey()) {
  const row = db.prepare(`
    SELECT COALESCE(SUM(amountUsd), 0) AS spent
    FROM engine_cost_ledger
    WHERE brandId = ? AND dayKey = ?
  `).get(brandId, dayKey)
  return Number(Number(row?.spent || 0).toFixed(4))
}

export function recordEngineSpend({ brandId = 'danger-labs', service, amountUsd, dayKey = getTodayKey() }) {
  const amount = Math.max(0, Number(amountUsd || 0))
  db.prepare(`
    INSERT INTO engine_cost_ledger (id, brandId, dayKey, service, amountUsd, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(`cost-${randomUUID().slice(0, 8)}`, brandId, dayKey, String(service || 'media'), amount, new Date().toISOString())
  return getDailySpendUsd(brandId, dayKey)
}

export function estimateRenderCostUsd(profileId = 'free_dev', durationSec = 18) {
  const profile = ENGINE_PROFILES[profileId] || ENGINE_PROFILES.free_dev
  const total = profile.clipCostPerSecUsd * Number(durationSec || 18) + profile.ttsCostPerRenderUsd
  return Number(total.toFixed(4))
}

export function checkRenderBudgetGate({ brandId = 'danger-labs', profileId = 'free_dev', durationSec = 18 }) {
  const rules = getBrandComplianceRules(brandId)
  const profile = ENGINE_PROFILES[profileId] || ENGINE_PROFILES.free_dev
  const estimatedUsd = estimateRenderCostUsd(profile.id, durationSec)
  const spentTodayUsd = getDailySpendUsd(brandId)
  const capUsd = Number(rules.dailyBudgetCapUsd || 12.0)

  if (estimatedUsd > 0 && spentTodayUsd + estimatedUsd > capUsd) {
    return {
      allowed: false,
      profile,
      estimatedUsd,
      spentTodayUsd,
      capUsd,
      reason: `Daily budget cap ($${capUsd.toFixed(2)}) reached: spent $${spentTodayUsd.toFixed(2)}, render needs $${estimatedUsd.toFixed(2)}.`,
    }
  }
  return { allowed: true, profile, estimatedUsd, spentTodayUsd, capUsd }
}
