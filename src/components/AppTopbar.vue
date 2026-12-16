<script setup lang="ts">
import { Menu } from 'lucide-vue-next'
import HeroSearchBar from '../features/app-shell/HeroSearchBar.vue'
import type { BrandProfile } from '../types/brand'
import type { View } from '../types'

const props = defineProps<{
  menuOpen: boolean
  searchQuery: string
  hasData?: boolean
  brands?: BrandProfile[]
  activeBrand?: BrandProfile
}>()

const emit = defineEmits<{
  (e: 'update:menuOpen', val: boolean): void
  (e: 'update:activeView', val: View): void
  (e: 'update:searchQuery', val: string): void
  (e: 'searchSubmit', val: string): void
  (e: 'selectBrand', brandId: string): void
  (e: 'createBrand', name: string, focus: string): void
}>()
</script>

<template>
  <header class="topbar topbar--centered">
    <button
      type="button"
      class="topbar-menu-btn"
      :aria-expanded="props.menuOpen"
      aria-controls="navigation-drawer"
      aria-label="Open navigation"
      @click="emit('update:menuOpen', !props.menuOpen)"
    >
      <Menu :size="18" />
    </button>
    <div class="topbar-center-slot">
      <HeroSearchBar
        :model-value="props.searchQuery"
        :active-brand="props.activeBrand"
        :brands="props.brands"
        @update:model-value="emit('update:searchQuery', $event)"
        @submit="emit('searchSubmit', $event)"
        @select-brand="emit('selectBrand', $event)"
        @create-brand="(name, focus) => emit('createBrand', name, focus)"
      />
    </div>
  </header>
</template>

<style scoped>
.topbar--centered {
  position: sticky;
  z-index: 30;
  top: 0;
  display: flex;
  min-height: calc(64px + env(safe-area-inset-top));
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: calc(10px + env(safe-area-inset-top)) clamp(16px, 4vw, 48px) 10px;
  border-bottom: 0;
  background: transparent;
  backdrop-filter: none;
}

.topbar-center-slot {
  display: flex;
  flex: 1 1 auto;
  justify-content: center;
  min-width: 0;
}

.topbar-menu-btn {
  display: none;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  background: var(--surface-raised);
  color: var(--ink);
  cursor: pointer;
}

@media (max-width: 820px) {
  .topbar--centered { justify-content: space-between; }
  .topbar-menu-btn { display: inline-flex; }
}
</style>
