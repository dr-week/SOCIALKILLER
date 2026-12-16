<template>
  <div v-if="pending" class="bot-approval-card" role="alertdialog" aria-label="Action requires human approval">
    <div class="bot-approval-head">
      <ShieldAlert :size="15" />
      <strong>Approval Required · {{ pending.toolName }}</strong>
    </div>
    <p class="bot-approval-body">
      Sandbox safety gate paused this mutation. Review parameters before allowing execution:
      <code>{{ summary }}</code>
    </p>
    <div class="bot-approval-actions">
      <button type="button" class="bots-top-pill is-approve" @click="$emit('approve')">
        <Check :size="13" />
        <span>Approve &amp; Run</span>
      </button>
      <button type="button" class="bots-top-pill is-reject" @click="$emit('reject')">
        <X :size="13" />
        <span>Reject</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check, ShieldAlert, X } from 'lucide-vue-next'
import type { PendingApproval } from './hitl-gate'

const props = defineProps<{ pending: PendingApproval | null }>()
defineEmits<{ (e: 'approve'): void; (e: 'reject'): void }>()

const summary = computed(() => {
  if (!props.pending) return ''
  try {
    return JSON.stringify(props.pending.args).slice(0, 180)
  } catch {
    return props.pending.toolName
  }
})
</script>

<style scoped>
.bot-approval-card { margin: 0 auto 8px; width: 100%; max-width: 48rem; padding: 12px 14px; border-radius: 14px; border: 1px solid rgba(245,158,11,.45); background: rgba(245,158,11,.08); display: grid; gap: 8px; }
.bot-approval-head { display: flex; align-items: center; gap: 8px; color: #fbbf24; font-size: 12.5px; }
.bot-approval-body { margin: 0; font-size: 12px; opacity: .88; display: grid; gap: 4px; }
.bot-approval-body code { padding: 4px 6px; border-radius: 6px; background: rgba(0,0,0,.28); font-size: 11px; overflow-wrap: anywhere; }
.bot-approval-actions { display: flex; gap: 8px; }
.is-approve { border-color: rgba(52,211,153,.45); color: #34d399; }
.is-reject { border-color: rgba(255,123,136,.45); color: #ff7b88; }
</style>
