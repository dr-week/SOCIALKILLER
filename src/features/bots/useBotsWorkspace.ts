import { computed, ref, watch } from 'vue'
import { BOT_ROSTER, type BotMode, type BotStatus } from './bot-roster'
import type { BotToolCall } from './BotToolCard.vue'

export interface BotMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  provider?: string
  tool?: BotToolCall
}

const STORAGE_PREFIX = 'socialkiller_bots_v1_'

export function useBotsWorkspace() {
  const activeBotId = ref(BOT_ROSTER[0].id)
  const mode = ref<BotMode>('Auto')
  const status = ref<BotStatus>('idle')
  const input = ref('')
  const artifactOpen = ref(false)
  const artifactContent = ref('')
  const historyMap = ref<Record<string, BotMessage[]>>({})

  const activeBot = computed(() => BOT_ROSTER.find(b => b.id === activeBotId.value) || BOT_ROSTER[0])
  const messages = computed(() => {
    const list = historyMap.value[activeBotId.value]
    if (list) return list
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + activeBotId.value)
      historyMap.value[activeBotId.value] = saved ? JSON.parse(saved) : []
    } catch { historyMap.value[activeBotId.value] = [] }
    return historyMap.value[activeBotId.value]
  })

  watch(() => historyMap.value[activeBotId.value], (val) => {
    if (!val) return
    try { localStorage.setItem(STORAGE_PREFIX + activeBotId.value, JSON.stringify(val.slice(-40))) } catch {}
  }, { deep: true })

  function selectBot(id: string) { activeBotId.value = id; status.value = 'idle' }
  function clearChat() { historyMap.value[activeBotId.value] = []; artifactContent.value = ''; artifactOpen.value = false }
  function openArtifact(text: string) { artifactContent.value = text; artifactOpen.value = true }
  function decideTool(msg: BotMessage, state: 'approved' | 'rejected') { if (msg.tool) msg.tool.approvalState = state }

  async function send(promptText?: string) {
    const text = (promptText ?? input.value).trim()
    if (!text || status.value === 'thinking' || status.value === 'working') return
    if (!promptText) input.value = ''

    const list = messages.value
    list.push({ id: `u_${Date.now()}`, role: 'user', text })
    status.value = 'thinking'

    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `[${activeBot.value.id}|${mode.value}] ${text}`, persona: activeBot.value.id }),
      })
      if (!res.ok) throw new Error('offline')
      const data = await res.json()
      const reply = data.reply || data.text || 'Completed.'
      list.push({
        id: `a_${Date.now()}`, role: 'assistant', text: reply, provider: data.provider || 'ai-router',
        tool: { title: `${activeBot.value.name} · ${mode.value}`, detail: `Executed with guardrails (${mode.value} mode).`, status: 'done', requiresApproval: /schedule|publish|budget|scale/i.test(text), approvalState: 'pending' },
      })
      if (reply.length > 180) openArtifact(reply)
      status.value = 'done'
    } catch {
      const fallback = `[Demo Mode · ${activeBot.value.name} (${mode.value})]\nProposed plan for "${text}":\n1. Validate against danger.labs voice & 29-day Meta rules.\n2. Stage output in Artifact Pane for HITL approval.`
      list.push({
        id: `a_${Date.now()}`, role: 'assistant', text: fallback, provider: 'offline-demo',
        tool: { title: 'Pre-Flight & HITL Gate', detail: 'Requires approval before external mutation.', status: 'waiting', requiresApproval: true, approvalState: 'pending' },
      })
      openArtifact(fallback)
      status.value = 'waiting'
    }
  }

  return { bots: BOT_ROSTER, activeBotId, activeBot, mode, status, input, messages, artifactOpen, artifactContent, selectBot, clearChat, openArtifact, decideTool, send }
}
