<script setup lang="ts">
import { ArrowRight, Bot, Layers, ShieldCheck, Zap } from 'lucide-vue-next'

const emit = defineEmits<{
  (event: 'launch-app'): void
  (event: 'open-bots'): void
  (event: 'open-manifesto'): void
}>()
</script>

<template>
  <div class="landing-page">
    <header class="landing-nav">
      <div class="landing-brand">
        <span class="landing-dot" aria-hidden="true"></span>
        <strong>SOCIAL KILLER</strong>
        <span>by Danger.Labs</span>
      </div>
      <nav class="landing-nav-links" aria-label="Primary">
        <a href="#features">Features</a>
        <a href="#pricing">Pricing</a>
        <button type="button" class="landing-btn is-primary" @click="emit('launch-app')">
          <span>Launch App</span> <ArrowRight :size="14" />
        </button>
      </nav>
    </header>

    <section class="landing-hero">
      <p class="landing-kicker">LOCAL-FIRST AGENCY &amp; CREATOR WORKSPACE</p>
      <h1>Run every client brand from one fast, isolated room.</h1>
      <p class="landing-sub">
        Stop paying for bloated dashboards that mix up client voices. Social Killer gives your studio
        isolated brand sandboxes, draft-first social queues, and batched AI turns — at ₹0 / $0 core cost.
      </p>
      <div class="landing-cta-row">
        <button type="button" class="landing-btn is-primary is-lg" @click="emit('launch-app')">
          <span>Launch Live App</span> <ArrowRight :size="15" />
        </button>
        <button type="button" class="landing-btn is-lg" @click="emit('open-bots')">
          <Bot :size="15" /> <span>Try Bots Demo</span>
        </button>
      </div>
    </section>

    <section id="features" class="landing-grid" aria-label="Core capabilities">
      <article class="landing-card">
        <Layers :size="18" />
        <h2>Isolated Brand Rooms</h2>
        <p>Each client gets its own voice, assets, and posting queue so drafts never bleed across accounts.</p>
      </article>
      <article class="landing-card">
        <Zap :size="18" />
        <h2>Batched Context &amp; Speed</h2>
        <p>Compact turns and a &lt;2.5 KB reactive core keep the workspace instant without wasted API calls.</p>
      </article>
      <article class="landing-card">
        <ShieldCheck :size="18" />
        <h2>Draft-First &amp; HITL Safe</h2>
        <p>Nothing publishes or spends ad budget without human approval. Works offline in Demo Mode too.</p>
      </article>
    </section>

    <section id="pricing" class="landing-pricing" aria-label="Pricing tiers">
      <article class="landing-tier">
        <span>SOLO</span>
        <strong>₹0 / $0</strong>
        <p>Local-first core, Demo Mode, bring your own key or run local models.</p>
      </article>
      <article class="landing-tier is-featured">
        <span>AGENCY WORKSPACE</span>
        <strong>Per Brand / Seat</strong>
        <p>Isolated client rooms, team approvals, shared vaults, and automated queues.</p>
      </article>
      <article class="landing-tier">
        <span>CORPORATE</span>
        <strong>Custom Setup</strong>
        <p>Dedicated compliance guards, custom workflows, and direct studio onboarding.</p>
      </article>
    </section>

    <footer class="landing-footer">
      <span>Social Killer · Built by Danger.Labs</span>
      <nav aria-label="Footer">
        <a href="?app=manifesto" @click.prevent="emit('open-manifesto')">Manifesto</a>
        <a href="https://github.com/dr-week/" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.youtube.com/@DishantNaik" target="_blank" rel="noopener noreferrer">YouTube</a>
      </nav>
    </footer>
  </div>
</template>

<style scoped lang="scss" src="./landing-page.scss"></style>
