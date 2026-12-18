<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ExternalLink, Pencil } from 'lucide-vue-next'
import { DEFAULT_PITCH_METRICS, METRICS_STORAGE_KEY, type PitchMetrics } from './manifesto-slides'

const editing = ref(false)
function load(): PitchMetrics {
  try {
    const raw = localStorage.getItem(METRICS_STORAGE_KEY)
    if (raw) return { ...DEFAULT_PITCH_METRICS, ...JSON.parse(raw) }
  } catch {}
  return { ...DEFAULT_PITCH_METRICS }
}
const metrics = reactive<PitchMetrics>(load())
function save() {
  try { localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics)) } catch {}
}
</script>

<template>
  <div class="ask-metrics-panel">
    <div class="ask-metrics-head">
      <span>LIVE PITCH SNAPSHOT</span>
      <button type="button" class="metric-edit-btn" @click="editing = !editing">
        <Pencil :size="12" /> <span>{{ editing ? 'Done' : 'Edit numbers' }}</span>
      </button>
    </div>
    <div class="ask-metrics-grid">
      <label><span>Live Users</span><input v-if="editing" v-model="metrics.liveUsers" @input="save"><strong v-else>{{ metrics.liveUsers }}</strong></label>
      <label><span>Measured Token Savings</span><input v-if="editing" v-model="metrics.tokenSavings" @input="save"><strong v-else>{{ metrics.tokenSavings }}</strong></label>
      <label><span>Current MRR</span><input v-if="editing" v-model="metrics.currentMrr" @input="save"><strong v-else>{{ metrics.currentMrr }}</strong></label>
      <label><span>Funding Ask (₹)</span><input v-if="editing" v-model="metrics.fundingAsk" @input="save"><strong v-else>{{ metrics.fundingAsk }}</strong></label>
    </div>
    <div class="slide-cta-row">
      <a class="stage-cta is-primary" href="https://github.com/dr-week/" target="_blank" rel="noopener noreferrer">
        <span>Book a Pilot / Talk to Dishant</span> <ExternalLink :size="14" />
      </a>
      <a class="stage-cta" href="https://www.youtube.com/@DishantNaik" target="_blank" rel="noopener noreferrer">
        <span>Watch Studio Builds (@DishantNaik)</span> <ExternalLink :size="14" />
      </a>
    </div>
  </div>
</template>
