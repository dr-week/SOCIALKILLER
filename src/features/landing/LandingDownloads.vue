<template>
  <section id="downloads" class="sk-section">
    <h2 class="sk-sec-title">Run anywhere.</h2>
    <p class="sk-sec-sub">$0/month local-first, or connect your own cloud.</p>

    <div class="sk-dl-grid">
      <div class="sk-dl-card">
        <div class="sk-dl-name">Web App</div>
        <div class="sk-dl-meta">Demo · BYOK · WebLLM</div>
        <button type="button" class="sk-btn-primary" @click="$emit('launch')">Launch Now</button>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Windows</div>
        <div class="sk-dl-meta">Local Node + Auto-Start</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/tree/main/scripts" target="_blank" rel="noreferrer" class="sk-btn-ghost">Get Installer</a>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">AWS / Cloud / GPU</div>
        <div class="sk-dl-meta">Node + Ollama / Docker</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/tree/main/docs/deployment" target="_blank" rel="noreferrer" class="sk-btn-ghost">Deploy Guide</a>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Android APK</div>
        <div class="sk-dl-meta">Capacitor Mobile App</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/releases" target="_blank" rel="noreferrer" class="sk-btn-ghost">Download APK</a>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Chrome Extension</div>
        <div class="sk-dl-meta">Browser Companion</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/tree/main/extension" target="_blank" rel="noreferrer" class="sk-btn-ghost">Get Extension</a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineEmits<{ (e: 'launch'): void }>()
</script>
