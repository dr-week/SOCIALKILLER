<template>
  <div class="sk-landing">
    <LandingNav @launch="$emit('launch')" />
    <main class="sk-main">
      <LandingHero @launch="$emit('launch')" />
      <LandingFeatures />
      <LandingDownloads @launch="$emit('launch')" />
    </main>
    <footer class="sk-footer">
      <span>SOCIALKILLER · Local-First Social &amp; Ad Ops</span>
      <button type="button" class="sk-link-btn" @click="$emit('launch')">Open Workspace →</button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import LandingNav from './LandingNav.vue'
import LandingHero from './LandingHero.vue'
import LandingFeatures from './LandingFeatures.vue'
import LandingDownloads from './LandingDownloads.vue'
import './landing.scss'

defineEmits<{ (e: 'launch'): void }>()
</script>
