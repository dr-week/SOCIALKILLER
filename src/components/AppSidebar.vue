<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Settings } from 'lucide-vue-next'
import type { View, AccountSummary, AccentTheme, ThemeMode } from '../types'
import SidebarSettingsPanel from './sidebar/SidebarSettingsPanel.vue'
import SidebarProfilePanel from './sidebar/SidebarProfilePanel.vue'
import MiniAppNavigation from './sidebar/MiniAppNavigation.vue'
import { useUserStorage } from '../domain/storage/user-storage'
import { animatePressRipple } from '../shared/motion/items'
import { getActiveColorTokens } from '../shared/theme/app-colors'

const props = defineProps<{
  activeView: View
  menuOpen: boolean
  collapsed?: boolean
  currentAccountUsername: string
  followersCount: number
  databaseStats: { bytes: number; display: string }
  accounts: AccountSummary[]
  currentTheme: ThemeMode
  currentAccent: AccentTheme
}>()

const emit = defineEmits<{
  (e: 'update:activeView', val: View): void
  (e: 'update:menuOpen', val: boolean): void
  (e: 'toggleCollapse'): void
  (e: 'switchAccount', username: string): void
  (e: 'removeAccount', username: string): void
  (e: 'refreshCurrentAccount'): void
  (e: 'resetData'): void
  (e: 'cleanExpiredCache'): void
  (e: 'exportDatabaseBackup'): void
  (e: 'triggerRestore'): void
  (e: 'setTheme', val: ThemeMode): void
  (e: 'setAccent', val: AccentTheme): void
}>()

const { currentUser } = useUserStorage()
const panelMode = ref<'nav' | 'settings' | 'profile'>('nav')
const isMobile = ref(false)
let mobileMedia: MediaQueryList | undefined
const updateMobile = () => { isMobile.value = mobileMedia?.matches ?? false }
const avatarInitials = computed(() => currentUser.value.name.slice(0, 2).toUpperCase() || 'LG')
const profileTitle = computed(() => currentUser.value.name || 'Local Guest')
const profileSubtitle = computed(() => currentUser.value.provider === 'google' ? 'Google Sync' : 'Sign in / Storage')
const activeColorStyle = computed(() => {
  const tokens = getActiveColorTokens(props.activeView)
  return {
    '--active-accent': tokens.base,
    '--active-border-glow': tokens.borderGlow,
    '--active-edge-beam': tokens.edgeBeam,
    '--active-edge-halo': tokens.edgeBeamHalo,
    '--active-accent-glow': tokens.activeGlow,
  }
})

watch(() => props.menuOpen, isOpen => { if (!isOpen) panelMode.value = 'nav' })
onMounted(() => { mobileMedia = window.matchMedia('(max-width: 820px)'); updateMobile(); mobileMedia.addEventListener('change', updateMobile) })
onUnmounted(() => mobileMedia?.removeEventListener('change', updateMobile))

function closeDrawer() { panelMode.value = 'nav'; emit('update:menuOpen', false) }
function selectView(view: View) { emit('update:activeView', view); closeDrawer() }
const logoSpring = ref(false)
let logoSpringTimer: ReturnType<typeof setTimeout> | undefined
function onLogoToggle(e: MouseEvent) {
  animatePressRipple(e.currentTarget as HTMLElement)
  logoSpring.value = false
  requestAnimationFrame(() => { logoSpring.value = true })
  if (logoSpringTimer) clearTimeout(logoSpringTimer)
  logoSpringTimer = setTimeout(() => { logoSpring.value = false }, 290)
  if (!props.collapsed) panelMode.value = 'nav'
  emit('toggleCollapse')
}
function onProfileClick() {
  if (props.collapsed && !isMobile.value) {
    emit('toggleCollapse')
    setTimeout(() => { panelMode.value = 'profile' }, 180)
    return
  }
  panelMode.value = panelMode.value === 'profile' ? 'nav' : 'profile'
}
</script>

<template>
  <button v-if="menuOpen && isMobile" class="sidebar-backdrop" aria-label="Close navigation drawer" @click="closeDrawer"></button>
  <aside
    id="navigation-drawer"
    class="sidebar"
    :class="{ 'sidebar--open': menuOpen, 'sidebar--collapsed': collapsed && !isMobile }"
    :style="activeColorStyle"
    :aria-hidden="isMobile && !menuOpen"
    :tabindex="isMobile ? -1 : undefined"
    :role="isMobile ? 'dialog' : undefined"
    :aria-modal="isMobile && menuOpen ? 'true' : undefined"
    aria-label="Main navigation"
  >
    <div class="sidebar-header">
      <button type="button" class="brand brand-toggle" :aria-expanded="!collapsed" aria-label="Toggle navigation drawer" @click="onLogoToggle">
        <span class="brand-orbital"><img class="brand-mark" :class="{ 'brand-mark--spring': logoSpring }" src="/branding/social-base-logo.png" alt="" /></span>
        <span v-if="!collapsed || isMobile" class="brand-text">SOCIAL<span class="brand-accent">KILLER</span></span>
      </button>
    </div>

    <Transition name="panel-slide" mode="out-in">
      <MiniAppNavigation v-if="panelMode === 'nav'" :active-view="activeView" :collapsed="collapsed && !isMobile" @select="selectView" />
      <SidebarProfilePanel v-else-if="panelMode === 'profile'" @back="panelMode = 'nav'" />
      <SidebarSettingsPanel
        v-else
        :current-theme="currentTheme" :current-accent="currentAccent" :database-stats="databaseStats"
        :accounts="accounts" :current-account-username="currentAccountUsername"
        @back="panelMode = 'nav'" @set-theme="emit('setTheme', $event)" @set-accent="emit('setAccent', $event)"
        @remove-account="emit('removeAccount', $event)" @refresh-current-account="emit('refreshCurrentAccount')"
        @clean-expired-cache="emit('cleanExpiredCache')" @export-database-backup="emit('exportDatabaseBackup')"
        @trigger-restore="emit('triggerRestore')" @reset-data="emit('resetData')"
        @open-view="selectView($event)"
      />
    </Transition>

    <div class="sidebar-bottom">
      <div class="sidebar-footer-row">
        <button v-if="panelMode === 'nav' && (!collapsed || isMobile)" class="settings-toggle-btn" title="Settings" aria-label="Settings" @click="panelMode = 'settings'">
          <Settings :size="15" />
        </button>

        <button type="button" class="profile-card" title="Account &amp; Storage Profile" @click="onProfileClick">
          <img v-if="currentUser.picture" :src="currentUser.picture" :alt="profileTitle" class="avatar" style="object-fit:cover" referrerpolicy="no-referrer" />
          <div v-else class="avatar">{{ avatarInitials }}</div>
          <div v-if="!collapsed || isMobile" class="profile-info">
            <strong>{{ profileTitle }}</strong>
            <span>{{ profileSubtitle }}</span>
          </div>
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped lang="scss" src="./sidebar/app-sidebar.scss"></style>
