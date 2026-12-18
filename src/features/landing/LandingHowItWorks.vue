<template>
  <LandingSection id="how-it-works" title="How it works under the hood." subtitle="Built for agencies and CTOs who audit what they ship.">
    <div class="sk-proof-grid">
      <div v-for="item in PROOF_ITEMS" :key="item.num" class="sk-proof-card">
        <div class="sk-proof-num">{{ item.num }}</div>
        <div class="sk-proof-title">{{ item.title }}</div>
        <p class="sk-proof-desc">{{ item.desc }}</p>
      </div>
    </div>
  </LandingSection>
</template>

<script setup lang="ts">
import LandingSection from './LandingSection.vue'
import { PROOF_ITEMS } from './landing-data'
</script>
