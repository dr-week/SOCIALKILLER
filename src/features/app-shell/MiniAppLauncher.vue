<script setup lang="ts">
import { ArrowRight, Clock3, ExternalLink, Layers, Menu } from 'lucide-vue-next'
import HeroHeadlineRotator from './HeroHeadlineRotator.vue'
import HeroSearchBar from './HeroSearchBar.vue'
import TopbarBrandSwitcher from '../../components/TopbarBrandSwitcher.vue'
import { useMiniAppLauncher } from './useMiniAppLauncher'
import { vStagger } from '../../shared/motion/items'
import type { BrandProfile } from '../../types/brand'
import type { View } from '../../types'

const props = defineProps<{
  activeBrandName: string
  activeBrand?: BrandProfile
  brands?: BrandProfile[]
  searchQuery?: string
}>()
const emit = defineEmits<{
  (event: 'open-app', view: View): void
  (event: 'update:searchQuery', value: string): void
  (event: 'selectBrand', brandId: string): void
  (event: 'createBrand', name: string, focus: string): void
  (event: 'toggleMenu'): void
}>()

const {
  activeAppId, appStyle, appUrl, availableApps, bentoCardClass,
  endPress, expandedDescription, focusApp, onCardFocusOut, onPointerEnter,
  onPointerLeave, roadmapGroups, startPress, submitSearch
} = useMiniAppLauncher(emit, () => props.searchQuery || '')
</script>

<template>
  <main class="app-launcher">
    <header class="launcher-heading">
      <span class="launcher-heading-bg" aria-hidden="true"></span>
      <div class="launcher-hero-main">
        <div class="launcher-hero-top">
          <button type="button" class="mobile-menu-trigger" aria-label="Open navigation" @click="emit('toggleMenu')">
            <Menu :size="18" />
          </button>
          <TopbarBrandSwitcher
            v-if="activeBrand && brands?.length"
            class="hero-brand-switcher"
            :brands="brands"
            :active-brand="activeBrand"
            @select-brand="emit('selectBrand', $event)"
            @create-brand="(name, focus) => emit('createBrand', name, focus)"
          />
        </div>
        <HeroHeadlineRotator />
        <HeroSearchBar
          :model-value="searchQuery || ''"
          @update:model-value="emit('update:searchQuery', $event)"
          @submit="submitSearch"
        />
      </div>
    </header>

    <section aria-labelledby="available-apps">
      <div class="section-heading">
        <h2 id="available-apps"><Layers :size="15" style="vertical-align: -2px; margin-right: 6px; color: var(--accent-primary);" />Workspaces</h2>
        <span>{{ availableApps.length }} active</span>
      </div>
      <div v-stagger="'floatUp'" class="app-grid app-grid--bento">
        <article
          v-for="(app, idx) in availableApps"
          :key="app.id"
          class="app-card"
          :class="[
            bentoCardClass(app, idx, availableApps.length),
            {
              'app-card--description-open': expandedDescription === app.id,
              'app-card--active': activeAppId === app.id,
              'app-card--dimmed': activeAppId !== null && activeAppId !== app.id
            }
          ]"
          :data-app="app.id"
          :style="appStyle(app)"
          @pointerenter="onPointerEnter($event, app.id)"
          @pointerleave="onPointerLeave($event, app.id)"
          @pointerdown="startPress($event, app.id)"
          @pointerup="endPress($event, app.id)"
          @pointercancel="endPress($event, app.id)"
          @focusin="focusApp(app.id)"
          @focusout="onCardFocusOut($event, app.id)"
        >
          <span class="app-card-art" aria-hidden="true"></span>
          <button class="app-card-open" type="button" :aria-describedby="`app-description-${app.id}`" @click="emit('open-app', app.view)">
            <div class="app-card-head">
              <span class="app-icon"><component :is="app.icon" :size="20" /></span>
              <span class="app-category-tag">{{ app.category }}</span>
            </div>
            <span class="app-status-dot" :title="app.status" aria-hidden="true"></span>
            <strong>{{ app.label }}</strong>
            <span class="launch-link">Open workspace <ArrowRight :size="14" /></span>
          </button>
          <a class="app-new-tab" :href="appUrl(app.view)" target="_blank" rel="noopener noreferrer" :aria-label="`Open ${app.label} in a new tab`" title="Open in a new tab">
            <ExternalLink :size="14" />
          </a>
          <div :id="`app-description-${app.id}`" class="app-tooltip" :class="{ 'app-tooltip--open': expandedDescription === app.id }" role="tooltip">
            <span>{{ app.description }}</span>
          </div>
        </article>
      </div>
    </section>

    <details class="roadmap">
      <summary><span><Clock3 :size="16" /> Planned mini-apps</span><small>Roadmap only · these workspaces are not available yet</small></summary>
      <div v-for="group in roadmapGroups" :key="group.category" class="roadmap-category">
        <h3>{{ group.category }}</h3>
        <div class="roadmap-grid">
          <article v-for="app in group.items" :key="app.id" class="roadmap-card" :style="{ '--app-accent': app.accent }">
            <component :is="app.icon" :size="17" />
            <div><strong>{{ app.label }}</strong><p>{{ app.description }}</p></div>
            <span>Planned</span>
          </article>
        </div>
      </div>
    </details>
  </main>
</template>

<style scoped lang="scss" src="./mini-app-launcher.scss"></style>
<style scoped lang="scss" src="./mini-app-art.scss"></style>
