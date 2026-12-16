<template>
  <div class="bots-composer-wrap">
    <div v-if="attachments.length" class="bots-attachments">
      <span v-for="att in attachments" :key="att.id" class="bots-att-chip">
        <span>{{ att.name }}</span>
        <button type="button" aria-label="Remove attachment" @click="$emit('removeAttachment', att.id)">×</button>
      </span>
    </div>

    <form class="bots-composer" @submit.prevent="submit">
      <input ref="fileInput" type="file" multiple class="visually-hidden" @change="onFiles" />
      <button type="button" class="bots-icon-btn" aria-label="Attach files" @click="fileInput?.click()">
        <Plus :size="17" />
      </button>

      <textarea
        ref="textareaRef"
        :value="modelValue"
        rows="1"
        placeholder="Message bot... (Enter to send, Shift+Enter for newline)"
        @input="onInput"
        @keydown="onKeydown"
      ></textarea>

      <button
        type="button"
        class="bots-icon-btn"
        :class="{ 'is-recording': isRecording }"
        :aria-label="isRecording ? 'Stop recording' : 'Voice input'"
        @click="$emit('toggleRecording')"
      >
        <Square v-if="isRecording" :size="14" />
        <Mic v-else :size="16" />
      </button>

      <button
        type="submit"
        class="bots-btn-send"
        aria-label="Send message"
        :disabled="loading || (!modelValue.trim() && !attachments.length)"
      >
        <ArrowUp :size="16" />
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { ArrowUp, Mic, Plus, Square } from 'lucide-vue-next'
import type { ChatAttachment } from './bot-roster'

const props = defineProps<{
  modelValue: string
  attachments: ChatAttachment[]
  isRecording: boolean
  loading: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
  (e: 'send'): void
  (e: 'addFiles', files: FileList | null): void
  (e: 'removeAttachment', id: string): void
  (e: 'toggleRecording'): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

function resize() {
  nextTick(() => {
    const el = textareaRef.value
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  })
}

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLTextAreaElement).value)
  resize()
}

function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  emit('addFiles', input.files)
  input.value = ''
}

function submit() {
  emit('send')
  nextTick(() => { if (textareaRef.value) textareaRef.value.style.height = 'auto' })
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    if (!props.loading) submit()
  }
}
</script>
