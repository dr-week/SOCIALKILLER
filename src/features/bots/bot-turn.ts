import type { Ref } from 'vue'
import type { BotChatThread, BotProfile, BotReportItem } from './bot-roster'
import { runReply, type BotRuntime } from './bot-runtime'
import { buildContext } from './context-builder'
import type { useChatStateMachine } from './chat-state-machine'

export interface TurnOptions {
  thread: BotChatThread
  text: string
  bot: BotProfile
  brandName: string
  mode: string
  runtime: BotRuntime
  machine: ReturnType<typeof useChatStateMachine>
  reports: Ref<BotReportItem[]>
}

/** One model call for the (possibly batched) user text; streams into the thread. */
export async function runTurn(o: TurnOptions): Promise<void> {
  const { thread, bot, machine } = o
  const signal = machine.beginTurn()
  const { system, history } = buildContext(bot, o.brandName, thread.messages.slice(0, -1))
  const reply = { id: `a_${Date.now()}`, role: 'assistant' as const, text: '', provider: o.runtime as string }
  const attach = () => { if (!thread.messages.includes(reply)) thread.messages.push(reply) }
  try {
    const r = await runReply({
      runtime: o.runtime, botId: bot.id, mode: o.mode, system, history, text: o.text, signal,
      onToken: t => { attach(); reply.text = t; machine.setPhase('streaming') },
    })
    attach(); reply.text = r.text; reply.provider = r.provider
    if (r.text.length > 160) o.reports.value.unshift({ id: `rep_${Date.now()}`, botId: bot.id, title: thread.title, content: r.text, createdAt: new Date().toISOString() })
  } catch {
    attach()
    if (signal.aborted) { reply.text = reply.text || '(stopped)'; return }
    reply.provider = 'offline-demo'
    reply.text = `[Demo Mode · ${bot.name} (${o.mode})]\nReady to execute "${o.text}". Connect your local backend or pick Instant Local (WebLLM).`
  } finally { thread.updatedAt = new Date().toISOString() }
}
