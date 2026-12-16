import { computed, ref, watch } from 'vue'
import {
  DEFAULT_BOTS, type BotChatThread, type BotColorToken, type BotIconKey,
  type BotMode, type BotProfile, type BotReportItem, type BotStatus, type ChatAttachment
} from './bot-roster'
import { readRuntime, RUNTIME_KEY, type BotRuntime } from './bot-runtime'
import { useChatStateMachine } from './chat-state-machine'
import { useHitlGate } from './hitl-gate'
import { readBrandJson, writeBrandJson } from './brand-namespace'
import { createTurnBatcher } from './turn-batcher'
import { runTurn } from './bot-turn'

const BOTS_KEY = 'sk_bots_custom_v2'
const THREADS_KEY = 'sk_bots_threads_v2'
const REPORTS_KEY = 'sk_bots_reports_v2'
const DRAWER_W_KEY = 'sk_bots_drawer_w'

export function useBotsWorkspace(brandId = 'default', brandName = 'Brand', userId = 'local-guest') {
  const bots = ref<BotProfile[]>(readBrandJson(BOTS_KEY, brandId, DEFAULT_BOTS, userId))
  const threads = ref<BotChatThread[]>(readBrandJson(THREADS_KEY, brandId, [], userId))
  const reports = ref<BotReportItem[]>(readBrandJson(REPORTS_KEY, brandId, [], userId))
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

  watch(bots, v => { writeBrandJson(BOTS_KEY, brandId, v, userId) }, { deep: true })
  watch(threads, v => { writeBrandJson(THREADS_KEY, brandId, v.slice(0, 30), userId) }, { deep: true })
  watch(reports, v => { writeBrandJson(REPORTS_KEY, brandId, v.slice(0, 20), userId) }, { deep: true })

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

  const hitl = useHitlGate()
  const viewportOpen = ref(false)
  const batcher = createTurnBatcher(async (joined) => {
    const thread = batchThread
    if (!thread) return
    status.value = 'thinking'
    if (/\b(open browser|live browser|inspect screen|log ?in|sign ?in)\b/i.test(joined)) viewportOpen.value = true
    await runTurn({ thread, text: joined, bot: activeBot.value, userId, brandId, brandName, mode: mode.value, runtime: runtime.value, machine, hitl, reports })
    status.value = 'done'; machine.setPhase('idle')
  })
  let batchThread: BotChatThread | null = null

  /** Adds the user message instantly; replies are batched so rapid messages cost one call. */
  function send(promptText?: string) {
    const text = (promptText ?? input.value).trim()
    if ((!text && !attachments.value.length) || status.value === 'thinking') return
    if (!promptText) input.value = ''
    let thread = activeThread.value
    if (!thread) {
      thread = { id: `th_${Date.now()}`, botId: activeBot.value.id, title: text.slice(0, 36) || 'Attachment', updatedAt: new Date().toISOString(), messages: [] }
      threads.value.unshift(thread); activeThreadId.value = thread.id
    }
    thread.messages.push({ id: `u_${Date.now()}`, role: 'user', text: text || '(attached files)', attachments: [...attachments.value] })
    attachments.value = []
    batchThread = thread
    status.value = 'waiting'
    batcher.push(text || '(attached files)')
  }

  function renameThread(id: string, title: string) { const t = threads.value.find(x => x.id === id); if (t && title.trim()) t.title = title.trim() }
  function deleteThread(id: string) {
    threads.value = threads.value.filter(t => t.id !== id)
    if (activeThreadId.value === id) activeThreadId.value = null
  }

  function stop() { batcher.cancel(); hitl.rejectAction(); machine.stop(); status.value = 'done' }

  function setDrawerWidth(w: number) {
    drawerWidth.value = Math.min(380, Math.max(220, Math.round(w)))
    try { localStorage.setItem(DRAWER_W_KEY, String(drawerWidth.value)) } catch {}
  }
  function resetDrawerWidth() { setDrawerWidth(260) }

  return { bots, threads, reports, activeBotId, activeBot, activeThreadId, drawerOpen, drawerWidth, viewportOpen, hitl, showCreateModal, editingBot, mode, status, runtime, stop, renameThread, deleteThread, input, attachments, isRecording, messages, selectBot, newChat, selectThread, openReport, openCreateBot, openEditBot, saveBot, duplicateBot, deleteBot, setDrawerWidth, resetDrawerWidth, addFiles, removeAttachment, toggleRecording, send }
}
