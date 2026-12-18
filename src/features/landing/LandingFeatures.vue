<template>
  <section id="features" class="sk-section">
    <h2 class="sk-sec-title">Built for real shipping.</h2>
    <p class="sk-sec-sub">Pick a workflow to inspect.</p>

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
    id: 'schedule',
    label: 'Schedule',
    title: '29-Day Smart Queue',
    desc: 'Auto-picks winning slots across Instagram, LinkedIn, YouTube Shorts, and X.',
    points: ['Slot Bandit', 'Brand Sandboxes', 'Zero Overlaps'],
  },
  {
    id: 'agents',
    label: 'Agents',
    title: 'MCP + A2A Specialists',
    desc: 'Isolated bots hand off tasks and pause for your approval before publishing.',
    points: ['4-Step Cap', 'HITL Gate', 'Live Browser'],
  },
  {
    id: 'scripts',
    label: 'Scripts',
    title: 'Script Engine v2',
    desc: 'Scores 8 hooks per brief and routes risky claims to human review.',
    points: ['8 Hook Angles', 'Claim Guard', 'Any Industry'],
  },
  {
    id: 'ads',
    label: 'Ads',
    title: 'Safety-First Ad Buying',
    desc: 'Paper-Trade defaults with ±15% budget caps and burn circuit breakers.',
    points: ['±15% Cap', '2x Burn Stop', 'QUBO Split'],
  },
]

const active = ref('schedule')
const current = computed(() => TABS.find(t => t.id === active.value) || TABS[0])
</script>
