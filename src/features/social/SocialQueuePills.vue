<script setup lang="ts">
import type { QueuePostStatus } from './queue-status-store'

defineProps<{ active: QueuePostStatus | 'all' }>()
const emit = defineEmits<{ (e: 'select', status: QueuePostStatus | 'all'): void }>()
const statuses: Array<QueuePostStatus | 'all'> = ['all', 'draft', 'scheduled', 'posted', 'failed']
</script>

<template>
  <div class="social-queue-pills" role="tablist" aria-label="Queue status filter">
    <button
      v-for="s in statuses"
      :key="s"
      type="button"
      class="ui-btn ui-btn--ghost"
      :class="{ 'is-active': active === s }"
      @click="emit('select', s)"
    >
      {{ s }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.social-queue-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.65rem;
}
.is-active {
  border-color: var(--accent-primary, #54d6ee);
  color: var(--accent-primary, #54d6ee);
}
</style>
