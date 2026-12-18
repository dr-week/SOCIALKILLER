<template>
  <section :id="id" class="sk-section">
    <h2 v-if="title" class="sk-sec-title">{{ title }}</h2>
    <p v-if="subtitle" class="sk-sec-sub">{{ subtitle }}</p>
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{ id?: string; title?: string; subtitle?: string }>()
</script>
