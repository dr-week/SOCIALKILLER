<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowLeft, ArrowRight, Bot, ExternalLink, Maximize2, Play } from 'lucide-vue-next'
import ManifestoAskMetrics from './ManifestoAskMetrics.vue'
import { MANIFESTO_SLIDES } from './manifesto-slides'

const emit = defineEmits<{
  (event: 'exit'): void
  (event: 'open-bots'): void
}>()

const index = ref(0)
const deckRef = ref<HTMLElement | null>(null)
const slide = computed(() => MANIFESTO_SLIDES[index.value]!)
const progressPct = computed(() => ((index.value + 1) / MANIFESTO_SLIDES.length) * 100)

function go(next: number) {
  index.value = Math.max(0, Math.min(MANIFESTO_SLIDES.length - 1, next))
}
function toggleFullscreen() {
  if (!document.fullscreenElement) deckRef.value?.requestFullscreen?.().catch(() => {})
  else document.exitFullscreen?.().catch(() => {})
}

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(index.value + 1) }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(index.value - 1) }
  else if (e.key === 'Home') { e.preventDefault(); go(0) }
  else if (e.key === 'End') { e.preventDefault(); go(MANIFESTO_SLIDES.length - 1) }
  else if (e.key === 'Escape' && !document.fullscreenElement) emit('exit')
  else if (e.key.toLowerCase() === 'f') toggleFullscreen()
  else if (/^[1-8]$/.test(e.key)) go(Number(e.key) - 1)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section ref="deckRef" class="manifesto-stage" aria-label="Danger.Labs Manifesto Presentation">
    <header class="manifesto-topbar">
      <div class="manifesto-brand">
        <span class="manifesto-dot" aria-hidden="true"></span>
        <strong>DANGER.LABS</strong>
        <span>/ MANIFESTO</span>
      </div>
      <nav class="manifesto-rail" aria-label="Slide selector">
        <button
          v-for="(item, idx) in MANIFESTO_SLIDES"
          :key="item.id"
          type="button"
          class="rail-dot"
          :class="{ 'is-active': idx === index }"
          :aria-label="`Slide ${item.number}: ${item.kicker}`"
          @click="go(idx)"
        >
          {{ item.number }}
        </button>
      </nav>
      <div class="manifesto-top-actions">
        <button type="button" class="stage-pill" title="Toggle fullscreen (F)" @click="toggleFullscreen">
          <Maximize2 :size="13" /> <span>Fullscreen</span>
        </button>
        <button type="button" class="stage-pill is-ghost" @click="emit('exit')">Back to App</button>
      </div>
    </header>

    <div :key="slide.id" class="manifesto-slide" :class="`is-${slide.kind || 'standard'}`">
      <p class="slide-kicker">{{ slide.number }} / 08 · {{ slide.kicker }}</p>
      <h1 class="slide-headline">{{ slide.headline }}</h1>
      <p class="slide-lead">{{ slide.lead }}</p>

      <ul v-if="slide.points" class="slide-points">
        <li v-for="pt in slide.points" :key="pt">{{ pt }}</li>
      </ul>

      <div v-if="slide.cards" class="slide-cards">
        <component
          :is="card.href ? 'a' : 'article'"
          v-for="card in slide.cards"
          :key="card.title"
          class="slide-card"
          :href="card.href"
          :target="card.href ? '_blank' : undefined"
          :rel="card.href ? 'noopener noreferrer' : undefined"
        >
          <span class="card-label">{{ card.label }} <ExternalLink v-if="card.href" :size="12" /></span>
          <strong>{{ card.title }}</strong>
          <p>{{ card.detail }}</p>
        </component>
      </div>

      <div v-if="slide.kind === 'demo'" class="slide-cta-row">
        <button type="button" class="stage-cta is-primary" @click="emit('exit')">
          <Play :size="15" /> <span>Switch to Live Workspace</span>
        </button>
        <button type="button" class="stage-cta" @click="emit('open-bots')">
          <Bot :size="15" /> <span>Open Bots Drawer Live</span>
        </button>
        <a class="stage-cta" href="https://dr-week.github.io/SOCIALKILLER/" target="_blank" rel="noopener noreferrer">
          <span>Launch Live Demo (dr-week.github.io)</span> <ExternalLink :size="14" />
        </a>
      </div>

      <ManifestoAskMetrics v-if="slide.kind === 'ask'" />
    </div>

    <footer class="manifesto-footer">
      <div class="progress-track" aria-hidden="true"><i :style="{ width: `${progressPct}%` }"></i></div>
      <div class="footer-controls">
        <span class="key-hint">Use ← → or 1–8 · F for fullscreen · Esc for app</span>
        <div class="nav-buttons">
          <button type="button" class="stage-pill" :disabled="index === 0" @click="go(index - 1)"><ArrowLeft :size="14" /> Prev</button>
          <button type="button" class="stage-pill is-next" :disabled="index === MANIFESTO_SLIDES.length - 1" @click="go(index + 1)">Next <ArrowRight :size="14" /></button>
        </div>
      </div>
    </footer>
  </section>
</template>

<style lang="scss" src="./manifesto-deck.scss"></style>
