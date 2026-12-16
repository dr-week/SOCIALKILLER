<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import TopbarBrandSwitcher from '../../components/TopbarBrandSwitcher.vue'
import type { BrandProfile } from '../../types/brand'

const props = defineProps<{
  modelValue: string
  activeBrand?: BrandProfile
  brands?: BrandProfile[]
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'submit', value: string): void
  (e: 'selectBrand', brandId: string): void
  (e: 'createBrand', name: string, focus: string): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const placeholder = 'Search apps, accounts, or workflows...'

function onGlobalKeydown(event: KeyboardEvent) {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
  event.preventDefault()
  inputRef.value?.focus()
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<template>
  <form class="hero-search" role="search" @submit.prevent="emit('submit', props.modelValue)">
    <Search :size="15" class="hero-search-icon" aria-hidden="true" />
    <span class="hero-search-input-wrap">
      <span class="hero-search-sizer" aria-hidden="true">{{ props.modelValue || placeholder }}</span>
      <input
        ref="inputRef"
        :value="props.modelValue"
        type="search"
        :placeholder="placeholder"
        aria-label="Search apps, accounts, or workflows"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
    </span>
    <kbd aria-hidden="true">/</kbd>
    <template v-if="activeBrand && brands?.length">
      <span class="hero-search-divider" aria-hidden="true"></span>
      <TopbarBrandSwitcher
        class="hero-inline-brand"
        :brands="brands"
        :active-brand="activeBrand"
        @select-brand="emit('selectBrand', $event)"
        @create-brand="(name, focus) => emit('createBrand', name, focus)"
      />
    </template>
  </form>
</template>

<style scoped>
.hero-search {
  display: inline-flex;
  width: fit-content;
  min-width: min(500px, 100%);
  max-width: min(860px, 100%);
  min-height: 46px;
  align-items: center;
  gap: 10px;
  margin: 0 auto;
  padding: 4px 8px 4px 16px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--surface-raised, rgba(255, 255, 255, 0.04)) 82%, transparent);
  backdrop-filter: blur(16px);
  color: var(--muted);
  transition: border-color 240ms var(--ease-smooth), box-shadow 240ms var(--ease-smooth), background 240ms var(--ease-smooth);
}
.hero-search:focus-within {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--accent-glow), 0 8px 24px rgba(0, 0, 0, 0.22);
  color: var(--ink);
}
.hero-search-icon { flex: 0 0 auto; opacity: 0.78; }
.hero-search-input-wrap { display: inline-grid; flex: 1 1 auto; min-width: 140px; align-items: center; }
.hero-search-sizer,
.hero-search input { grid-area: 1 / 1; width: 100%; min-width: 0; font-size: 12.5px; font-family: inherit; }
.hero-search-sizer { visibility: hidden; white-space: pre; pointer-events: none; padding-right: 4px; }
.hero-search input { border: 0; outline: 0; background: transparent; color: var(--ink); }
.hero-search input::placeholder { color: var(--muted); }
.hero-search kbd { flex: 0 0 auto; padding: 2px 6px; border: 1px solid var(--glass-border); border-radius: 5px; color: var(--muted); font: 600 10px/1.2 inherit; }
.hero-search:focus-within kbd { opacity: 0; }
.hero-search-divider { width: 1px; height: 20px; flex: 0 0 auto; background: var(--glass-border); }
.hero-inline-brand { flex: 0 0 auto; }
.hero-inline-brand :deep(.brand-pill) {
  height: 34px;
  padding: 0 8px 0 4px;
  border: 0;
  background: transparent;
}
.hero-inline-brand :deep(.brand-pill:hover) {
  background: rgba(255, 255, 255, 0.06);
}
@media (max-width: 620px) {
  .hero-search { width: 100%; min-width: 0; padding: 5px 6px 5px 12px; gap: 7px; }
  .hero-search-input-wrap { min-width: 80px; }
}
</style>
