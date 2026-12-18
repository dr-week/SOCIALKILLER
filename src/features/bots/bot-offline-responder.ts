import { captionTemplate, helpTemplate, scriptTemplate, topicOf } from './offline-templates.ts'

export interface OfflineReplyInput {
  text: string
  botName: string
  botRole: string
  brandName: string
  mode: string
}

/**
 * Natural conversational fallback for static GitHub Pages when /api/bots/chat is offline
 * and neither WebLLM nor a BYOK cloud key is active.
 */
export function buildConversationalOfflineReply(input: OfflineReplyInput): string {
  const raw = input.text.trim()
  const lower = raw.toLowerCase()
  const header = `[${input.brandName} Sandbox · ${input.botName}]`

  if (/^(hi|hello|hey|yo|namaste|good\s+(morning|afternoon|evening)|can we talk|are you there)\b/i.test(lower)) {
    return `${header}\nHey! Yes — I'm online inside your isolated "${input.brandName}" workspace. Tell me your client's website, ask me to draft an Instagram or LinkedIn post, check the 29-day Meta schedule window, or open the Live Browser pane on the right to connect accounts.`
  }

  if (/\b(script|reel|tiktok|shorts?|video)\b/.test(lower)) return `${header}\n${scriptTemplate(topicOf(raw), input.brandName)}`
  if (/\b(caption|post)\b/.test(lower) && !/\b(instagram|linkedin)\b/.test(lower)) return `${header}\n${captionTemplate(topicOf(raw), input.brandName)}`
  if (/\b(help|what can you do|capabilities|features)\b/.test(lower)) return `${header}\n${helpTemplate(input.brandName)}`
  if (/^(thanks|thank you|thx|ok(ay)?|cool)\b/.test(lower)) return `${header}\nAnytime! Want a script, a caption, or a pre-flight check next?`

  if (/\b(onboard|client|website|design system)\b/.test(lower)) {
    return `${header}\nClient onboarding flow for "${input.brandName}":\n1. Share the client website URL to extract brand colors, typography, and tone.\n2. Open "Live Browser" (top-right) to connect LinkedIn, Instagram/Meta, or Slack via OAuth / 1-time human-handoff sign-in.\n3. Create a draft-first posting schedule (HITL approval stays ON by default).`
  }

  if (/\b(instagram|hook|hashtag)\b/.test(lower)) {
    return `${header}\nDrafted Instagram caption (hook <= 140 chars + 5 verified hashtags):\n\nStop shipping generic carousels — automate your brand's best-performing creative loops in minutes.\n\nBuilt inside ${input.brandName} with draft-first safety.\n\n#CreativeOps #SocialAutomation #GrowthSystems #BrandDesign #DangerLabs`
  }

  if (/\b(linkedin)\b/.test(lower)) {
    return `${header}\nDrafted LinkedIn post:\n\nMost teams waste 60% of creative time copying assets across tabs.\nHere is how ${input.brandName} runs isolated per-brand sandboxes with human-in-the-loop approvals.\n\nFollow @DANGER.LABS\n#SocialMediaOps #MarketingAI #CreativeWorkflow`
  }

  if (/\b(29-?day|meta|schedule|pre-?flight)\b/.test(lower)) {
    return `${header}\nPre-Flight Schedule Check:\n• Meta Business Suite window: posts must be scheduled 20 minutes to 29 days ahead.\n• Hashtag guard: 3–5 hashtags required (5 exact on Instagram).\n• Duplicate guard: caption verified unique against workspace history.`
  }

  if (/\b(qubo|budget|ad|cpa|3-2-2)\b/.test(lower)) {
    return `${header}\nPaper-Trade Ad Plan ($100/day cap, ±15% max shift, >2x hourly burn circuit breaker):\n• 50% Proven Winner DCT (3 creatives × 2 primary texts × 2 headlines)\n• 30% Challenger Hook Test\n• 20% Retargeting Warm Engagers\n(Queued in Paper-Trade HITL mode — no live spend without approval.)`
  }

  return `${header}\nUnderstood: "${raw.slice(0, 140)}".\n• Ready in "${input.brandName}" (${input.mode} mode).\n• Tip: Click the Key icon in the header to add a free Gemini API key, pick Instant Local (WebLLM) on WebGPU browsers, or run \`pnpm backend\` locally for full SQLite + automation execution.`
}
