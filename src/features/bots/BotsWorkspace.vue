<template>
  <div class="bots-shell-layout">
    <BotsDrawer
      :open="drawerOpen"
      :width="drawerWidth"
      :bots="bots"
      :threads="threads"
      :reports="reports"
      :activeBotId="activeBotId"
      :activeThreadId="activeThreadId"
      @close="drawerOpen = false"
      @resize="setDrawerWidth"
      @resetWidth="resetDrawerWidth"
      @newChat="newChat"
      @openCreate="openCreateBot"
      @editBot="openEditBot"
      @duplicateBot="duplicateBot"
      @deleteBot="deleteBot"
      @selectBot="selectBot"
      @selectThread="selectThread"
      @renameThread="renameThread"
      @deleteThread="deleteThread"
      @openReport="openReport"
    />

    <section class="bots-canvas">
      <header class="bots-topbar">
        <div class="bots-topbar-left">
          <button v-if="!drawerOpen" type="button" class="bots-icon-btn" aria-label="Open Bots Drawer" @click="drawerOpen = true">
            <PanelLeftOpen :size="16" />
          </button>
          <span class="bot-square-badge" :style="{ background: BOT_COLOR_HEX[activeBot.color] }">
            <component :is="activeBotIcon" :size="14" />
          </span>
          <div>
            <div class="bots-topbar-title">
              <strong>{{ activeBot.name }}</strong>
              <span class="bot-color-dot" :style="{ background: BOT_COLOR_HEX[activeBot.color] }"></span>
            </div>
            <div class="bots-topbar-sub">
              <select v-model="mode" class="bots-mode-select" aria-label="Model mode">
                <option value="Fast">Fast · Active Agent</option>
                <option value="Auto">Auto · Active Agent</option>
                <option value="Deep">Deep · Active Agent</option>
              </select>
              <BotRuntimeBar v-model:runtime="runtime" :busy="status === 'thinking' || status === 'waiting'" @stop="stop" />
            </div>
          </div>
        </div>
        <div class="bots-topbar-right">
          <span v-if="isDemoMode" class="bots-demo-pill" title="Backend offline — running in static Demo Mode">Demo Mode</span>
          <button type="button" class="bots-top-pill" :aria-pressed="viewportOpen" @click="viewportOpen = !viewportOpen">
            <Globe :size="13" />
            <span>Live Browser</span>
          </button>
          <button type="button" class="bots-top-pill" @click="drawerOpen = !drawerOpen">
            <FileText :size="13" />
            <span>Artifacts ({{ reports.length }})</span>
          </button>
        </div>
      </header>

      <div class="bots-stream">
        <div class="bots-stream-inner">
          <div v-if="!messages.length" class="bots-empty">
            <h2>{{ activeBot.name }}</h2>
            <p class="bots-muted">{{ activeBot.role }}</p>
            <div class="bots-starter-pills">
              <button v-for="s in activeBot.starters" :key="s" type="button" class="bots-pill-btn" @click="send(s)">{{ s }}</button>
            </div>
          </div>

          <BotMessageCard
            v-for="m in messages"
            :key="m.id"
            :msg="m"
            :botName="activeBot.name"
            :followUps="['Plan 7 Days', 'A/B Variants', 'Queue Draft', 'Run Pre-Flight']"
            @followUp="send($event)"
          />
        </div>
      </div>

      <BotLocalQueueBar :refresh-key="messages.length" @preflight="send($event)" />
      <BotApprovalCard :pending="hitl.pending.value" @approve="hitl.approveAction()" @reject="hitl.rejectAction()" />

      <BotComposer
        v-model="input"
        :attachments="attachments"
        :isRecording="isRecording"
        :loading="status === 'thinking'"
        @send="send()"
        @addFiles="addFiles"
        @removeAttachment="removeAttachment"
        @toggleRecording="toggleRecording"
      />
      <p class="bots-disclaimer">{{ activeBot.name }} runs inside the "{{ props.brandName }}" sandbox. Mutations require HITL approval.</p>
    </section>

    <BotBrowserViewport
      :open="viewportOpen"
      :user-id="props.userId"
      :brand-id="props.brandId"
      :brand-name="props.brandName"
      @close="viewportOpen = false"
    />

    <CreateBotModal :open="showCreateModal" :editingBot="editingBot" @close="showCreateModal = false" @save="saveBot" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Bot, Compass, FileText, Globe, PanelLeftOpen, Sparkles, Terminal, Zap } from 'lucide-vue-next'
import { BOT_COLOR_HEX } from './bot-roster'
import { useBotsWorkspace } from './useBotsWorkspace'
import { useDemoMode } from '../../domain/demo-mode'
import BotsDrawer from './BotsDrawer.vue'
import BotMessageCard from './BotMessageCard.vue'
import BotRuntimeBar from './BotRuntimeBar.vue'
import BotApprovalCard from './BotApprovalCard.vue'
import BotLocalQueueBar from './BotLocalQueueBar.vue'
import BotComposer from './BotComposer.vue'
import CreateBotModal from './CreateBotModal.vue'
import BotBrowserViewport from './viewport/BotBrowserViewport.vue'
import './bots.scss'

const props = withDefaults(
  defineProps<{ brandId?: string; brandName?: string; userId?: string }>(),
  { brandId: 'default', brandName: 'Brand', userId: 'local-guest' },
)
const { isDemoMode } = useDemoMode()
const {
  bots, threads, reports, activeBotId, activeBot, activeThreadId, drawerOpen, drawerWidth, viewportOpen, hitl,
  showCreateModal, editingBot, mode, status, runtime, stop, renameThread, deleteThread, input, attachments, isRecording, messages,
  selectBot, newChat, selectThread, openReport, openCreateBot, openEditBot, saveBot, duplicateBot, deleteBot, setDrawerWidth, resetDrawerWidth, addFiles, removeAttachment, toggleRecording, send
} = useBotsWorkspace(props.brandId, props.brandName, props.userId)

const iconMap = { bot: Bot, sparkles: Sparkles, zap: Zap, compass: Compass, terminal: Terminal }
const activeBotIcon = computed(() => iconMap[activeBot.value.icon] || Bot)
</script>
