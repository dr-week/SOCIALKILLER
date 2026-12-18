<template>
  <LandingSection id="downloads" title="Use it anywhere." subtitle="Free to start on the web, or install on your device.">
    <div class="sk-dl-grid">
      <div v-for="item in DOWNLOAD_ITEMS" :key="item.name" class="sk-dl-card">
        <div class="sk-dl-name">{{ item.name }}</div>
        <div class="sk-dl-meta">{{ item.meta }}</div>
        <button v-if="item.action === 'launch'" type="button" class="sk-btn-primary" @click="$emit('launch')">
          {{ item.cta }}
        </button>
        <a v-else :href="item.href" target="_blank" rel="noreferrer" class="sk-btn-ghost">
          {{ item.cta }}
        </a>
      </div>
    </div>
  </LandingSection>
</template>

<script setup lang="ts">
import LandingSection from './LandingSection.vue'
import { DOWNLOAD_ITEMS } from './landing-data'

defineEmits<{ (e: 'launch'): void }>()
</script>
