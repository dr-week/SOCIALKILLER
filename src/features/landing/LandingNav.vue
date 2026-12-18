<template>
  <header class="sk-nav-wrap">
    <nav class="sk-nav-pill" aria-label="Primary">
      <a href="#top" class="sk-nav-brand">
        <img :src="logoSrc" alt="" class="sk-nav-logo" />
        <span>SOCIALKILLER</span>
      </a>
      <div class="sk-nav-links">
        <a href="#features">Features</a>
        <a href="#downloads">Downloads</a>
      </div>
      <button type="button" class="sk-btn-primary" @click="$emit('launch')">
        Launch Web App
      </button>
    </nav>
  </header>
</template>

<script setup lang="ts">
import logoSrc from '../../assets/branding/the-social-base-logo-source.png'

defineEmits<{ (e: 'launch'): void }>()
</script>
