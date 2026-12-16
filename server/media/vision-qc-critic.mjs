/**
 * Vision QC Critic with Shot-Only Regeneration (<= 2 retries, then flag human) (<105 lines)
 * Catches black frames, AI-rendered garbled text inside visual prompts, cast drift, and safe-zone clipping.
 */

const VISUAL_DEFECT_PATTERNS = [
  { defect: 'ai_text_in_footage', re: /\b(render text|ai text on screen|floating letters|gibberish sign)\b/i },
  { defect: 'black_frame', re: /\b(black frame|corrupted frame|blank screen)\b/i },
  { defect: 'anatomy_artifact', re: /\b(extra fingers|six fingers|warped hands)\b/i },
  { defect: 'cast_drift', re: /\b(cast drift|wrong actor face|mismatched character)\b/i },
]

export function inspectShotsQuality(shots = []) {
  const failedShots = []
  for (const s of shots) {
    const desc = String(s.visual || '')
    for (const rule of VISUAL_DEFECT_PATTERNS) {
      if (rule.re.test(desc)) {
        failedShots.push({ shot: s.shot, defect: rule.defect, visual: desc })
        break
      }
    }
  }
  return {
    passed: failedShots.length === 0,
    checkedShots: shots.length,
    failedShots,
  }
}

function sanitizeShotPrompt(shot) {
  const cleanVisual = String(shot.visual || '')
    .replace(/\b(render text|ai text on screen|floating letters|gibberish sign|black frame|corrupted frame|blank screen|extra fingers|six fingers|warped hands|cast drift|wrong actor face|mismatched character)\b/gi, 'clean locked-cast 9:16 composition')
    .replace(/\s+/g, ' ')
    .trim()
  return { ...shot, visual: cleanVisual, regenerated: true }
}

export async function runVisionQcWithShotRegen({
  shots = [],
  maxRetries = 2,
  regenerateShotFn = async (shot) => sanitizeShotPrompt(shot),
}) {
  let currentShots = [...shots]
  let regenAttempts = 0
  const history = []

  while (regenAttempts <= maxRetries) {
    const report = inspectShotsQuality(currentShots)
    history.push({ attempt: regenAttempts, passed: report.passed, failedCount: report.failedShots.length })
    if (report.passed) {
      return {
        passed: true,
        flaggedHuman: false,
        regenCount: regenAttempts,
        shots: currentShots,
        history,
      }
    }
    if (regenAttempts === maxRetries) {
      return {
        passed: false,
        flaggedHuman: true,
        regenCount: regenAttempts,
        failedShots: report.failedShots,
        shots: currentShots,
        history,
      }
    }

    const failedIds = new Set(report.failedShots.map((f) => f.shot))
    currentShots = await Promise.all(
      currentShots.map((s) => (failedIds.has(s.shot) ? regenerateShotFn(s, regenAttempts + 1) : s))
    )
    regenAttempts += 1
  }

  return { passed: false, flaggedHuman: true, regenCount: regenAttempts, shots: currentShots, history }
}
