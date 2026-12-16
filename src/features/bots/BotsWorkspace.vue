<template>
  <div class="bots-shell-layout">
    <BotsDrawer
      :open="drawerOpen"
      :bots="bots"
      :threads="threads"
      :reports="reports"
      :activeBotId="activeBotId"
      :activeThreadId="activeThreadId"
      @close="drawerOpen = false"
      @newChat="newChat"
      @openCreate="showCreateModal = true"
      @selectBot="selectBot"
      @selectThread="selectThread"
      @openReport="openReport"
    />

    <section class="bots-canvas">
      <header class="bots-topbar">
        <div class="bots-topbar-left">
          <button v-if="!drawerOpen" type="button" class="bots-icon-btn" aria-label="Open Bots Drawer" @click="drawerOpen = true">
            <PanelLeftOpen :size="16" />
          </button>
          <span class="bot-color-dot" :style="{ background: BOT_COLOR_HEX[activeBot.color] }"></span>
          <strong>{{ activeBot.name }}</strong>
        </div>
        <select v-model="mode" class="bots-mode-select" aria-label="Model mode">
          <option value="Fast">Fast</option>
          <option value="Auto">Auto</option>
          <option value="Deep">Deep</option>
        </select>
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

          <div v-for="m in messages" :key="m.id" :class="['bot-msg', `is-${m.role}`]">
            <div v-if="m.attachments?.length" class="bots-attachments" style="margin-bottom:4px;">
              <span v-for="a in m.attachments" :key="a.id" class="bots-att-chip">{{ a.name }}</span>
            </div>
            <div class="bot-msg-text">{{ m.text }}</div>
          </div>
        </div>
      </div>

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
    </section>

    <CreateBotModal :open="showCreateModal" @close="showCreateModal = false" @create="createBot" />
  </div>
</template>

<script setup lang="ts">
import { PanelLeftOpen } from 'lucide-vue-next'
import { BOT_COLOR_HEX } from './bot-roster'
import { useBotsWorkspace } from './useBotsWorkspace'
import BotsDrawer from './BotsDrawer.vue'
import BotComposer from './BotComposer.vue'
import CreateBotModal from './CreateBotModal.vue'
import './bots.scss'

const {
  bots, threads, reports, activeBotId, activeBot, activeThreadId, drawerOpen,
  showCreateModal, mode, status, input, attachments, isRecording, messages,
  selectBot, newChat, selectThread, openReport, createBot, addFiles, removeAttachment, toggleRecording, send
} = useBotsWorkspace()
</script>
