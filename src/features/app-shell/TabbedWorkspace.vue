<template>
  <div class="tabbed-hub">
    <div class="tabbed-hub-bar" role="tablist">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        class="tabbed-hub-btn"
        :class="{ 'is-active': activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>
    <Transition name="workspace-fade" mode="out-in">
      <div :key="activeTab">
        <slot :active-tab="activeTab" />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ tabs: Array<{ id: string; label: string }> }>()
const activeTab = ref(props.tabs[0]?.id || '')
watch(() => props.tabs, next => {
  if (!next.some(t => t.id === activeTab.value)) activeTab.value = next[0]?.id || ''
})
</script>

<style scoped>
.tabbed-hub { display: flex; flex-direction: column; gap: 0.85rem; }
.tabbed-hub-bar { display: inline-flex; gap: 6px; padding: 4px; border-radius: 14px; border: 1px solid var(--glass-border); background: var(--surface-raised); width: fit-content; }
.tabbed-hub-btn { padding: 6px 14px; border: 0; border-radius: 10px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; font-weight: 600; transition: background .16s, color .16s; }
.tabbed-hub-btn.is-active { background: color-mix(in srgb, var(--accent-primary) 18%, var(--surface)); color: var(--ink); }
</style>
