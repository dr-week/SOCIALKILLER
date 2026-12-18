<script setup lang="ts">
import { computed, ref } from 'vue'
import { TooltipProvider } from 'reka-ui'
import AppSidebar from './components/AppSidebar.vue'
import AppTopbar from './components/AppTopbar.vue'
import BrandProfileModal from './components/BrandProfileModal.vue'
import AppWorkspaceContent from './features/app-shell/AppWorkspaceContent.vue'
import UiToastHost from './shared/ui/UiToastHost.vue'
import { rankFuzzyItems } from './shared/search/fuzzy-search'
import { appIdForView } from './features/app-shell/mini-app-routes'
import { APP_NAVIGATION } from './features/app-shell/mini-apps'
import { useAppController } from './features/app-shell/useAppController'
import { useDemoMode } from './domain/demo-mode'
import './shared/motion/motion.scss'

const { isDemoMode } = useDemoMode()
const demoDismissed = ref(false)
const sidebarCollapsed = ref(localStorage.getItem('socialkiller_sidebar_collapsed') === '1')
function toggleSidebarCollapse() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  try { localStorage.setItem('socialkiller_sidebar_collapsed', sidebarCollapsed.value ? '1' : '0') } catch {}
}
const controller = useAppController()
const {
  activeView, menuOpen, search, fileInput, backupFileInput, currentTheme, setTheme, currentAccent, setAccent,
  createCompanyWorkspace, updateWorkspaceArchive, handleSaveBrandContext,
  handleRunBrandResearch, onFilesChange, showProfileModal
} = controller
const activeMiniApp = computed(() => APP_NAVIGATION.find(app => app.id === appIdForView(activeView.value)))
const {
  currentAccountUsername, followers, following, notFollowingBack, savedAccountsList,
  switchAccount, removeAccount, refreshCurrentAccount, resetData
} = controller.audience
const { databaseStats, cleanExpiredCache, exportDatabaseBackup, restoreDatabaseBackup } = controller.database
const { brands, archivedBrands, activeBrand, selectBrand } = controller.workspaces

function handleSearchSubmit(query: string) {
  const q = query.trim()
  if (!q) return
  const [match] = rankFuzzyItems(
    APP_NAVIGATION.filter(app => app.id !== 'home'),
    q,
    app => [app.label, app.category, app.description]
  )
  if (match) {
    activeView.value = match.view
    search.value = ''
  }
}
</script>

<template>
  <TooltipProvider :delay-duration="220">
  <div
    class="app-shell"
    :class="{ 'app-shell--collapsed': sidebarCollapsed, 'app-shell--presentation': activeView === 'manifesto' || activeView === 'landing' }"
    @keydown.esc="menuOpen = false; showProfileModal = false"
    :data-theme="currentTheme"
    :data-accent="currentAccent"
    :data-active-visual="activeMiniApp?.visual"
    :style="{ '--mini-app-context-accent': activeMiniApp?.accent }"
  >
    <div class="ambient-backdrop" aria-hidden="true"></div>
    <AppSidebar
      v-if="activeView !== 'manifesto' && activeView !== 'landing'"
      v-model:activeView="activeView"
      v-model:menuOpen="menuOpen"
      :collapsed="sidebarCollapsed"
      :current-account-username="currentAccountUsername"
      :followers-count="followers.length"
      :database-stats="databaseStats"
      :accounts="savedAccountsList"
      :current-theme="currentTheme"
      :current-accent="currentAccent"
      @toggle-collapse="toggleSidebarCollapse"
      @switch-account="switchAccount"
      @remove-account="removeAccount"
      @refresh-current-account="refreshCurrentAccount"
      @reset-data="resetData"
      @clean-expired-cache="cleanExpiredCache"
      @export-database-backup="exportDatabaseBackup"
      @trigger-restore="backupFileInput?.click()"
      @set-theme="setTheme"
      @set-accent="setAccent"
    />

    <main class="main-area">
      <AppTopbar
        v-if="activeView !== 'app-launcher' && activeView !== 'manifesto' && activeView !== 'landing'"
        v-model:menuOpen="menuOpen"
        v-model:searchQuery="search"
        :has-data="followers.length > 0 || following.length > 0"
        :brands="brands"
        :active-brand="activeBrand"
        @update:active-view="activeView = $event"
        @search-submit="handleSearchSubmit"
        @select-brand="selectBrand"
        @create-brand="createCompanyWorkspace"
      />
      <div class="content-wrap" :class="{ 'content-wrap--bleed': activeView === 'bots' || activeView === 'manifesto' || activeView === 'landing' }">
        <BrandProfileModal
          v-if="showProfileModal"
          :brand="activeBrand"
          @close="showProfileModal = false"
          @save-context="handleSaveBrandContext"
          @run-research="handleRunBrandResearch"
        />
        <AppWorkspaceContent :controller="controller" @open-profile="showProfileModal = true" />
      </div>
    </main>

    <input ref="fileInput" class="visually-hidden" type="file" accept=".zip,.json,application/zip,application/json" multiple @change="onFilesChange">
    <input ref="backupFileInput" type="file" accept=".json" style="display: none;" @change="restoreDatabaseBackup">
    <UiToastHost />
  </div>
  </TooltipProvider>
</template>
