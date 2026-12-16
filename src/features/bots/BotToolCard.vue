<template>
  <div class="bot-tool-card">
    <button type="button" class="bot-tool-head" @click="open = !open">
      <span>{{ tool.title }}</span>
      <span class="bot-pill">{{ tool.status }} · {{ open ? 'Hide' : 'Inspect' }}</span>
    </button>
    <div v-if="open" class="bot-tool-body">
      <p>{{ tool.detail }}</p>
      <div v-if="tool.requiresApproval && tool.approvalState === 'pending'" class="bot-hitl-actions">
        <button type="button" class="bot-btn-primary" @click="$emit('decide', 'approved')">Approve</button>
        <button type="button" class="bot-btn-ghost" @click="$emit('decide', 'rejected')">Reject</button>
      </div>
      <span v-else-if="tool.approvalState" class="bot-pill">Decision: {{ tool.approvalState }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

export interface BotToolCall {
  title: string
  detail: string
  status: string
  requiresApproval?: boolean
  approvalState?: 'pending' | 'approved' | 'rejected'
}

defineProps<{ tool: BotToolCall }>()
defineEmits<{ (e: 'decide', state: 'approved' | 'rejected'): void }>()
const open = ref(false)
</script>
