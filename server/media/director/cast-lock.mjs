/**
 * Deterministic Recurring Cast Locks & Cross-Shot Continuity Auditor (<115 lines)
 * Distilled from dr-week/Prompting-Buddha (src/lib/locks/lock-integrity.ts & prompt-auditor.ts).
 */

export const DEFAULT_CAST_PROFILES = {
  advisory_mentor: {
    castId: 'advisory_mentor',
    roleLabel: 'Fictional Senior Advisory Host (Dramatised)',
    physicalAnchor: 'South Asian male, late 30s, rectangular matte-titanium glasses, neatly trimmed beard',
    wardrobeLock: 'charcoal structured cotton overshirt over slate crew-neck tee',
    lightingAnchor: '35mm natural key light, 4200K warm desk practical, shallow depth of field',
    negativeConstraints: 'no rendered text on screen, no wardrobe swaps, no extra fingers, no harsh neon',
    forbiddenWardrobeTokens: ['tuxedo', 'hoodie', 'neon jacket', 'leather biker', 'swimwear', 'ballgown'],
  },
  parent_skeptic: {
    castId: 'parent_skeptic',
    roleLabel: 'Fictional Analytical Parent (Dramatised)',
    physicalAnchor: 'South Asian female, mid 40s, silver-streaked hair tied back, calm observant expression',
    wardrobeLock: 'olive handloom cotton kurta with subtle cream piping',
    lightingAnchor: 'soft morning window key light, neutral interior tones',
    negativeConstraints: 'no rendered text on screen, no wardrobe swaps, no extra fingers, no caricature expressions',
    forbiddenWardrobeTokens: ['tuxedo', 'cyberpunk', 'neon jacket', 'party dress', 'armor'],
  },
}

export function getCastProfile(castId = 'advisory_mentor') {
  return DEFAULT_CAST_PROFILES[castId] || DEFAULT_CAST_PROFILES.advisory_mentor
}

export function auditCastContinuity({ castId = 'advisory_mentor', shots = [] } = {}) {
  const profile = getCastProfile(castId)
  const issues = []

  for (const shot of shots) {
    const visual = String(shot.visual || '')
    const lower = visual.toLowerCase()

    for (const badWardrobe of profile.forbiddenWardrobeTokens) {
      if (lower.includes(badWardrobe)) {
        issues.push({
          shot: shot.shot,
          code: 'WARDROBE_LOCK_DRIFT',
          message: `Shot ${shot.shot} introduces "${badWardrobe}", violating locked wardrobe (${profile.wardrobeLock}).`,
        })
      }
    }

    if (/\b(different actor|new person|teenager|elderly man in 80s)\b/i.test(visual)) {
      issues.push({
        shot: shot.shot,
        code: 'IDENTITY_TOPOLOGY_DRIFT',
        message: `Shot ${shot.shot} drifts from locked cast identity (${profile.physicalAnchor}).`,
      })
    }

    if (/\b(render text|ai text|floating words|title text inside video)\b/i.test(visual)) {
      issues.push({
        shot: shot.shot,
        code: 'AI_TEXT_FORBIDDEN',
        message: `Shot ${shot.shot} requests AI-rendered text; keep typography strictly in FFmpeg ASS layer.`,
      })
    }
  }

  return {
    valid: issues.length === 0,
    castId: profile.castId,
    lockHash: `${profile.castId}:v1`,
    checkedShots: shots.length,
    issues,
  }
}

export function compileLockedShotPrompts({ castId = 'advisory_mentor', shots = [] } = {}) {
  const profile = getCastProfile(castId)
  const globalHeader = `[CAST LOCK: ${profile.physicalAnchor} | WARDROBE: ${profile.wardrobeLock} | LIGHT: ${profile.lightingAnchor} | NEGATIVE: ${profile.negativeConstraints}]`

  const compiledShots = shots.map((s) => ({
    shot: s.shot,
    window: s.window,
    prompt: `${globalHeader} Shot ${s.shot} (${s.window}): ${String(s.visual || '').trim().replace(/\.$/, '')}.`,
  }))

  return {
    castId: profile.castId,
    roleLabel: profile.roleLabel,
    globalHeader,
    compiledShots,
  }
}
