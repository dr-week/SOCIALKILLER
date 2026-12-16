<template>
  <div class="bots-runtime-bar">
    <select :value="runtime" class="bots-mode-select" aria-label="AI runtime" @change="onChange">
      <option value="cloud">Cloud · Gemini/Groq/OpenRouter</option>
      <option value="local" :disabled="!gpu">Instant Local · WebLLM{{ gpu ? '' : ' (no WebGPU)' }}</option>
    </select>
    <div v-if="progress.active" class="bots-runtime-progress" role="progressbar" :aria-valuenow="progress.percent">
      <span :style="{ transform: `scaleX(${progress.percent / 100})` }"></span>
      <small>{{ progress.text || 'Downloading model…' }}</small>
    </div>
    <button v-if="busy" type="button" class="bots-top-pill" @click="$emit('stop')">Stop</button>
  </div>
</template>

<script setup lang="ts">
import { hasWebGpuSupport, browserLlmProgress as progress } from './browser-llm.adapter'
import type { BotRuntime } from './bot-runtime'

defineProps<{ runtime: BotRuntime; busy: boolean }>()
const emit = defineEmits<{ (e: 'update:runtime', v: BotRuntime): void; (e: 'stop'): void }>()
const gpu = hasWebGpuSupport()
function onChange(e: Event) { emit('update:runtime', (e.target as HTMLSelectElement).value as BotRuntime) }
</script>

<style scoped>
.bots-runtime-bar { display: flex; align-items: center; gap: 8px; }
.bots-runtime-progress { position: relative; width: 140px; height: 14px; border-radius: 7px; background: rgba(127,127,127,.2); overflow: hidden; }
.bots-runtime-progress span { position: absolute; inset: 0; background: #3b82f6; transform-origin: left; transition: transform .3s cubic-bezier(.65,0,.35,1); }
.bots-runtime-progress small { position: relative; font-size: 9px; padding-left: 6px; }
@media (prefers-reduced-motion: reduce) { .bots-runtime-progress span { transition: none; } }
</style>
