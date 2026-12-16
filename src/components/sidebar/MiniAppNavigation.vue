<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { View } from '../../types'
import { SIDEBAR_GROUPS, type SidebarNavItem } from '../../features/app-shell/sidebar-groups'
import { isAudienceView } from '../../features/app-shell/mini-app-routes'

defineProps<{ activeView: View; collapsed?: boolean }>()
const emit = defineEmits<{ (event: 'select', view: View): void }>()
const isScrolling = ref(false)
let scrollTimer: ReturnType<typeof setTimeout> | undefined

function revealScrollIndicator() {
  isScrolling.value = true
  if (scrollTimer) clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => { isScrolling.value = false; scrollTimer = undefined }, 700)
}

function isActive(item: SidebarNavItem, activeView: View) {
  if (item.view === activeView) return true
  if (item.matchViews?.includes(activeView)) return true
  return item.id === 'insights' && isAudienceView(activeView)
}

onBeforeUnmount(() => { if (scrollTimer) clearTimeout(scrollTimer) })
</script>

<template>
  <nav
    class="mini-app-navigation"
    :class="{ 'mini-app-navigation--scrolling': isScrolling, 'mini-app-navigation--collapsed': collapsed }"
    aria-label="Main workspace navigation"
    @scroll.passive="revealScrollIndicator"
  >
    <div v-for="(group, idx) in SIDEBAR_GROUPS" :key="group.label" class="nav-group" :class="{ 'nav-group--spaced': idx > 0 }">
      <p v-if="!collapsed" class="navigation-label">{{ group.label }}</p>
      <button
        v-for="item in group.items"
        :key="item.id"
        type="button"
        class="mini-app-nav-item"
        :class="{ 'mini-app-nav-item--active': isActive(item, activeView) }"
        :style="{ '--app-accent': item.accent }"
        :title="collapsed ? item.label : undefined"
        :aria-current="isActive(item, activeView) ? 'page' : undefined"
        @click="emit('select', item.view)"
      >
        <span class="mini-app-nav-icon"><component :is="item.icon" :size="17" /></span>
        <span v-if="!collapsed" class="mini-app-nav-label">{{ item.label }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped>
.mini-app-navigation { display: grid; align-content: start; gap: 4px; padding: 6px 0; overflow-y: auto; scrollbar-color: transparent transparent; scrollbar-width: thin; }
.mini-app-navigation::-webkit-scrollbar { width: 4px; }
.mini-app-navigation::-webkit-scrollbar-track { background: transparent; }
.mini-app-navigation::-webkit-scrollbar-thumb { border-radius: 99px; background: transparent; transition: background-color .3s ease; }
.mini-app-navigation--scrolling { scrollbar-color: color-mix(in srgb, var(--muted) 30%, transparent) transparent; }
.mini-app-navigation--scrolling::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--muted) 30%, transparent); }
.nav-group { display: grid; gap: 4px; }
.nav-group--spaced { margin-top: 16px; }
.navigation-label { margin: 0 0 4px; padding: 0 10px; color: var(--muted); font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.mini-app-nav-item { display: flex; min-height: 40px; align-items: center; gap: 10px; padding: 0 9px; border: 1px solid transparent; border-radius: 11px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; font-weight: 600; text-align: left; transition: background .16s, color .16s, border-color .16s; }
.mini-app-navigation--collapsed .mini-app-nav-item { justify-content: center; padding: 0; }
.mini-app-nav-item:hover { background: var(--surface-raised); color: var(--ink); }
.mini-app-nav-item--active { border-color: color-mix(in srgb, var(--app-accent) 30%, transparent); background: color-mix(in srgb, var(--app-accent) 12%, var(--surface)); color: var(--ink); }
.mini-app-nav-icon { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 9px; background: color-mix(in srgb, var(--app-accent) 10%, var(--surface-raised)); color: var(--app-accent); transition: box-shadow .16s; }
.mini-app-nav-item--active .mini-app-nav-icon { background: color-mix(in srgb, var(--app-accent) 18%, var(--surface)); box-shadow: 0 0 16px color-mix(in srgb, var(--app-accent) 15%, transparent); }
@media (prefers-reduced-motion: reduce) { .mini-app-navigation::-webkit-scrollbar-thumb { transition: none; } }
</style>
