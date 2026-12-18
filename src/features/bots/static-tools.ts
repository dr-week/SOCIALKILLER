/** Backend-free bot tools for static GitHub Pages. Draft-first: nothing is published. */
import { queueDraft, readQueue } from './local-queue'
import { captionTemplate, scriptTemplate, topicOf } from './offline-templates'

export function preflightCheck(draft: string): string {
  const tags = (draft.match(/#\w+/g) || []).length
  const checks = [
    [draft.length > 0 && draft.length <= 2200, `Length ${draft.length}/2200`],
    [tags >= 3 && tags <= 5, `Hashtags ${tags} (need 3-5; Instagram exactly 5)`],
    [!/guaranteed|no hidden costs|100% safe/i.test(draft), 'No risky claims'],
  ] as const
  const ok = checks.every(([pass]) => pass)
  return `Pre-Flight: ${ok ? 'PASS' : 'NEEDS FIXES'}\n${checks.map(([p, m]) => `${p ? '✓' : '✗'} ${m}`).join('\n')}\nSchedule window: 20 minutes to 29 days ahead.`
}

export function planWeek(topic: string): string {
  const days = ['Mon · Hook post', 'Tue · Short video', 'Wed · Tip carousel', 'Thu · Behind the scenes', 'Fri · Short video', 'Sat · Community question', 'Sun · Recap']
  return `7-day plan — ${topic}\n${days.map((d) => `• ${d} about ${topic}`).join('\n')}\nSlots: 09:00 and 18:00 local. All drafts need your approval.`
}

export function draftVariants(topic: string, brand: string): string {
  return `Variant A (curiosity hook)\n${scriptTemplate(topic, brand)}\n\nVariant B (caption)\n${captionTemplate(topic, brand)}`
}

/** Returns a result string if the message is a static tool request, else null. */
export function runStaticTool(text: string, brand: string): string | null {
  const lower = text.toLowerCase()
  if (/\bpre-?flight\b/.test(lower)) {
    const last = readQueue()[0]
    const draft = text.replace(/.*pre-?flight( check)?:?/i, '').trim() || last?.text || ''
    return draft ? preflightCheck(draft) : 'Pre-Flight needs a draft. Try: "pre-flight: <your caption #a #b #c>" or queue one first.'
  }
  if (/\b(plan|schedule)\b.*\b(week|7)/.test(lower)) return planWeek(topicOf(text))
  if (/\b(variants?|a\/b|ab test)\b/.test(lower)) return draftVariants(topicOf(text), brand)
  if (/\b(queue|save)\b.*\b(draft|post|caption)\b/.test(lower)) {
    const body = text.replace(/^.*?:/, '').trim()
    const item = queueDraft(body.length > 10 ? body : captionTemplate(topicOf(text), brand))
    return `Queued locally as ${item.id} (pending approval). ${readQueue().length} draft(s) in your browser queue. Nothing was published.`
  }
  return null
}
