<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import type { KeywordTrigger } from './triggers-store'

defineProps<{ triggers: KeywordTrigger[] }>()
const emit = defineEmits<{
  (e: 'toggle', trigger: KeywordTrigger): void
  (e: 'remove', id: string): void
}>()
</script>

<template>
  <div class="trigger-list">
    <article
      v-for="t in triggers"
      :key="t.id"
      class="trigger-card"
      :class="{ 'is-disabled': !t.enabled }"
    >
      <div class="trigger-card-head">
        <span class="trigger-kw">{{ t.keyword }}</span>
        <span class="trigger-action-pill">{{ t.action }}</span>
      </div>
      <p class="trigger-reply">{{ t.replyTemplate }}</p>
      <div class="trigger-card-actions">
        <button
          type="button"
          class="ui-btn ui-btn--ghost"
          :aria-label="`Toggle ${t.keyword} trigger`"
          @click="emit('toggle', t)"
        >
          {{ t.enabled ? 'Enabled' : 'Paused' }}
        </button>
        <button
          type="button"
          class="ui-btn ui-btn--ghost"
          :aria-label="`Delete ${t.keyword} trigger`"
          @click="emit('remove', t.id)"
        >
          <Trash2 :size="14" />
        </button>
      </div>
    </article>
  </div>
</template>
