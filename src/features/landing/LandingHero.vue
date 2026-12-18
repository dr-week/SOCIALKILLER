<template>
  <section id="top" class="sk-hero">
    <div class="sk-orbit sk-orbit-a" aria-hidden="true" />
    <div class="sk-orbit sk-orbit-b" aria-hidden="true" />

    <div v-motion="'floatUp'" class="sk-hero-copy">
      <div :key="activeCap" v-motion="'floatUp'" class="sk-cap-pill">{{ activeCap }}</div>
      <h1 class="sk-hero-title">
        Social &amp; ad ops,<br />
        <span>without the chaos.</span>
      </h1>
      <p class="sk-hero-sub">
        Local-first AI agents, 1-tap approvals, zero monthly lock-in.
      </p>
      <div class="sk-hero-actions">
        <button type="button" class="sk-btn-primary sk-btn-lg" @click="$emit('launch')">
          Launch Web App
        </button>
        <a href="#downloads" class="sk-btn-ghost">Download</a>
      </div>
    </div>

    <div v-motion="'floatUp'" class="sk-hero-preview" aria-label="Product preview">
      <div class="sk-preview-bar">
        <span class="sk-preview-tag">strategy · gemini-flash-lite</span>
        <span class="sk-preview-tag">HITL ready</span>
      </div>
      <div class="sk-preview-card">
        <div class="sk-preview-title">Approval Queue</div>
        <div class="sk-preview-line">IG Reel · 15:00 IST · 5 hashtags</div>
        <div class="sk-preview-actions">
          <span class="sk-chip-ok">Approve</span>
          <span class="sk-chip-muted">New Hook</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { vMotion } from '../../shared/motion/surfaces'

defineEmits<{ (e: 'launch'): void }>()

const CAPS = ['Schedule Smarter', 'Approve in 1 Tap', 'Run Local AI', 'Protect Ad Spend']
const idx = ref(0)
const activeCap = ref(CAPS[0])
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    idx.value = (idx.value + 1) % CAPS.length
    activeCap.value = CAPS[idx.value]
  }, 2400)
})
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>
