/** Deterministic Demo Mode templates (no AI): scripts, captions, help. Voice guard: 5 IG hashtags. */
export function topicOf(text: string): string {
  const m = text.match(/\b(?:about|on|for|regarding)\s+(.{2,60}?)(?:[.?!]|$)/i)
  return (m?.[1] || 'your product').trim()
}

export function scriptTemplate(topic: string, brand: string): string {
  return `Short video script — "${topic}" (${brand})\n\nHOOK (0-3s): Nobody tells you this about ${topic}.\nBODY (3-20s):\n• Point 1: the common mistake with ${topic}\n• Point 2: the simple fix that takes under a minute\n• Point 3: one quick proof or example\nCTA (20-25s): Save this and follow for more on ${topic}.\n\n(Offline template — connect the backend or a Gemini key for a tailored script.)`
}

export function captionTemplate(topic: string, brand: string): string {
  return `Caption draft — ${topic}\n\nStop scrolling: here's the simplest way to get more from ${topic}.\n\nBuilt with ${brand}. Draft-first, approved by you.\n\n#Growth #Marketing #Creative #Brand #Content`
}

export function helpTemplate(brand: string): string {
  return `In Demo Mode I can, inside "${brand}":\n• Chat and answer basic questions\n• Write a short-video script ("write a script about coffee")\n• Draft an Instagram or LinkedIn caption\n• Run a pre-flight schedule check or outline an ad plan\nFor live AI replies, add a free Gemini key or run \`pnpm backend\`.`
}
