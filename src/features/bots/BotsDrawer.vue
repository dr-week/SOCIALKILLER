<template>
  <aside v-if="open" class="bots-drawer" aria-label="Bots Workspace Drawer">
    <div class="bots-drawer-title-row">
      <span class="bots-drawer-kicker">BOTS WORKSPACE</span>
      <button type="button" class="bots-icon-btn" aria-label="Collapse Bots Drawer" @click="$emit('close')">
        <PanelLeftClose :size="15" />
      </button>
    </div>

    <div class="bots-drawer-head">
      <button type="button" class="bots-new-chat" @click="$emit('newChat')">
        <Plus :size="14" />
        <span>New Chat</span>
      </button>
    </div>

    <div class="bots-drawer-scroll">
      <div class="bots-sec-head"><span>MY BOTS</span></div>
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
          <span class="bot-square-badge" :style="{ background: BOT_COLOR_HEX[b.color] }">
            <component :is="iconFor(b.icon)" :size="13" />
          </span>
          <span class="bots-row-label">{{ b.name }}</span>
          <span class="bot-tag-pill" :class="{ 'is-active': b.id === activeBotId }">
            {{ b.id === activeBotId ? 'Active' : b.color }}
          </span>
        </button>

        <button type="button" class="bots-create-dashed" @click="$emit('openCreate')">
          <span>+ Create Custom Bot</span>
          <span class="bots-mini-dots">
            <i v-for="c in ['violet', 'cyan', 'amber', 'coral']" :key="c" :style="{ background: BOT_COLOR_HEX[c as keyof typeof BOT_COLOR_HEX] }"></i>
          </span>
        </button>
      </div>

      <div class="bots-sec-head"><span>RECENT CHATS</span></div>
      <div class="bots-list">
        <button
          v-for="t in threads"
          :key="t.id"
          type="button"
          class="bots-row"
          :class="{ 'is-active': t.id === activeThreadId }"
          :style="{ '--bot-color': colorFor(t.botId) }"
          @click="$emit('selectThread', t)"
        >
          <span class="bot-color-dot"></span>
          <span class="bots-row-label">{{ t.title }}</span>
          <span v-if="t.id === activeThreadId" class="bot-tag-pill is-active">Active</span>
        </button>
        <p v-if="!threads.length" class="bots-drawer-empty">No recent chats yet</p>
      </div>

      <div class="bots-sec-head"><span>REPORTS &amp; EXPORTS</span></div>
      <div class="bots-list">
        <button v-for="r in reports" :key="r.id" type="button" class="bots-row" @click="$emit('openReport', r)">
          <span class="bot-color-dot" :style="{ background: colorFor(r.botId) }"></span>
          <span class="bots-row-label">{{ r.title }}</span>
        </button>
        <p v-if="!reports.length" class="bots-drawer-empty">Generated reports appear here</p>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { Bot, Compass, PanelLeftClose, Plus, Sparkles, Terminal, Zap } from 'lucide-vue-next'
import { BOT_COLOR_HEX, type BotChatThread, type BotIconKey, type BotProfile, type BotReportItem } from './bot-roster'

const props = defineProps<{
  open: boolean; bots: BotProfile[]; threads: BotChatThread[]; reports: BotReportItem[]
  activeBotId: string; activeThreadId: string | null
}>()

defineEmits<{
  (e: 'close'): void; (e: 'newChat'): void; (e: 'openCreate'): void
  (e: 'selectBot', id: string): void; (e: 'selectThread', t: BotChatThread): void; (e: 'openReport', r: BotReportItem): void
}>()

const iconMap = { bot: Bot, sparkles: Sparkles, zap: Zap, compass: Compass, terminal: Terminal }
const iconFor = (k: BotIconKey) => iconMap[k] || Bot
const colorFor = (botId: string) => BOT_COLOR_HEX[props.bots.find(b => b.id === botId)?.color || 'slate']
</script>
