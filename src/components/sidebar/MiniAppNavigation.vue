<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import type { View } from '../../types'
import { SIDEBAR_GROUPS, type SidebarNavItem } from '../../features/app-shell/sidebar-groups'
import { isAudienceView } from '../../features/app-shell/mini-app-routes'
import { createAppColorTokens } from '../../shared/theme/app-colors'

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

function itemStyle(accent: string) {
  const tokens = createAppColorTokens(accent)
  return {
    '--app-accent': tokens.base,
    '--app-icon-well-bg': tokens.iconWellBg,
    '--app-border-glow': tokens.borderGlow,
  }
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
        :style="itemStyle(item.accent)"
        :title="collapsed ? item.label : undefined"
        :aria-current="isActive(item, activeView) ? 'page' : undefined"
        @click="emit('select', item.view)"
      >
        <span class="mini-app-nav-icon"><component :is="item.icon" :size="17" /></span>
        <span class="mini-app-nav-label">{{ item.label }}</span>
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
.mini-app-nav-item { display: flex; min-height: 40px; align-items: center; gap: 10px; padding: 0 9px; border: 1px solid transparent; border-radius: 12px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; font-weight: 600; text-align: left; transition: transform 220ms cubic-bezier(0.32, 0.72, 0, 1), background 240ms ease, color 240ms ease, border-color 320ms ease, box-shadow 320ms ease; }
.mini-app-nav-label { white-space: nowrap; opacity: 1; transform: translate3d(0, 0, 0); transition: opacity 220ms cubic-bezier(0.32, 0.72, 0, 1) 40ms, transform 220ms cubic-bezier(0.32, 0.72, 0, 1) 40ms; }
.mini-app-navigation--collapsed .mini-app-nav-item { width: 40px; height: 40px; min-height: 40px; margin: 0 auto; justify-content: center; gap: 0; padding: 0; border: 0; border-radius: 12px; background: transparent; box-shadow: none; }
.mini-app-navigation--collapsed .mini-app-nav-label { width: 0; overflow: hidden; opacity: 0; transform: translate3d(-6px, 0, 0); transition: opacity 90ms ease, transform 90ms ease; }
.mini-app-navigation--collapsed .mini-app-nav-item:hover { transform: none; background: transparent; }
.mini-app-navigation--collapsed .mini-app-nav-icon { width: 40px; height: 40px; border-radius: 12px; }
.mini-app-navigation--collapsed .mini-app-nav-item--active,
.mini-app-navigation--collapsed .mini-app-nav-item--active:hover { border: 0; background: transparent; box-shadow: none; }
.mini-app-navigation--collapsed .mini-app-nav-item--active .mini-app-nav-icon {
  border-color: var(--active-accent, var(--app-accent));
  background: var(--active-accent, var(--app-accent));
  color: #0B0B0F;
  box-shadow: 0 0 18px var(--active-accent-glow, rgba(249, 115, 22, 0.35));
}
.mini-app-nav-item:hover { transform: translateX(2px); background: rgba(255, 255, 255, 0.04); color: var(--ink); }
.mini-app-nav-item:hover .mini-app-nav-icon { border-color: var(--app-border-glow); background: color-mix(in srgb, var(--app-accent) 20%, transparent); color: var(--app-accent); }
.mini-app-nav-item--active { border-color: var(--active-border-glow, var(--app-border-glow)); background: linear-gradient(135deg, color-mix(in srgb, var(--active-accent, var(--app-accent)) 20%, transparent), color-mix(in srgb, var(--active-accent, var(--app-accent)) 7%, transparent)); backdrop-filter: blur(12px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 4px 18px var(--active-accent-glow, rgba(249, 115, 22, 0.25)); color: var(--ink); }
.mini-app-nav-icon { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 9px; border: 1px solid color-mix(in srgb, var(--app-border-glow) 50%, rgba(255, 255, 255, 0.06)); background: var(--app-icon-well-bg); color: var(--app-accent); transition: background .25s ease, color .25s ease, border-color .35s ease, box-shadow .35s ease; }
.mini-app-nav-item--active .mini-app-nav-icon { border-color: var(--active-border-glow, var(--app-border-glow)); background: color-mix(in srgb, var(--active-accent, var(--app-accent)) 24%, transparent); color: var(--active-accent, var(--app-accent)); box-shadow: 0 0 14px var(--active-accent-glow, rgba(249, 115, 22, 0.28)); }
@media (prefers-reduced-motion: reduce) { .mini-app-navigation::-webkit-scrollbar-thumb, .mini-app-nav-item, .mini-app-nav-icon { transition: none; } .mini-app-nav-item:hover { transform: none; } }
</style>
