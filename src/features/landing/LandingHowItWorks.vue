<template>
  <section id="how-it-works" class="sk-section">
    <h2 class="sk-sec-title">How it works under the hood.</h2>
    <p class="sk-sec-sub">Built for agencies and CTOs who audit what they ship.</p>

    <div class="sk-proof-grid">
      <div v-for="item in ITEMS" :key="item.num" class="sk-proof-card">
        <div class="sk-proof-num">{{ item.num }}</div>
        <div class="sk-proof-title">{{ item.title }}</div>
        <p class="sk-proof-desc">{{ item.desc }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const ITEMS = [
  { num: '01', title: 'Sandboxed Brands', desc: 'Isolated browser storage per client—bots, chats, icons, and reports never bleed.' },
  { num: '02', title: 'Batched & Compact', desc: 'Rapid messages merge and compress before hitting models to cut wasted spend.' },
  { num: '03', title: 'Flexible Routing & Auth', desc: 'Google Cloud OAuth with BYO or free model routing—zero vendor lock-in.' },
  { num: '04', title: 'Audited Craft', desc: 'Every file under 150 lines, Playwright E2E tested, and a 7-layer CI/CD pipeline.' },
]
</script>
