<template>
  <div class="bots-runtime-bar">
    <select :value="runtime" class="bots-mode-select" aria-label="AI runtime" @change="onChange">
      <option value="cloud">Cloud · Ollama/Gemini/BYOK</option>
      <option value="local" :disabled="!gpu">Instant Local · WebLLM{{ gpu ? '' : ' (no WebGPU)' }}</option>
    </select>
    <button
      type="button"
      class="bots-key-btn"
      :class="{ 'has-key': hasKey }"
      :title="hasKey ? 'BYOK API key saved locally (click to edit/clear)' : 'Add optional Gemini BYOK key (stored only in browser)'"
      @click="showKeyBox = !showKeyBox"
    >
      <KeyRound :size="11" />
      <span>{{ hasKey ? 'BYOK ✓' : 'API Key' }}</span>
    </button>
    <form v-if="showKeyBox" class="bots-key-pop" @submit.prevent="saveKey">
      <input v-model="draftKey" type="password" placeholder="Gemini AIza... key (local only)" aria-label="BYOK API key" />
      <button type="submit">Save</button>
    </form>
    <div v-if="progress.active" class="bots-runtime-progress" role="progressbar" :aria-valuenow="progress.percent">
      <span :style="{ transform: `scaleX(${progress.percent / 100})` }"></span>
      <small>{{ progress.text || 'Downloading model…' }}</small>
    </div>
    <button v-if="busy" type="button" class="bots-top-pill" @click="$emit('stop')">Stop</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import { hasWebGpuSupport, browserLlmProgress as progress } from './browser-llm.adapter'
import { readByokKey, saveByokKey, type BotRuntime } from './bot-runtime'

defineProps<{ runtime: BotRuntime; busy: boolean }>()
const emit = defineEmits<{ (e: 'update:runtime', v: BotRuntime): void; (e: 'stop'): void }>()
const gpu = hasWebGpuSupport()
const showKeyBox = ref(false)
const draftKey = ref(readByokKey())
const hasKey = ref(Boolean(draftKey.value))

function onChange(e: Event) {
  emit('update:runtime', (e.target as HTMLSelectElement).value as BotRuntime)
}
function saveKey() {
  saveByokKey(draftKey.value)
  hasKey.value = Boolean(draftKey.value.trim())
  showKeyBox.value = false
}
</script>

<style scoped>
.bots-runtime-bar { position: relative; display: flex; align-items: center; gap: 8px; }
.bots-key-btn { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 999px; border: 1px solid rgba(255,255,255,.15); background: transparent; color: inherit; font-size: 10.5px; cursor: pointer; }
.bots-key-btn.has-key { border-color: rgba(52,211,153,.45); color: #34d399; }
.bots-key-pop { position: absolute; top: calc(100% + 6px); left: 0; z-index: 50; display: flex; gap: 6px; padding: 6px; border-radius: 10px; border: 1px solid rgba(255,255,255,.16); background: #141520; box-shadow: 0 10px 24px rgba(0,0,0,.45); }
.bots-key-pop input { width: 190px; padding: 4px 7px; border-radius: 6px; border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.05); color: inherit; font-size: 11px; }
.bots-key-pop button { padding: 4px 8px; border-radius: 6px; border: 0; background: #3b82f6; color: #fff; font-size: 11px; cursor: pointer; }
.bots-runtime-progress { position: relative; width: 140px; height: 14px; border-radius: 7px; background: rgba(127,127,127,.2); overflow: hidden; }
.bots-runtime-progress span { position: absolute; inset: 0; background: #3b82f6; transform-origin: left; transition: transform .3s cubic-bezier(.65,0,.35,1); }
.bots-runtime-progress small { position: relative; font-size: 9px; padding-left: 6px; }
@media (prefers-reduced-motion: reduce) { .bots-runtime-progress span { transition: none; } }
</style>
