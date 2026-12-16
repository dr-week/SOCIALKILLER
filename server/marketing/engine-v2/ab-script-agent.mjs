/**
 * Agent 2 (Step 2): Compiles 16-20s A/B Script Packages (6 shots, VO, word-timed captions,
 * and 6-platform copy). Uses absurd-lowpoly-content-engine /v1 when online, else local compiler.
 */
import { requestAbsurdScript } from '../../integrations/absurd/absurd-engine-client.mjs'

const WORDS_PER_SEC = 2.3

function countWords(text) {
  return String(text || '').replace(/\[[^\]]+\]/g, ' ').trim().split(/\s+/).filter(Boolean).length
}

function buildSixShots({ hookText, topic, sourceDomain, triggerWord }) {
  const cleanTopic = String(topic || 'this process').trim().slice(0, 80)
  const cite = sourceDomain ? `Check ${sourceDomain} directly.` : 'Verify official guidelines directly.'
  return [
    { shot: 1, window: '0:00-0:03', durationSec: 3, visual: 'Tight 9:16 portrait medium shot, speaker holds official checklist', vo: hookText.replace(/^"|"$/g, ''), onScreenText: 'ASK THIS FIRST' },
    { shot: 2, window: '0:03-0:06', durationSec: 3, visual: 'Hard cut to close-up of document highlight with crisp callout box', vo: `Most people miss one core detail in ${cleanTopic}.`, onScreenText: 'THE MISSED RULE' },
    { shot: 3, window: '0:06-0:10', durationSec: 4, visual: 'Split-screen comparison card: Assumption vs Verified Guideline', vo: 'Brochure claims do not override published eligibility and compliance circulars.', onScreenText: 'BROCHURE VS CIRCULAR' },
    { shot: 4, window: '0:10-0:13', durationSec: 3, visual: 'Over-shoulder shot scrolling official portal table on laptop', vo: cite, onScreenText: sourceDomain ? sourceDomain.toUpperCase() : 'OFFICIAL SOURCE' },
    { shot: 5, window: '0:13-0:16', durationSec: 3, visual: 'Direct-to-camera steady framing, calm analytical delivery', vo: 'Confirm written breakdowns and approval dates before signing.', onScreenText: 'VERIFY IN WRITING' },
    { shot: 6, window: '0:16-0:18', durationSec: 2, visual: 'Clean brand end-card inside 9:16 safe zone', vo: `Comment ${triggerWord} for the verified checklist.`, onScreenText: `COMMENT "${triggerWord}"` },
  ]
}

function buildWordTimedCaptions(shots) {
  let cursor = 0
  return shots.map((s) => {
    const startSec = cursor
    const endSec = cursor + s.durationSec
    cursor = endSec
    return { shot: s.shot, startSec, endSec, caption: s.vo, cardHeader: s.onScreenText }
  })
}

function buildPlatformCopy({ hookText, topic, sourceUrl, triggerWord, brandHandle = '@DANGER.LABS' }) {
  const cleanHook = hookText.replace(/^"|"$/g, '').slice(0, 135)
  const core = `${cleanHook}\n\nKey takeaway on ${topic}: always verify primary circulars before committing.${sourceUrl ? `\nSource: ${sourceUrl}` : ''}`
  return {
    instagram: `${core}\n\nComment "${triggerWord}" for the step-by-step checklist. Dramatised · AI-assisted.\n#verified #checklist #strategy #insights #compliance`,
    youtube: `${cleanHook.slice(0, 88)} #Shorts`,
    facebook: `${core}\n\nDrop "${triggerWord}" below if you want the full source checklist.`,
    threads: `${cleanHook}\n\nVerify primary notices on ${topic} first. Reply "${triggerWord}" for the source sheet.`,
    linkedin: `${core}\n\nTransparency and primary-source verification prevent costly mistakes. Follow @DANGER.LABS for data-backed breakdowns.`,
    x: `${cleanHook.slice(0, 185)}\n\nVerify primary notices first.${sourceUrl ? ` ${sourceUrl}` : ''}`.slice(0, 275),
  }
}

export async function compileAbScriptVariants({
  brief,
  hooks,
  complianceRules,
  brandHandle = '@danger.labs',
  fetchImpl = fetch,
}) {
  const hookA = hooks[0]
  const hookB = hooks.find((h) => h.archetype !== hookA.archetype) || hooks[1] || hookA
  const sourceUrl = brief.sourceUrls?.[0] || ''
  const sourceDomain = sourceUrl ? new URL(sourceUrl).hostname.replace(/^www\./, '') : complianceRules.allowedDomains?.[0] || ''
  const triggerWord = complianceRules.leadTriggerWord || 'DOCTOR'

  const sidecar = await requestAbsurdScript({
    prompt: brief.topic,
    durationSeconds: 18,
    hookType: 'curiosity',
    fetchImpl,
  })

  const makeVariant = (key, hook) => {
    const shots = buildSixShots({ hookText: hook.text, topic: brief.topic, sourceDomain, triggerWord })
    const fullVo = shots.map((s) => s.vo).join(' ')
    const totalWords = countWords(fullVo)
    const durationSec = Number((totalWords / WORDS_PER_SEC).toFixed(1))
    return {
      variantKey: key,
      hookId: hook.id,
      archetype: hook.archetype,
      hookText: hook.text,
      targetDurationSec: 18,
      estimatedDurationSec: durationSec,
      totalWords,
      sidecarAssisted: Boolean(sidecar),
      shots,
      captions: buildWordTimedCaptions(shots),
      platformCopy: buildPlatformCopy({ hookText: hook.text, topic: brief.topic, sourceUrl, triggerWord, brandHandle }),
    }
  }

  return {
    variantA: makeVariant('A', hookA),
    variantB: makeVariant('B', hookB),
  }
}
