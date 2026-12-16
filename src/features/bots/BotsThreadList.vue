<template>
  <div class="bots-list">
    <div
      v-for="t in threads"
      :key="t.id"
      class="bots-row-wrap"
      :class="{ 'is-active': t.id === activeThreadId }"
      :style="{ '--bot-color': colorFor(t.botId) }"
    >
      <div v-if="editingId === t.id" class="bots-row-main">
        <span class="bot-color-dot"></span>
        <input
          v-model="draftTitle"
          class="bots-thread-input"
          aria-label="Rename chat"
          @keydown.enter.prevent="commitRename(t.id)"
          @keydown.esc.prevent="editingId = null"
          @blur="commitRename(t.id)"
        />
      </div>
      <button v-else type="button" class="bots-row-main" @click="$emit('select', t)">
        <span class="bot-color-dot"></span>
        <span class="bots-row-label">{{ t.title }}</span>
      </button>

      <template v-if="editingId !== t.id">
        <button
          type="button"
          class="bots-more-btn"
          :aria-label="`Rename ${t.title}`"
          title="Rename chat"
          @click.stop="startRename(t)"
        >
          <Pencil :size="12" />
        </button>
        <button
          type="button"
          class="bots-more-btn"
          :class="{ 'is-danger': confirmId === t.id }"
          :aria-label="confirmId === t.id ? `Confirm delete ${t.title}` : `Delete ${t.title}`"
          :title="confirmId === t.id ? 'Click again to delete' : 'Delete chat'"
          @click.stop="onDeleteClick(t.id)"
        >
          <Trash2 :size="12" />
        </button>
      </template>
    </div>
    <p v-if="!threads.length" class="bots-drawer-empty">No recent chats yet</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { BOT_COLOR_HEX, type BotChatThread, type BotProfile } from './bot-roster'

const props = defineProps<{
  threads: BotChatThread[]
  bots: BotProfile[]
  activeThreadId: string | null
}>()

const emit = defineEmits<{
  (e: 'select', t: BotChatThread): void
  (e: 'rename', id: string, title: string): void
  (e: 'delete', id: string): void
}>()

const editingId = ref<string | null>(null)
const draftTitle = ref('')
const confirmId = ref<string | null>(null)

const colorFor = (botId: string) => BOT_COLOR_HEX[props.bots.find((b) => b.id === botId)?.color || 'slate']

function startRename(t: BotChatThread) {
  confirmId.value = null
  editingId.value = t.id
  draftTitle.value = t.title
}

function commitRename(id: string) {
  if (editingId.value !== id) return
  const trimmed = draftTitle.value.trim()
  editingId.value = null
  if (trimmed) emit('rename', id, trimmed)
}

function onDeleteClick(id: string) {
  if (confirmId.value === id) {
    confirmId.value = null
    emit('delete', id)
  } else {
    confirmId.value = id
  }
}
</script>
