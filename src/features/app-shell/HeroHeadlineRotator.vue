<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const HEADLINES = [
  { primary: 'Kill the middleman.', accent: 'Keep 100% of your craft.' },
  { primary: 'Plan once, publish everywhere.', accent: 'Own every channel.' },
  { primary: 'Automate the busywork.', accent: 'Stay in creative control.' },
  { primary: 'Turn comments into conversations.', accent: 'Convert audience into leads.' },
  { primary: 'Track what actually works.', accent: 'Scale your best formats.' },
  { primary: 'Bots run the workflow.', accent: 'You make the final call.' },
] as const

const activeIndex = ref(0)
let rotationTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  rotationTimer = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % HEADLINES.length
  }, 6000)
})

onBeforeUnmount(() => {
  if (rotationTimer) clearInterval(rotationTimer)
})
</script>

<template>
  <div class="hero-headline-stage" aria-live="polite">
    <Transition name="hero-headline" mode="out-in">
      <h1 :key="activeIndex" class="hero-headline">
        {{ HEADLINES[activeIndex].primary }}
        <span class="heading-highlight">{{ HEADLINES[activeIndex].accent }}</span>
      </h1>
    </Transition>
  </div>
</template>

<style scoped>
.hero-headline-stage {
  display: flex;
  min-height: 84px;
  align-items: center;
}

.hero-headline {
  margin: 0;
  font: 750 clamp(25px, 3vw, 36px)/1.18 Manrope, sans-serif;
  letter-spacing: -.045em;
}

.heading-highlight {
  background: linear-gradient(100deg, #72d9f3, #bd9aff 55%, #ff9aab);
  background-clip: text;
  color: transparent;
  -webkit-background-clip: text;
}

.hero-headline-enter-active,
.hero-headline-leave-active {
  transition: opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-headline-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.hero-headline-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 620px) {
  .hero-headline-stage {
    min-height: 92px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-headline-enter-active,
  .hero-headline-leave-active {
    transition: opacity 150ms ease;
  }
  .hero-headline-enter-from,
  .hero-headline-leave-to {
    transform: none;
  }
}
</style>
