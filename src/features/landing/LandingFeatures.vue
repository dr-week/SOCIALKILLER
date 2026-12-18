<template>
  <section id="features" class="sk-section">
    <h2 class="sk-sec-title">Everything your team needs.</h2>
    <p class="sk-sec-sub">Pick a workflow.</p>

    <div class="sk-tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab.id"
        type="button"
        role="tab"
        class="sk-tab-btn"
        :class="{ 'is-active': active === tab.id }"
        @click="active = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-motion="'floatUp'" :key="current.id" class="sk-feature-panel">
      <div class="sk-feature-head">{{ current.title }}</div>
      <p class="sk-feature-desc">{{ current.desc }}</p>
      <div class="sk-feature-pills">
        <span v-for="p in current.points" :key="p" class="sk-pill-item">{{ p }}</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { vMotion } from '../../shared/motion/surfaces'

const TABS = [
  {
    id: 'calendar',
    label: 'Calendar',
    title: '29-Day Visual Queue',
    desc: 'Pick your best posting times across Instagram, LinkedIn, YouTube Shorts, and X.',
    points: ['Auto Best Times', 'Brand Spaces', 'No Double-Posts'],
  },
  {
    id: 'assistants',
    label: 'Assistants',
    title: 'Built-In Helpers',
    desc: 'Draft posts, find hashtags, and check rules—then wait for your tap before anything goes live.',
    points: ['1-Tap Approval', 'Brand Voice', 'Live Preview'],
  },
  {
    id: 'scripts',
    label: 'Scripts',
    title: 'Hooks That Land',
    desc: 'Get 8 fresh opening lines for every idea and flag risky claims before you hit publish.',
    points: ['8 Hook Ideas', 'Claim Check', 'Any Industry'],
  },
  {
    id: 'ads',
    label: 'Ads',
    title: 'Safe Ad Budgets',
    desc: 'Test budget changes safely with built-in spending limits so you never overspend.',
    points: ['15% Max Shift', 'Spend Guard', 'Clear ROI'],
  },
]

const active = ref('calendar')
const current = computed(() => TABS.find(t => t.id === active.value) || TABS[0])
</script>
