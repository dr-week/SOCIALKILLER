<script setup lang="ts">
import { reactive } from 'vue'
import { Plus } from 'lucide-vue-next'
import type { TriggerAction } from './triggers-store'

const emit = defineEmits<{
  (e: 'save', payload: { keyword: string; action: TriggerAction; replyTemplate: string; enabled: boolean }): void
}>()

const form = reactive<{ keyword: string; action: TriggerAction; replyTemplate: string }>({
  keyword: '',
  action: 'dm_reply',
  replyTemplate: '',
})

function submit() {
  if (!form.keyword.trim()) return
  emit('save', {
    keyword: form.keyword.trim().toUpperCase(),
    action: form.action,
    replyTemplate: form.replyTemplate.trim() || 'Thanks! Sending details shortly.',
    enabled: true,
  })
  form.keyword = ''
  form.replyTemplate = ''
}
</script>

<template>
  <form class="trigger-editor" @submit.prevent="submit">
    <input
      v-model="form.keyword"
      class="trigger-input"
      placeholder="Keyword (e.g. PRICE)"
      aria-label="Trigger keyword"
      maxlength="32"
      required
    />
    <select v-model="form.action" class="trigger-input" aria-label="Trigger action">
      <option value="dm_reply">DM Reply</option>
      <option value="create_lead">Create Lead</option>
      <option value="send_link">Send Link</option>
    </select>
    <input
      v-model="form.replyTemplate"
      class="trigger-input"
      placeholder="Auto-reply template"
      aria-label="Reply template"
      maxlength="300"
    />
    <button type="submit" class="ui-btn ui-btn--primary">
      <Plus :size="14" /> Add Trigger
    </button>
  </form>
</template>
