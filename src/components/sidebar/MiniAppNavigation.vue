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
.navigation-label { margin: 0 0 4px; padding: 0 10px; color: var(--muted); opacity: 0.55; font-size: 10.5px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; }
.mini-app-nav-item { display: flex; min-height: 40px; align-items: center; gap: 10px; padding: 0 9px; border: 1px solid transparent; border-radius: 12px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; font-weight: 600; text-align: left; transition: transform .16s ease, background .16s, color .16s, border-color .16s, box-shadow .16s; }
.mini-app-navigation--collapsed .mini-app-nav-item { justify-content: center; padding: 0; }
.mini-app-nav-item:hover { transform: translateX(2px); background: rgba(255, 255, 255, 0.04); color: var(--ink); }
.mini-app-nav-item:hover .mini-app-nav-icon { border-color: rgba(255, 107, 53, 0.35); background: rgba(255, 107, 53, 0.12); color: #FF6B35; }
.mini-app-nav-item--active { border-color: rgba(255, 107, 53, 0.42); background: linear-gradient(135deg, rgba(255, 107, 53, 0.16), rgba(255, 77, 109, 0.08)); backdrop-filter: blur(12px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 18px rgba(255, 107, 53, 0.12); color: var(--ink); }
.mini-app-nav-icon { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 9px; border: 1px solid rgba(255, 255, 255, 0.07); background: rgba(255, 255, 255, 0.04); color: rgba(255, 255, 255, 0.72); transition: background .16s, color .16s, border-color .16s, box-shadow .16s; }
.mini-app-nav-item--active .mini-app-nav-icon { border-color: rgba(255, 107, 53, 0.45); background: linear-gradient(135deg, rgba(255, 107, 53, 0.24), rgba(255, 77, 109, 0.16)); color: #FF7A45; box-shadow: 0 0 14px rgba(255, 107, 53, 0.22); }
@media (prefers-reduced-motion: reduce) { .mini-app-navigation::-webkit-scrollbar-thumb, .mini-app-nav-item { transition: none; } .mini-app-nav-item:hover { transform: none; } }
</style>
