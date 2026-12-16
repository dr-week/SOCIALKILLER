<template>
  <div class="bots-roster-bar" role="tablist" aria-label="Persistent Bots">
    <button
      v-for="bot in bots"
      :key="bot.id"
      type="button"
      role="tab"
      :aria-selected="bot.id === activeBotId"
      class="bot-roster-card"
      :class="{ 'is-active': bot.id === activeBotId }"
      :style="{ '--bot-accent': bot.accent }"
      @click="$emit('select', bot.id)"
    >
      <span class="bot-avatar-ring" :class="`is-${bot.id === activeBotId ? status : 'idle'}`">
        {{ bot.name.slice(0, 2).toUpperCase() }}
      </span>
      <span class="bot-roster-meta">
        <strong>{{ bot.name }}</strong>
        <small>{{ bot.role }}</small>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { BotProfile, BotStatus } from './bot-roster'

defineProps<{ bots: BotProfile[]; activeBotId: string; status: BotStatus }>()
defineEmits<{ (e: 'select', id: string): void }>()
</script>
