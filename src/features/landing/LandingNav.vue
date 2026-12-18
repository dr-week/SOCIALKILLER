<template>
  <header class="sk-nav-wrap">
    <nav class="sk-nav-pill" aria-label="Primary">
      <a href="#top" class="sk-nav-brand">SOCIALKILLER</a>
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
defineEmits<{ (e: 'launch'): void }>()
</script>
