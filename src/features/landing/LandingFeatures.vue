<template>
  <LandingSection id="features" title="Everything your team needs." subtitle="Pick a workflow.">
    <div class="sk-tabs" role="tablist">
      <button
        v-for="tab in FEATURE_TABS"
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
  </LandingSection>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { vMotion } from '../../shared/motion/surfaces'
import LandingSection from './LandingSection.vue'
import { FEATURE_TABS } from './landing-data'

const active = ref('calendar')
const current = computed(() => FEATURE_TABS.find(t => t.id === active.value) || FEATURE_TABS[0])
</script>
