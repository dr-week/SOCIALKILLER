import type { Ref } from 'vue'
import type { BotChatThread, BotProfile, BotReportItem } from './bot-roster'
import { runReply, type BotRuntime } from './bot-runtime'
import { buildContext } from './context-builder'
import { buildConversationalOfflineReply } from './bot-offline-responder'
import { runStaticTool } from './static-tools'
import type { useChatStateMachine } from './chat-state-machine'
import type { useHitlGate } from './hitl-gate'

export interface TurnOptions {
  thread: BotChatThread
  text: string
  bot: BotProfile
  userId: string
  brandId: string
  brandName: string
  mode: string
  runtime: BotRuntime
  machine: ReturnType<typeof useChatStateMachine>
  hitl: ReturnType<typeof useHitlGate>
  reports: Ref<BotReportItem[]>
}

/** One model call for the (possibly batched) user text; supports HITL approval & conversational offline mode. */
export async function runTurn(o: TurnOptions): Promise<void> {
  const { thread, bot, machine, hitl } = o
  const signal = machine.beginTurn()
  const { system, history } = buildContext(bot, o.brandName, thread.messages.slice(0, -1))
  const reply = { id: `a_${Date.now()}`, role: 'assistant' as const, text: '', provider: o.runtime as string }
  const attach = () => { if (!thread.messages.includes(reply)) thread.messages.push(reply) }
  try {
    let r = await runReply({
      runtime: o.runtime, userId: o.userId, brandId: o.brandId, brandName: o.brandName,
      botId: bot.id, mode: o.mode, system, history, text: o.text, signal,
      onToken: (t) => { attach(); reply.text = t; machine.setPhase('streaming') },
    })

    if (r.status === 'waiting_approval' && r.pendingApproval) {
      machine.setPhase('waiting_approval')
      const approved = await hitl.requestApproval(r.pendingApproval.toolName, r.pendingApproval.args)
      if (!approved) {
        attach()
        reply.provider = 'hitl-gate'
        reply.text = `Action "${r.pendingApproval.toolName}" rejected by operator. Sandbox "${o.brandName}" unchanged.`
        return
      }
      r = await runReply({
        runtime: o.runtime, userId: o.userId, brandId: o.brandId, brandName: o.brandName,
        botId: bot.id, mode: o.mode, system, history, text: o.text,
        approvedTool: r.pendingApproval.toolName, signal,
        onToken: (t) => { attach(); reply.text = t; machine.setPhase('streaming') },
      })
    }

    attach()
    reply.text = r.text
    reply.provider = r.provider
    if (r.text.length > 160) {
      o.reports.value.unshift({
        id: `rep_${Date.now()}`, botId: bot.id, title: thread.title,
        content: r.text, createdAt: new Date().toISOString(),
      })
    }
  } catch {
    attach()
    if (signal.aborted) { reply.text = reply.text || '(stopped)'; return }
    reply.provider = 'offline-conversational'
    reply.text = runStaticTool(o.text, o.brandName) ?? buildConversationalOfflineReply({
      text: o.text, botName: bot.name, botRole: bot.role, brandName: o.brandName, mode: o.mode,
    })
  } finally {
    thread.updatedAt = new Date().toISOString()
  }
}
