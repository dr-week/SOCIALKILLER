<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { CheckCheck, Download, Trash2 } from 'lucide-vue-next'
import { clearQueue, exportQueueJson, readQueue, type QueuedDraft } from './local-queue'

const props = defineProps<{ refreshKey: number }>()
const emit = defineEmits<{ (e: 'preflight', text: string): void }>()

const items = ref<QueuedDraft[]>([])
const statusMsg = ref('')

function reload() { items.value = readQueue() }

function downloadJson() {
  const blob = new Blob([exportQueueJson()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `socialkiller-drafts-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

async function syncOnline() {
  if (!items.value.length) return
  try {
    const res = await fetch('/api/bots/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: `Sync ${items.value.length} queued drafts`, drafts: items.value }),
    })
    statusMsg.value = res.ok ? 'Synced to backend.' : 'Backend offline — kept in browser.'
  } catch { statusMsg.value = 'Backend offline — kept in browser.' }
}

function clearAll() { clearQueue(); reload(); statusMsg.value = '' }

watch(() => props.refreshKey, reload)
onMounted(reload)
</script>

<template>
  <div v-if="items.length" class="bot-queue-bar">
    <span class="bot-queue-count">Queued Drafts ({{ items.length }})</span>
    <button type="button" class="bots-top-pill" @click="emit('preflight', `pre-flight: ${items[0]?.text || ''}`)">
      <CheckCheck :size="12" /> <span>Pre-Flight Latest</span>
    </button>
    <button type="button" class="bots-top-pill" @click="downloadJson">
      <Download :size="12" /> <span>Export JSON</span>
    </button>
    <button type="button" class="bots-top-pill" @click="syncOnline">Sync</button>
    <button type="button" class="bots-top-pill" title="Clear local queue" @click="clearAll">
      <Trash2 :size="12" />
    </button>
    <small v-if="statusMsg" class="bot-queue-msg">{{ statusMsg }}</small>
  </div>
</template>

<style scoped lang="scss">
.bot-queue-bar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
  padding: 8px 16px; border-top: 1px solid var(--line); background: var(--surface); font-size: 11px;
}
.bot-queue-count { font-weight: 700; color: var(--accent-primary, #ff6b4a); }
.bot-queue-msg { color: var(--muted); }
</style>
