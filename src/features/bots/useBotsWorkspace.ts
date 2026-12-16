import { computed, ref, watch } from 'vue'
import {
  DEFAULT_BOTS, type BotChatThread, type BotColorToken, type BotIconKey,
  type BotMode, type BotProfile, type BotReportItem, type BotStatus, type ChatAttachment
} from './bot-roster'

const BOTS_KEY = 'sk_bots_custom_v2'
const THREADS_KEY = 'sk_bots_threads_v2'
const REPORTS_KEY = 'sk_bots_reports_v2'

function readJson<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback } catch { return fallback }
}

export function useBotsWorkspace() {
  const bots = ref<BotProfile[]>(readJson(BOTS_KEY, DEFAULT_BOTS))
  const threads = ref<BotChatThread[]>(readJson(THREADS_KEY, []))
  const reports = ref<BotReportItem[]>(readJson(REPORTS_KEY, []))
  const activeBotId = ref(bots.value[0]?.id || DEFAULT_BOTS[0].id)
  const activeThreadId = ref<string | null>(threads.value[0]?.id || null)
  const drawerOpen = ref(true)
  const showCreateModal = ref(false)
  const mode = ref<BotMode>('Auto')
  const status = ref<BotStatus>('idle')
  const input = ref('')
  const attachments = ref<ChatAttachment[]>([])
  const isRecording = ref(false)
  let recognition: any = null

  watch(bots, v => { try { localStorage.setItem(BOTS_KEY, JSON.stringify(v)) } catch {} }, { deep: true })
  watch(threads, v => { try { localStorage.setItem(THREADS_KEY, JSON.stringify(v.slice(0, 30))) } catch {} }, { deep: true })
  watch(reports, v => { try { localStorage.setItem(REPORTS_KEY, JSON.stringify(v.slice(0, 20))) } catch {} }, { deep: true })

  const activeBot = computed(() => bots.value.find(b => b.id === activeBotId.value) || bots.value[0])
  const activeThread = computed(() => threads.value.find(t => t.id === activeThreadId.value) || null)
  const messages = computed(() => activeThread.value?.messages || [])

  function selectBot(id: string) { activeBotId.value = id; activeThreadId.value = null; status.value = 'idle' }
  function newChat() { activeThreadId.value = null; input.value = ''; attachments.value = []; status.value = 'idle' }
  function selectThread(t: BotChatThread) { activeBotId.value = t.botId; activeThreadId.value = t.id }
  function openReport(r: BotReportItem) {
    const t = threads.value.find(th => th.botId === r.botId)
    if (t) { activeBotId.value = t.botId; activeThreadId.value = t.id }
  }

  function createBot(name: string, icon: BotIconKey, color: BotColorToken) {
    const id = `bot_${Date.now()}`
    bots.value.push({ id, name, role: 'Custom Agent', icon, color, starters: [`Help me automate tasks as ${name}`] })
    activeBotId.value = id; activeThreadId.value = null; showCreateModal.value = false
  }

  function addFiles(files: FileList | null) {
    if (!files) return
    for (const f of Array.from(files)) attachments.value.push({ id: `att_${Date.now()}_${f.name}`, name: f.name, size: f.size })
  }
  function removeAttachment(id: string) { attachments.value = attachments.value.filter(a => a.id !== id) }

  function toggleRecording() {
    if (isRecording.value) { recognition?.stop?.(); isRecording.value = false; return }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    isRecording.value = true
    if (SR) {
      recognition = new SR(); recognition.lang = 'en-US'; recognition.interimResults = false
      recognition.onresult = (e: any) => { input.value = `${input.value} ${e.results[0][0].transcript}`.trim() }
      recognition.onend = () => { isRecording.value = false }
      recognition.start()
    }
  }

  async function send(promptText?: string) {
    const text = (promptText ?? input.value).trim()
    if ((!text && !attachments.value.length) || status.value === 'thinking') return
    if (!promptText) input.value = ''
    let thread = activeThread.value
    if (!thread) {
      thread = { id: `th_${Date.now()}`, botId: activeBot.value.id, title: text.slice(0, 36) || 'Attachment', updatedAt: new Date().toISOString(), messages: [] }
      threads.value.unshift(thread); activeThreadId.value = thread.id
    }
    thread.messages.push({ id: `u_${Date.now()}`, role: 'user', text: text || '(attached files)', attachments: [...attachments.value] })
    attachments.value = []; status.value = 'thinking'
    try {
      const res = await fetch('/api/assistant/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `[${activeBot.value.id}|${mode.value}] ${text}`, persona: activeBot.value.id }) })
      if (!res.ok) throw new Error('offline')
      const data = await res.json()
      const reply = data.reply || data.text || 'Done.'
      thread.messages.push({ id: `a_${Date.now()}`, role: 'assistant', text: reply, provider: data.provider || 'ai-router' })
      if (reply.length > 160) reports.value.unshift({ id: `rep_${Date.now()}`, botId: activeBot.value.id, title: thread.title, content: reply, createdAt: new Date().toISOString() })
    } catch {
      const reply = `[Demo Mode · ${activeBot.value.name} (${mode.value})]\nReady to execute "${text}". Connect your local backend for live Ollama/Gemini responses.`
      thread.messages.push({ id: `a_${Date.now()}`, role: 'assistant', text: reply, provider: 'offline-demo' })
    } finally { status.value = 'done' }
  }

  return { bots, threads, reports, activeBotId, activeBot, activeThreadId, drawerOpen, showCreateModal, mode, status, input, attachments, isRecording, messages, selectBot, newChat, selectThread, openReport, createBot, addFiles, removeAttachment, toggleRecording, send }
}
