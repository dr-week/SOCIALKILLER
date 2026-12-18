<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from 'vue'
import type { AppController } from './useAppController'
import { getSidebarIndex } from './sidebar-groups'
import { useUserStorage } from '../../domain/storage/user-storage'
import MiniAppLauncher from './MiniAppLauncher.vue'
import TabbedWorkspace from './TabbedWorkspace.vue'

const AudienceAuditWorkspace = defineAsyncComponent(() => import('./AudienceAuditWorkspace.vue'))
const ConnectionsWorkspace = defineAsyncComponent(() => import('./ConnectionsWorkspace.vue'))
const ScriptStudioWorkspace = defineAsyncComponent(() => import('./ScriptStudioWorkspace.vue'))
const WorkflowStudioWorkspace = defineAsyncComponent(() => import('./WorkflowStudioWorkspace.vue'))
const WorkspaceOverview = defineAsyncComponent(() => import('./WorkspaceOverview.vue'))
const DesignSystemWorkspace = defineAsyncComponent(() => import('../design-system/DesignSystemWorkspace.vue'))
const AssetManagerWorkspace = defineAsyncComponent(() => import('../asset-manager/AssetManagerWorkspace.vue'))
const AutomationStudioWorkspace = defineAsyncComponent(() => import('../automation/AutomationStudioWorkspace.vue'))
const AndroidBuildStudioWorkspace = defineAsyncComponent(() => import('../android-studio/AndroidBuildStudioWorkspace.vue'))
const LeadsWorkspace = defineAsyncComponent(() => import('../leads/LeadsWorkspace.vue'))
const AdsWorkspace = defineAsyncComponent(() => import('../ads/AdsWorkspace.vue'))
const AiChatWorkspace = defineAsyncComponent(() => import('../ai-chat/AiChatWorkspace.vue'))
const BotsWorkspace = defineAsyncComponent(() => import('../bots/BotsWorkspace.vue'))
const SocialPublisher = defineAsyncComponent(() => import('../../components/SocialPublisher.vue'))
const CommunityInbox = defineAsyncComponent(() => import('../../components/CommunityInbox.vue'))
const CreativeHub = defineAsyncComponent(() => import('../../components/CreativeHub.vue'))
const ProfileScanner = defineAsyncComponent(() => import('../../components/ProfileScanner.vue'))
const ManifestoDeck = defineAsyncComponent(() => import('../manifesto/ManifestoDeck.vue'))
const LandingPage = defineAsyncComponent(() => import('../landing/LandingPage.vue'))

const props = defineProps<{ controller: AppController }>()
const emit = defineEmits<{ (event: 'open-profile'): void }>()
const { currentUser } = useUserStorage()
const { activeView, menuOpen, search, workspaces, assignCompanyAccount, audience, createCompanyWorkspace } = props.controller
const { currentTheme, currentAccent, setTheme, setAccent } = props.controller
const {
  brands, activeBrand, selectBrand,
  currentScript, currentJourney, generateScript, generateJourney,
  generatingScript, generatingJourney
} = workspaces
const viewTransitionName = ref<'view-slide-down' | 'view-slide-up'>('view-slide-down')
watch(activeView, (nextView, prevView) => {
  if (!prevView || nextView === prevView) return
  viewTransitionName.value = getSidebarIndex(nextView) >= getSidebarIndex(prevView) ? 'view-slide-down' : 'view-slide-up'
})
</script>

