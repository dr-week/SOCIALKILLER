<script setup lang="ts">
import { ref } from 'vue'
import type { BrandProfile } from '../../types/brand'
import { executeEngineV2Run, type EngineRunResponse } from './engine-v2-client'

const props = defineProps<{ activeBrand: BrandProfile }>()

const topic = ref('Official eligibility circular & fee checklist before applying')
const sourceUrl = ref('https://www.nmc.org.in/information-desk/')
const customClaimLine = ref('')
const engineProfile = ref('free_dev')
const running = ref(false)
const result = ref<EngineRunResponse | null>(null)
const leadSimStatus = ref('')

async function handleRun() {
  running.value = true
  try {
    result.value = await executeEngineV2Run({
      brandId: props.activeBrand?.id || 'danger-labs',
      topic: topic.value,
      sourceUrl: sourceUrl.value,
      customClaimLine: customClaimLine.value,
      engineProfile: engineProfile.value,
    })
  } finally {
    running.value = false
  }
}

function loadRiskyProofPreset() {
  customClaimLine.value = 'We promise no hidden costs and visa approval in 30 days.'
  sourceUrl.value = ''
  handleRun()
}

async function simulateKeywordLead() {
  try {
    const res = await fetch('/api/engine/leads/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandId: props.activeBrand?.id || 'danger-labs',
        platformId: 'instagram',
        handle: '@parent_inquiry',
        commentText: 'Please share the DOCTOR verification checklist',
      }),
    })
    if (res.ok) {
      const data = await res.json()
      leadSimStatus.value = `Captured Lead ${String(data.leadId).slice(0, 8)} via "${data.triggerWord}" (1 Private Reply + CRM + Telegram ping)`
      return
    }
  } catch {
    // Static GitHub Pages offline Demo fallback
  }
  leadSimStatus.value = 'Demo Mode: Captured "DOCTOR" comment -> 1 Private-Reply DM + DPDP notice + Lead CRM row queued'
}
</script>

<template>
  <section class="engine-v2-panel" aria-label="Autonomous Content Engine v2">
    <div class="engine-v2-header">
      <h2>4-Step Closed-Loop Content Engine (Analytics → 4-Agent Script → 9:16 QC → 6-Platform Gate)</h2>
      <div v-if="result" class="engine-v2-pills">
        <span class="engine-pill" :class="`engine-pill--${result.riskRoute}`">Route: {{ result.riskRoute.toUpperCase() }}</span>
        <span class="engine-pill">Rubric: {{ result.rubricScore }}/100 ({{ result.rewriteCount }} rewrites)</span>
        <span class="engine-pill">Slot: {{ result.recommendedSlot }}</span>
        <span class="engine-pill">{{ result.mode === 'live_api' ? 'Backend Connected' : 'Static Demo Mode' }}</span>
      </div>
    </div>

    <div class="engine-v2-form">
      <label>
        <span>Content Brief Topic (16–20s Short)</span>
        <input v-model="topic" type="text" placeholder="Topic or regulatory circular..." />
      </label>
      <label>
        <span>Allowlisted Source URL (nmc.org.in, who.int, github.com)</span>
        <input v-model="sourceUrl" type="url" placeholder="https://www.nmc.org.in/..." />
      </label>
      <label>
        <span>Claim Guardrail Probe (optional risky claim test)</span>
        <input v-model="customClaimLine" type="text" placeholder='e.g. "no hidden costs" or unsourced "30 days"' />
      </label>
      <label>
        <span>Swappable Media Profile</span>
        <select v-model="engineProfile">
          <option value="free_dev">$0 Free Dev (Storyboard + edge-tts + FFmpeg -14 LUFS)</option>
          <option value="prod_flash_720p">Prod (Gemini Omni Flash 720p + ElevenLabs + R2)</option>
        </select>
      </label>
    </div>

    <div class="engine-v2-actions">
      <button class="engine-btn" :disabled="running" @click="handleRun">
        {{ running ? 'Running 4 Agents + Validator...' : 'Run Script Engine v2 + 9:16 Manifest' }}
      </button>
      <button class="engine-btn engine-btn--ghost" type="button" @click="loadRiskyProofPreset">
        Test Risky Claim Blocker ("no hidden costs")
      </button>
      <button class="engine-btn engine-btn--ghost" type="button" @click="simulateKeywordLead">
        Simulate "DOCTOR" Comment → DM → CRM
      </button>
    </div>

    <p v-if="leadSimStatus" class="engine-card">{{ leadSimStatus }}</p>

    <div v-if="result" class="engine-v2-grid">
      <article class="engine-card">
        <h3>Top Scored Hooks (2.3 w/s Pacing + Priors)</h3>
        <ol class="engine-list">
          <li v-for="h in result.hooks.slice(0, 4)" :key="h.id">
            <strong>[{{ h.archetype }} · {{ h.score }}]</strong> {{ h.text }} ({{ h.estimatedSec }}s)
          </li>
        </ol>
      </article>

      <article class="engine-card">
        <h3>Fact-Checker & Risk Gate ({{ result.renderMode }})</h3>
        <p><strong>Decision:</strong> {{ result.routeReason }}</p>
        <ul v-if="result.claims.length" class="engine-list">
          <li v-for="(c, idx) in result.claims" :key="idx">
            <code>{{ c.status.toUpperCase() }}</code> — "{{ c.text }}" {{ c.sourceUrl ? `(${c.sourceUrl})` : '' }}
          </li>
        </ul>
        <p v-else>All statements verified; zero blocked phrases or unsourced numbers.</p>
      </article>

      <article class="engine-card">
        <h3>Variant A 6-Shot 9:16 Assembly (Variant B: Trial Reel)</h3>
        <ol class="engine-list">
          <li v-for="s in result.shotsA" :key="s.shot">
            <strong>{{ s.window }} [{{ s.onScreenText }}]:</strong> {{ s.vo }}
          </li>
        </ol>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use './styles/content-engine-v2.scss';
</style>
