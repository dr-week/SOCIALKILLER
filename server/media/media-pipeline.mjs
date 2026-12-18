/**
 * End-to-End Step 3 Media Assembly Pipeline (<100 lines)
 * Budget Gate -> Vision QC (<=2 shot regens) -> 9:16 FFmpeg/ASS Assembly -> R2 Upload -> SQLite media_render_jobs.
 */
import { randomUUID } from 'node:crypto'
import { db } from '../db/sqlite-engine.mjs'
import { checkRenderBudgetGate, recordEngineSpend } from './media-profiles.mjs'
import { runVisionQcWithShotRegen } from './vision-qc-critic.mjs'
import { assemble9x16Video } from './ffmpeg-assembler.mjs'
import { uploadRenderToR2 } from './r2-uploader.mjs'

export async function renderVariantPackage({
  packageId,
  brandId = 'danger-labs',
  variant,
  profileId = 'free_dev',
  executeFfmpeg = false,
  regenerateShotFn,
  fetchImpl = fetch,
}) {
  const jobId = `rnd-${randomUUID().slice(0, 8)}`
  const durationSec = variant?.estimatedDurationSec || 18
  const budget = checkRenderBudgetGate({ brandId, profileId, durationSec })

  if (!budget.allowed) {
    return { ok: false, status: 'budget_blocked', reason: budget.reason, budget }
  }

  const qc = await runVisionQcWithShotRegen({
    shots: variant?.shots || [],
    maxRetries: 2,
    ...(regenerateShotFn ? { regenerateShotFn } : {}),
  })

  const assembly = await assemble9x16Video({
    jobId,
    variant: { ...variant, shots: qc.shots },
    executeFfmpeg,
  })

  const objectKey = `${brandId}/${packageId}-${variant?.variantKey || 'A'}-${jobId}.mp4`
  const storage = await uploadRenderToR2({
    localFilePath: assembly.outputMp4Path,
    objectKey,
    fetchImpl,
  })

  if (budget.estimatedUsd > 0) {
    recordEngineSpend({ brandId, service: budget.profile.id, amountUsd: budget.estimatedUsd })
  }

  const status = qc.flaggedHuman ? 'qc_flagged_human' : 'ready'
  const createdAt = new Date().toISOString()

  db.prepare(`
    INSERT INTO media_render_jobs
      (id, packageId, brandId, engineProfile, variantKey, mp4Path, publicUrl, qcReportJson, costUsd, regenCount, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    jobId, String(packageId || 'pkg-demo'), brandId, budget.profile.id,
    String(variant?.variantKey || 'A'), assembly.outputMp4Path, storage.publicUrl,
    JSON.stringify(qc), budget.estimatedUsd, qc.regenCount, status, createdAt
  )

  return {
    ok: !qc.flaggedHuman,
    jobId,
    status,
    engineProfile: budget.profile.id,
    costUsd: budget.estimatedUsd,
    publicUrl: storage.publicUrl,
    storageMode: storage.mode,
    assembly,
    qc,
  }
}
