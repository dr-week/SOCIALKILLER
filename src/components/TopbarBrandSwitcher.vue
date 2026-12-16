<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, ChevronDown, Plus } from 'lucide-vue-next'
import type { BrandProfile } from '../types/brand'
import { vMotion } from '../shared/motion/surfaces'

defineProps<{ brands: BrandProfile[]; activeBrand: BrandProfile }>()
const emit = defineEmits<{
  (e: 'selectBrand', brandId: string): void
  (e: 'createBrand', name: string, focus: string): void
}>()

const open = ref(false)
const creating = ref(false)
const newName = ref('')
const root = ref<HTMLElement | null>(null)

function onSelect(id: string) {
  emit('selectBrand', id)
  open.value = false
}

function submitCreate() {
  const name = newName.value.trim()
  if (!name) return
  emit('createBrand', name, '')
  newName.value = ''
  creating.value = false
  open.value = false
}

function onDocClick(e: MouseEvent) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="brand-switcher">
    <button type="button" class="brand-pill" :aria-expanded="open" aria-haspopup="menu" @click.stop="open = !open">
      <span class="brand-mono">{{ activeBrand.name.slice(0, 2).toUpperCase() }}</span>
      <span class="brand-label">{{ activeBrand.name }}</span>
      <ChevronDown :size="14" class="brand-chev" :class="{ 'is-open': open }" />
    </button>

    <Transition name="popover-ease">
      <div v-if="open" class="brand-popover" role="menu">
        <div class="brand-pop-head">BRAND SANDBOXES</div>
        <button v-for="b in brands" :key="b.id" type="button" role="menuitem" class="brand-pop-item" :class="{ 'is-active': b.id === activeBrand.id }" @click="onSelect(b.id)">
          <span class="brand-mono-sm">{{ b.name.slice(0, 2).toUpperCase() }}</span>
          <span class="brand-pop-name">{{ b.name }}</span>
          <Check v-if="b.id === activeBrand.id" :size="14" class="brand-check" />
        </button>
        <button v-if="!creating" type="button" class="brand-pop-add" @click="creating = true">
          <Plus :size="13" /> New Brand Sandbox
        </button>
        <form v-else class="brand-pop-form" @submit.prevent="submitCreate">
          <input v-model="newName" type="text" placeholder="Brand name..." autofocus maxlength="60" />
          <button type="submit">Add</button>
        </form>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.brand-switcher { position: relative; }
.brand-pill { display: inline-flex; height: 36px; align-items: center; gap: 8px; padding: 0 11px 0 6px; border: 1px solid var(--glass-border); border-radius: 999px; background: var(--surface-raised); color: var(--ink); cursor: pointer; font-size: 12px; font-weight: 600; transition: border-color 240ms var(--ease-smooth), background 240ms var(--ease-smooth), transform 200ms var(--ease-smooth); }
.brand-pill:hover { border-color: var(--accent-primary); }
.brand-mono, .brand-mono-sm { display: grid; width: 24px; height: 24px; place-items: center; border-radius: 999px; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); color: #fff; font-size: 10px; font-weight: 800; }
.brand-mono-sm { width: 22px; height: 22px; font-size: 9px; }
.brand-label { max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.brand-chev { opacity: .7; transition: transform 240ms var(--ease-smooth); }
.brand-chev.is-open { transform: rotate(180deg); }
.brand-popover { position: absolute; right: 0; top: calc(100% + 8px); z-index: 40; min-width: 228px; padding: 8px; border-radius: 16px; border: 1px solid var(--glass-border); background: var(--glass-bg, rgba(16, 17, 26, 0.96)); backdrop-filter: blur(20px); box-shadow: 0 14px 36px rgba(0, 0, 0, .4); display: grid; gap: 4px; }
.brand-pop-head { padding: 4px 8px; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: var(--muted); }
.brand-pop-item { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border: 0; border-radius: 10px; background: transparent; color: var(--ink); cursor: pointer; font-size: 12.5px; text-align: left; transition: background 200ms var(--ease-smooth); }
.brand-pop-item:hover, .brand-pop-item.is-active { background: var(--surface-raised); }
.brand-pop-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.brand-check { color: var(--accent-primary); }
.brand-pop-add { display: flex; align-items: center; gap: 6px; margin-top: 4px; padding: 7px 8px; border-top: 1px solid var(--line); border-right: 0; border-bottom: 0; border-left: 0; background: transparent; color: var(--accent-primary); cursor: pointer; font-size: 12px; font-weight: 600; }
.brand-pop-form { display: flex; gap: 6px; margin-top: 4px; padding-top: 6px; border-top: 1px solid var(--line); }
.brand-pop-form input { flex: 1; min-width: 0; padding: 5px 8px; border-radius: 8px; border: 1px solid var(--glass-border); background: var(--input-bg); color: var(--ink); font-size: 12px; }
.brand-pop-form button { padding: 5px 10px; border-radius: 8px; border: 0; background: var(--accent-primary); color: #fff; font-size: 12px; cursor: pointer; }
</style>
