<template>
  <div class="bot-trace-card">
    <button type="button" class="bot-thought-toggle" @click="open = !open">
      <span>{{ open ? '▾' : '›' }} {{ summary }}</span>
    </button>
    <div v-if="open" class="bot-thought-detail">
      <div><strong>Tier:</strong> {{ trace.tier }} · <strong>Provider:</strong> {{ trace.provider }}</div>
      <div v-if="trace.handoff"><strong>A2A Handoff:</strong> {{ trace.handoff }}</div>
      <div v-if="trace.tools.length"><strong>Tools:</strong> {{ trace.tools.join(', ') }}</div>
      <div v-if="trace.memoryUsed"><strong>Brand Memory:</strong> {{ trace.memoryUsed }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AgentTurnTrace } from '../bot-roster'

const props = defineProps<{ trace: AgentTurnTrace }>()
const open = ref(false)

const summary = computed(() => {
  const parts = [`${props.trace.tier} · ${props.trace.provider}`]
  if (props.trace.handoff) parts.push(`handoff → ${props.trace.handoff}`)
  if (props.trace.tools.length) parts.push(`${props.trace.tools.length} tool(s)`)
  return parts.join(' · ')
})
</script>
