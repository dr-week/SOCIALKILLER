<template>
  <section id="top" class="sk-hero">
    <div class="sk-orbit sk-orbit-a" aria-hidden="true" />
    <div class="sk-orbit sk-orbit-b" aria-hidden="true" />

    <div v-motion="'floatUp'" class="sk-hero-copy">
      <div :key="activeCap" v-motion="'floatUp'" class="sk-cap-pill">{{ activeCap }}</div>
      <h1 class="sk-hero-title">
        One desk.<br />
        <span>Zero client bleed.</span>
      </h1>
      <p class="sk-hero-sub">
        Separate rooms per brand. Built light, runs instant, and audited under 150 lines per file.
      </p>
      <div class="sk-hero-actions">
        <button type="button" class="sk-btn-primary sk-btn-lg" @click="$emit('launch')">
          Try Live Demo
        </button>
        <a href="#downloads" class="sk-btn-ghost">Download</a>
      </div>
    </div>

    <div v-motion="'floatUp'" class="sk-hero-preview" aria-label="Product preview">
      <div class="sk-preview-bar">
        <span class="sk-preview-tag">Ready to post</span>
        <span class="sk-preview-tag">Instagram · 3:00 PM</span>
      </div>
      <div class="sk-preview-card">
        <div class="sk-preview-title">Weekend Launch Reel</div>
        <div class="sk-preview-line">Caption, 5 hashtags, and best time slot picked.</div>
        <div class="sk-preview-actions">
          <span class="sk-chip-ok">Approve &amp; Schedule</span>
          <span class="sk-chip-muted">Try Another Hook</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { vMotion } from '../../shared/motion/surfaces'

defineEmits<{ (e: 'launch'): void }>()

const CAPS = ['Separate rooms per brand.', 'Built light. Runs instant.', 'Every kilobyte earns its place.']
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
