import { ref } from 'vue'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  provider?: string
}

export function useAiChat() {
  const persona = ref<'copilot' | 'copywriter' | 'ad-buyer'>('copilot')
  const input = ref('')
  const loading = ref(false)
  const messages = ref<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hey! I am your SOCIALKILLER AI Copilot. Ask me to draft danger.labs captions, audit ad budgets, or plan campaigns.',
      provider: 'system',
    },
  ])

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
        body: JSON.stringify({ message: `[${persona.value}] ${text}` }),
      })
      if (!res.ok) throw new Error('offline')
      const data = await res.json()
      messages.value.push({
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply || data.text || 'Done.',
        provider: data.provider || 'ai-router',
      })
    } catch {
      messages.value.push({
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: `[Demo Mode · ${persona.value}] Ready! Connect your local Node.js backend for live Ollama/Gemini responses.`,
        provider: 'offline-demo',
      })
    } finally {
      loading.value = false
    }
  }

  return { persona, input, loading, messages, send }
}
