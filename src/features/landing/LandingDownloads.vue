<template>
  <section id="downloads" class="sk-section">
    <h2 class="sk-sec-title">Use it anywhere.</h2>
    <p class="sk-sec-sub">Free to start on the web, or install on your device.</p>

    <div class="sk-dl-grid">
      <div class="sk-dl-card">
        <div class="sk-dl-name">Web App</div>
        <div class="sk-dl-meta">Works right in your browser</div>
        <button type="button" class="sk-btn-primary" @click="$emit('launch')">Open Web App</button>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Windows</div>
        <div class="sk-dl-meta">Desktop app for your PC</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/tree/main/scripts" target="_blank" rel="noreferrer" class="sk-btn-ghost">Download</a>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Android</div>
        <div class="sk-dl-meta">Approve posts on the go</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/releases" target="_blank" rel="noreferrer" class="sk-btn-ghost">Get APK</a>
      </div>
      <div class="sk-dl-card">
        <div class="sk-dl-name">Chrome</div>
        <div class="sk-dl-meta">Save ideas while you browse</div>
        <a href="https://github.com/dr-week/SOCIALKILLER/tree/main/extension" target="_blank" rel="noreferrer" class="sk-btn-ghost">Add Extension</a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineEmits<{ (e: 'launch'): void }>()
</script>
