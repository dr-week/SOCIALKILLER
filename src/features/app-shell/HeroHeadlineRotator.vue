<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const HEADLINES = [
  { primary: 'Kill the middleman.', accent: 'Keep 100% of your craft.' },
  { primary: 'Plan once, publish everywhere.', accent: 'Zero manual busywork.' },
  { primary: 'Autonomous bots & workflows.', accent: 'Built for full creative control.' },
  { primary: 'Audit audiences, spark engagement.', accent: 'Turn reach into real leads.' },
  { primary: 'Every account, one command center.', accent: 'Scale without agency bloat.' },
] as const

const activeIndex = ref(0)
const paused = ref(false)
let rotationTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  rotationTimer = setInterval(() => {
    if (!paused.value) activeIndex.value = (activeIndex.value + 1) % HEADLINES.length
  }, 6000)
})

onBeforeUnmount(() => {
  if (rotationTimer) clearInterval(rotationTimer)
})
</script>

<template>
  <div class="hero-headline-stage" aria-live="polite" @mouseenter="paused = true" @mouseleave="paused = false">
    <Transition name="hero-headline" mode="out-in">
      <h1 :key="activeIndex" class="hero-headline">
        {{ HEADLINES[activeIndex].primary }}
        <span class="heading-highlight">{{ HEADLINES[activeIndex].accent }}</span>
      </h1>
    </Transition>
  </div>
</template>

<style scoped>
.hero-headline-stage { display: flex; min-height: 46px; align-items: center; justify-content: center; text-align: center; }
.hero-headline { margin: 0; font: 750 clamp(24px, 2.7vw, 34px)/1.18 Manrope, sans-serif; letter-spacing: -.045em; }
.heading-highlight { background: linear-gradient(100deg, #38bdf8, #60a5fa 55%, #818cf8); background-clip: text; color: transparent; -webkit-background-clip: text; }

.hero-headline-enter-active,
.hero-headline-leave-active {
  transition: opacity 420ms var(--ease-in-out-cubic, cubic-bezier(0.65, 0, 0.35, 1)), transform 420ms var(--ease-in-out-cubic, cubic-bezier(0.65, 0, 0.35, 1)), clip-path 480ms var(--ease-in-out-cubic, cubic-bezier(0.65, 0, 0.35, 1));
}
.hero-headline-enter-from { opacity: 0; transform: translateY(6px); clip-path: inset(0 100% 0 0); }
.hero-headline-enter-to { opacity: 1; transform: translateY(0); clip-path: inset(0 0 0 0); }
.hero-headline-leave-to { opacity: 0; transform: translateY(-6px); clip-path: inset(0 0 0 100%); }

@media (max-width: 900px) { .hero-headline-stage { min-height: 82px; } }
@media (prefers-reduced-motion: reduce) {
  .hero-headline-enter-active, .hero-headline-leave-active { transition: opacity 150ms ease; }
  .hero-headline-enter-from, .hero-headline-leave-to { transform: none; clip-path: none; }
}
</style>
