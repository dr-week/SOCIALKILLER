import { computed, ref, watch } from 'vue'
import {
  DEFAULT_BOTS, type BotChatThread, type BotColorToken, type BotIconKey,
  type BotMode, type BotProfile, type BotReportItem, type BotStatus, type ChatAttachment
} from './bot-roster'
import { readRuntime, runReply, RUNTIME_KEY, type BotRuntime } from './bot-runtime'
import { useChatStateMachine } from './chat-state-machine'

const BOTS_KEY = 'sk_bots_custom_v2'
const THREADS_KEY = 'sk_bots_threads_v2'
const REPORTS_KEY = 'sk_bots_reports_v2'
const DRAWER_W_KEY = 'sk_bots_drawer_w'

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
  const drawerWidth = ref(Math.min(380, Math.max(220, Number(localStorage.getItem(DRAWER_W_KEY)) || 260)))
  const showCreateModal = ref(false)
  const editingBot = ref<BotProfile | null>(null)
  const mode = ref<BotMode>('Auto')
  const status = ref<BotStatus>('idle')
  const input = ref('')
  const attachments = ref<ChatAttachment[]>([])
  const isRecording = ref(false)
  let recognition: any = null
  const runtime = ref<BotRuntime>(readRuntime())
  const machine = useChatStateMachine()
  watch(runtime, v => { try { localStorage.setItem(RUNTIME_KEY, v) } catch {} })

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
  function openCreateBot() { editingBot.value = null; showCreateModal.value = true }
  function openEditBot(bot: BotProfile) { editingBot.value = bot; showCreateModal.value = true }

  function saveBot(name: string, icon: BotIconKey, color: BotColorToken, instructions = '') {
    if (editingBot.value) {
      const target = bots.value.find(b => b.id === editingBot.value?.id)
      if (target) { target.name = name; target.icon = icon; target.color = color; target.instructions = instructions }
    } else {
      const id = `bot_${Date.now()}`
      bots.value.push({ id, name, role: 'Custom Agent', icon, color, instructions, starters: [`Help me automate tasks as ${name}`] })
      activeBotId.value = id; activeThreadId.value = null
    }
    editingBot.value = null; showCreateModal.value = false
  }

  function duplicateBot(bot: BotProfile) {
    const id = `bot_${Date.now()}`
    bots.value.push({ ...bot, id, name: `${bot.name} Copy`, starters: [...bot.starters] })
  }

  function deleteBot(id: string) {
    if (bots.value.length <= 1) return
    bots.value = bots.value.filter(b => b.id !== id)
    if (activeBotId.value === id) { activeBotId.value = bots.value[0].id; activeThreadId.value = null }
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
    const signal = machine.beginTurn()
    const reply = { id: `a_${Date.now()}`, role: 'assistant' as const, text: '', provider: runtime.value as string }
    try {
      const r = await runReply({
        runtime: runtime.value, botId: activeBot.value.id, mode: mode.value,
        system: activeBot.value.instructions || '', text, signal,
        onToken: t => { if (!reply.text) thread!.messages.push(reply); reply.text = t; machine.setPhase('streaming') },
      })
      if (!thread.messages.includes(reply)) thread.messages.push(reply)
      reply.text = r.text; reply.provider = r.provider
      if (r.text.length > 160) reports.value.unshift({ id: `rep_${Date.now()}`, botId: activeBot.value.id, title: thread.title, content: r.text, createdAt: new Date().toISOString() })
    } catch {
      if (signal.aborted) { if (!thread.messages.includes(reply)) thread.messages.push({ ...reply, text: '(stopped)' }) }
      else {
        if (!thread.messages.includes(reply)) thread.messages.push(reply)
        reply.provider = 'offline-demo'
        reply.text = `[Demo Mode · ${activeBot.value.name} (${mode.value})]\nReady to execute "${text}". Connect your local backend or pick Instant Local (WebLLM).`
      }
    } finally { status.value = 'done'; machine.setPhase('idle') }
  }

  function stop() { machine.stop(); status.value = 'done' }

  function setDrawerWidth(w: number) {
    drawerWidth.value = Math.min(380, Math.max(220, Math.round(w)))
    try { localStorage.setItem(DRAWER_W_KEY, String(drawerWidth.value)) } catch {}
  }
  function resetDrawerWidth() { setDrawerWidth(260) }

  return { bots, threads, reports, activeBotId, activeBot, activeThreadId, drawerOpen, drawerWidth, showCreateModal, editingBot, mode, status, runtime, stop, input, attachments, isRecording, messages, selectBot, newChat, selectThread, openReport, openCreateBot, openEditBot, saveBot, duplicateBot, deleteBot, setDrawerWidth, resetDrawerWidth, addFiles, removeAttachment, toggleRecording, send }
}
