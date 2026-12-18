import { buildConversationalOfflineReply } from '../bots/bot-offline-responder'
import { runStaticTool } from '../bots/static-tools'
import { ref, watch } from 'vue'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  provider?: string
  validation?: { ok: boolean; summary: string }
}

const STORAGE_KEY = 'socialkiller_ai_chat_v1'
const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hey! I am your SOCIALKILLER AI Copilot. Ask me to draft danger.labs captions, audit ad budgets, or plan campaigns.',
  provider: 'system',
}

function loadSaved(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    return Array.isArray(parsed) && parsed.length ? parsed : [WELCOME]
  } catch { return [WELCOME] }
}

export function useAiChat() {
  const persona = ref<'copilot' | 'copywriter' | 'ad-buyer'>('copilot')
  const input = ref('')
  const loading = ref(false)
  const messages = ref<ChatMessage[]>(loadSaved())

  watch(messages, (val) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(val.slice(-40))) } catch {}
  }, { deep: true })

  function clearChat() {
    messages.value = [{ ...WELCOME, id: `w_${Date.now()}` }]
  }

  async function copyMessage(text: string) {
    try { await navigator.clipboard.writeText(text) } catch {}
  }

  function validateDraft(msg: ChatMessage) {
    const lines = msg.text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    const first = lines[0] || ''
    const tags = msg.text.match(/#[A-Za-z0-9_]+/g) || []
    const hookOk = Boolean(first && !first.startsWith('#') && first.length <= 140)
    const tagsOk = tags.length >= 3 && tags.length <= 5
    msg.validation = {
      ok: hookOk && tagsOk,
      summary: `${hookOk ? '✓ Hook OK' : '✗ Missing/long hook'} · ${tagsOk ? `✓ ${tags.length} hashtags` : `✗ ${tags.length} hashtags (need 3–5)`}`,
    }
  }

  async function send(promptText?: string) {
    const text = (promptText ?? input.value).trim()
    if (!text || loading.value) return
    if (!promptText) input.value = ''

    messages.value.push({ id: `u_${Date.now()}`, role: 'user', text })
    loading.value = true
    try {
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `[${persona.value}] ${text}`.slice(0, 2000) }),
      })
      if (!res.ok) throw new Error('offline')
      const data = await res.json()
      messages.value.push({ id: `a_${Date.now()}`, role: 'assistant', text: data.reply || data.text || 'Done.', provider: data.provider || 'ai-router' })
    } catch {
      messages.value.push({ id: `a_${Date.now()}`, role: 'assistant', text: runStaticTool(text, 'Demo') ?? buildConversationalOfflineReply({ text, botName: `Demo Mode · ${persona.value}`, botRole: persona.value, brandName: 'Demo', mode: 'demo' }), provider: 'offline-demo' })
    } finally { loading.value = false }
  }

  return { persona, input, loading, messages, send, clearChat, copyMessage, validateDraft }
}