<template>
  <Transition :name="viewTransitionName" mode="out-in">
    <LandingPage
      v-if="activeView === 'landing'"
      @launch-app="activeView = 'app-launcher'"
      @open-bots="activeView = 'bots'"
      @open-manifesto="activeView = 'manifesto'"
    />
    <MiniAppLauncher
      v-else-if="activeView === 'app-launcher'"
      :active-brand-name="activeBrand.name"
      :active-brand="activeBrand"
      :brands="brands"
      :search-query="search"
      @open-app="activeView = $event"
      @update:search-query="search = $event"
      @select-brand="selectBrand"
      @create-brand="createCompanyWorkspace"
      @toggle-menu="menuOpen = !menuOpen"
    />
    <ManifestoDeck
      v-else-if="activeView === 'manifesto'"
      @exit="activeView = 'app-launcher'"
      @open-bots="activeView = 'bots'"
    />
    <SocialPublisher
      v-else-if="activeView === 'social-publisher'"
      :key="activeBrand.id" :brand-id="activeBrand.id" :brand-accounts="activeBrand.accounts"
      :brand-handle="activeBrand.name" :brand-tone="activeBrand.purpose.toneOfVoice" :search-query="search" initial-tab="compose"
      @update-brand-account="assignCompanyAccount" @open-connections="activeView = 'connections'"
    />
    <CommunityInbox
      v-else-if="activeView === 'community-inbox'"
      :key="activeBrand.id" :brand-id="activeBrand.id" :brand-name="activeBrand.name"
      :brand-tone="activeBrand.purpose.toneOfVoice"
    />
    <ConnectionsWorkspace
      v-else-if="activeView === 'connections'"
      :key="activeBrand.id" :brand-id="activeBrand.id" :brand-name="activeBrand.name"
      :brand-accounts="activeBrand.accounts" @update-brand-account="assignCompanyAccount"
    />
    <WorkflowStudioWorkspace v-else-if="activeView === 'workflows'" :brand-id="activeBrand.id" :brand-name="activeBrand.name" />
    <DesignSystemWorkspace
      v-else-if="activeView === 'design-system'"
      :theme="currentTheme" :accent="currentAccent"
      @set-theme="setTheme" @set-accent="setAccent"
    />
    <AssetManagerWorkspace v-else-if="activeView === 'asset-manager'" />
    <AutomationStudioWorkspace v-else-if="activeView === 'automation-studio'" :brand-id="activeBrand.id" :brand-name="activeBrand.name" />
    <AndroidBuildStudioWorkspace v-else-if="activeView === 'android-studio'" />
    <LeadsWorkspace
      v-else-if="activeView === 'leads'"
      :key="activeBrand.id" :brand-id="activeBrand.id" :brand-name="activeBrand.name"
    />
    <AdsWorkspace v-else-if="(activeView as string) === 'ads'" />
    <AiChatWorkspace v-else-if="(activeView as string) === 'ai-assistant'" />
    <BotsWorkspace v-else-if="activeView === 'bots'" :key="`${currentUser.id}:${activeBrand.id}`" :brand-id="activeBrand.id" :brand-name="activeBrand.name" :user-id="currentUser.id" />
    <TabbedWorkspace v-else-if="activeView === 'insights'" :tabs="[{ id: 'audit', label: 'Audience Audit' }, { id: 'scout', label: 'Profile Scout' }]">
      <template #default="{ activeTab }">
        <div v-if="activeTab === 'audit'" class="audience-workspace-root"><AudienceAuditWorkspace :controller="controller" /></div>
        <ProfileScanner v-else />
      </template>
    </TabbedWorkspace>
    <TabbedWorkspace v-else-if="activeView === 'content-hub'" :tabs="[{ id: 'content', label: 'Content' }, { id: 'scripts', label: 'Scripts' }]">
      <template #default="{ activeTab }">
        <CreativeHub v-if="activeTab === 'content'" :brand-handle="activeBrand.name" :search-query="search" />
        <ScriptStudioWorkspace v-else :brand="activeBrand" :script="currentScript" :journey="currentJourney" :generating-script="generatingScript" :generating-journey="generatingJourney" @generate-script="generateScript" @generate-journey="generateJourney" />
      </template>
    </TabbedWorkspace>
    <TabbedWorkspace v-else-if="activeView === 'brand-assets'" :tabs="[{ id: 'assets', label: 'Assets' }, { id: 'design', label: 'Design System' }]">
      <template #default="{ activeTab }">
        <AssetManagerWorkspace v-if="activeTab === 'assets'" />
        <DesignSystemWorkspace v-else :theme="currentTheme" :accent="currentAccent" @set-theme="setTheme" @set-accent="setAccent" />
      </template>
    </TabbedWorkspace>
    <TabbedWorkspace v-else-if="activeView === 'automations-hub'" :tabs="[{ id: 'workflows', label: 'Workflows' }, { id: 'studio', label: 'Automation Studio' }]">
      <template #default="{ activeTab }">
        <WorkflowStudioWorkspace v-if="activeTab === 'workflows'" :brand-id="activeBrand.id" :brand-name="activeBrand.name" />
        <AutomationStudioWorkspace v-else :brand-id="activeBrand.id" :brand-name="activeBrand.name" />
      </template>
    </TabbedWorkspace>
    <CreativeHub v-else-if="activeView === 'content-studio'" :brand-handle="activeBrand.name" :search-query="search" />
    <ScriptStudioWorkspace
      v-else-if="activeView === 'script-studio'" :brand="activeBrand"
      :script="currentScript" :journey="currentJourney"
      :generating-script="generatingScript" :generating-journey="generatingJourney"
      @generate-script="generateScript" @generate-journey="generateJourney"
    />
    <ProfileScanner v-else-if="activeView === 'profile-scout'" />
    <WorkspaceOverview
      v-else-if="activeView === 'workspaces'"
      :brand="activeBrand"
      :audience-handle="audience.currentAccountUsername.value"
      :audience-followers-count="audience.followers.value.length"
      :audience-unfollowers-count="audience.notFollowingBack.value.length"
      @edit-profile="emit('open-profile')"
      @open-audience="activeView = 'overview'"
    />
    <div v-else class="audience-workspace-root">
      <AudienceAuditWorkspace :controller="controller" />
    </div>
  </Transition>
</template>
