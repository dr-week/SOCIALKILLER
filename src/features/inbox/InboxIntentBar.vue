<script setup lang="ts">
import { UserPlus } from 'lucide-vue-next'
import type { InboxIntent } from './intent-classifier'

defineProps<{ intent: InboxIntent; converted?: boolean }>()
const emit = defineEmits<{ (e: 'convert'): void }>()
</script>

<template>
  <div class="inbox-intent-bar">
    <span class="inbox-intent-badge">{{ intent }}</span>
    <button type="button" class="ui-btn ui-btn--ghost" :disabled="converted" @click="emit('convert')">
      <UserPlus :size="13" /> {{ converted ? 'Lead Added' : 'Convert to Lead' }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.inbox-intent-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.inbox-intent-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: rgba(255, 173, 104, 0.16);
  color: #ffad68;
}
</style>
