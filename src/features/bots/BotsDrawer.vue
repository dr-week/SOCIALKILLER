<template>
  <aside v-if="open" class="bots-drawer" aria-label="Bots Drawer">
    <div class="bots-drawer-head">
      <button type="button" class="bots-new-chat" @click="$emit('newChat')">
        <Plus :size="14" />
        <span>New Chat</span>
      </button>
      <button type="button" class="bots-icon-btn" aria-label="Collapse Bots Drawer" @click="$emit('close')">
        <PanelLeftClose :size="15" />
      </button>
    </div>

    <div class="bots-drawer-scroll">
      <div class="bots-sec-head">
        <span>MY BOTS</span>
        <button type="button" class="bots-link-btn" @click="$emit('openCreate')">+ Create Bot</button>
      </div>
      <div class="bots-list">
        <button
          v-for="b in bots"
          :key="b.id"
          type="button"
          class="bots-row"
          :class="{ 'is-active': b.id === activeBotId }"
          :style="{ '--bot-color': BOT_COLOR_HEX[b.color] }"
          @click="$emit('selectBot', b.id)"
        >
          <span class="bot-color-dot"></span>
          <span class="bots-row-label">{{ b.name }}</span>
        </button>
      </div>

      <div class="bots-sec-head"><span>RECENT CHATS</span></div>
      <div class="bots-list">
        <button
          v-for="t in threads"
          :key="t.id"
          type="button"
          class="bots-row bots-thread-row"
          :class="{ 'is-active': t.id === activeThreadId }"
          :style="{ '--bot-color': colorFor(t.botId) }"
          @click="$emit('selectThread', t)"
        >
          <span class="bot-color-dot"></span>
          <span class="bots-row-label">{{ t.title }}</span>
        </button>
        <p v-if="!threads.length" class="bots-drawer-empty">No recent chats yet</p>
      </div>

      <div class="bots-sec-head"><span>REPORTS</span></div>
      <div class="bots-list">
        <button
          v-for="r in reports"
          :key="r.id"
          type="button"
          class="bots-row bots-thread-row"
          :style="{ '--bot-color': colorFor(r.botId) }"
          @click="$emit('openReport', r)"
        >
          <FileText :size="13" />
          <span class="bots-row-label">{{ r.title }}</span>
        </button>
        <p v-if="!reports.length" class="bots-drawer-empty">Generated reports appear here</p>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { FileText, PanelLeftClose, Plus } from 'lucide-vue-next'
import { BOT_COLOR_HEX, type BotChatThread, type BotProfile, type BotReportItem } from './bot-roster'

const props = defineProps<{
  open: boolean
  bots: BotProfile[]
  threads: BotChatThread[]
  reports: BotReportItem[]
  activeBotId: string
  activeThreadId: string | null
}>()

defineEmits<{
  (e: 'close'): void
  (e: 'newChat'): void
  (e: 'openCreate'): void
  (e: 'selectBot', id: string): void
  (e: 'selectThread', t: BotChatThread): void
  (e: 'openReport', r: BotReportItem): void
}>()

function colorFor(botId: string) {
  const bot = props.bots.find(b => b.id === botId)
  return bot ? BOT_COLOR_HEX[bot.color] : BOT_COLOR_HEX.slate
}
</script>
