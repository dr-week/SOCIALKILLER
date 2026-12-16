<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Sparkles } from 'lucide-vue-next'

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
        <Sparkles :size="20" class="hero-sparkle" aria-hidden="true" />
        {{ HEADLINES[activeIndex].primary }}
        <span class="heading-highlight">{{ HEADLINES[activeIndex].accent }}</span>
      </h1>
    </Transition>
  </div>
</template>

<style scoped>
.hero-headline-stage { display: flex; min-height: 82px; align-items: center; }
.hero-headline { margin: 0; font: 750 clamp(24px, 2.8vw, 35px)/1.2 Manrope, sans-serif; letter-spacing: -.045em; }
.hero-sparkle { vertical-align: -3px; margin-right: 8px; color: var(--accent-primary); }
.heading-highlight { background: linear-gradient(100deg, #72d9f3, #bd9aff 55%, #ff9aab); background-clip: text; color: transparent; -webkit-background-clip: text; }

.hero-headline-enter-active,
.hero-headline-leave-active {
  transition: opacity 380ms var(--ease-smooth), transform 380ms var(--ease-smooth), filter 380ms var(--ease-smooth);
}
.hero-headline-enter-from { opacity: 0; transform: translateY(10px); filter: blur(4px); }
.hero-headline-leave-to { opacity: 0; transform: translateY(-10px); filter: blur(4px); }

@media (max-width: 620px) { .hero-headline-stage { min-height: 92px; } }
@media (prefers-reduced-motion: reduce) {
  .hero-headline-enter-active, .hero-headline-leave-active { transition: opacity 150ms ease; }
  .hero-headline-enter-from, .hero-headline-leave-to { transform: none; filter: none; }
}
</style>
