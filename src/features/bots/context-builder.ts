import type { BotMessage, BotProfile } from './bot-roster'

export const MAX_HISTORY_TURNS = 8

/** Compact context: bot rules + brand name + last N turns. Never sends all history. */
export function buildContext(bot: BotProfile, brandName: string, messages: BotMessage[]) {
  const system = [
    `You are ${bot.name} (${bot.role}), a concise social-media assistant for the brand "${brandName}".`,
    bot.instructions || '',
  ].filter(Boolean).join(' ')
  const history = messages
    .slice(-MAX_HISTORY_TURNS)
    .map(m => ({ role: m.role, content: m.text }))
  return { system, history }
}
