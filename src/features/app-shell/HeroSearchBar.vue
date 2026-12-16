<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'submit', value: string): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)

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
    <input
      ref="inputRef"
      :value="props.modelValue"
      type="search"
      placeholder="Search apps, accounts, or workflows..."
      aria-label="Search apps, accounts, or workflows"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <kbd aria-hidden="true">/</kbd>
  </form>
</template>

<style scoped>
.hero-search {
  display: flex;
  width: min(460px, 100%);
  height: 42px;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 0 14px;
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

.hero-search input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font-size: 12.5px;
}

.hero-search input::placeholder { color: var(--muted); }

.hero-search kbd {
  flex: 0 0 auto;
  padding: 2px 6px;
  border: 1px solid var(--glass-border);
  border-radius: 5px;
  color: var(--muted);
  font: 600 10px/1.2 inherit;
}

.hero-search:focus-within kbd { opacity: 0; }
</style>
