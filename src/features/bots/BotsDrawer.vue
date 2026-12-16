<template>
  <aside
    v-if="open"
    v-motion="'slideIn'"
    class="bots-drawer"
    :style="{ width: `${width}px`, flexBasis: `${width}px` }"
    aria-label="Bots Workspace Drawer"
  >
    <div class="bots-resize-handle" title="Drag to resize (double-click to reset)" @pointerdown="startResize" @dblclick="$emit('resetWidth')"></div>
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
        <div
          v-for="b in bots"
          :key="b.id"
          class="bots-row-wrap"
          :class="{ 'is-active': b.id === activeBotId, 'is-menu-open': menuBotId === b.id }"
          :style="{ '--bot-color': BOT_COLOR_HEX[b.color] }"
        >
          <button type="button" class="bots-row-main" @click="$emit('selectBot', b.id)">
            <span class="bot-square-badge" :style="{ background: BOT_COLOR_HEX[b.color] }">
              <component :is="iconFor(b.icon)" :size="13" />
            </span>
            <span class="bots-row-label">{{ b.name }}</span>
          </button>

          <button
            type="button"
            class="bots-more-btn"
            :aria-label="`Options for ${b.name}`"
            :aria-expanded="menuBotId === b.id"
            @click.stop="toggleMenu(b.id)"
          >
            <MoreHorizontal :size="14" />
          </button>

          <div v-if="menuBotId === b.id" v-motion="'popIn'" class="bots-row-menu" role="menu" @click.stop>
            <button type="button" role="menuitem" @click="onEdit(b)"><Pencil :size="12" /> Edit Bot</button>
            <button type="button" role="menuitem" @click="onDuplicate(b)"><Copy :size="12" /> Duplicate</button>
            <button v-if="bots.length > 1 && confirmDeleteId !== b.id" type="button" role="menuitem" class="is-danger" @click="confirmDeleteId = b.id">
              <Trash2 :size="12" /> Delete Bot
            </button>
            <button v-else-if="bots.length > 1" type="button" role="menuitem" class="is-danger" @click="onDelete(b.id)">
              Confirm Delete?
            </button>
          </div>
        </div>

        <button type="button" class="bots-create-dashed" @click="$emit('openCreate')">
          <span>+ Create Custom Bot</span>
          <span class="bots-mini-dots">
            <i v-for="c in ['violet', 'cyan', 'amber', 'coral']" :key="c" :style="{ background: BOT_COLOR_HEX[c as keyof typeof BOT_COLOR_HEX] }"></i>
          </span>
        </button>
      </div>

      <div class="bots-sec-head"><span>RECENT CHATS</span></div>
      <div class="bots-list">
        <button v-for="t in threads" :key="t.id" type="button" class="bots-row" :class="{ 'is-active': t.id === activeThreadId }" :style="{ '--bot-color': colorFor(t.botId) }" @click="$emit('selectThread', t)">
          <span class="bot-color-dot"></span>
          <span class="bots-row-label">{{ t.title }}</span>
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
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Bot, Compass, Copy, MoreHorizontal, PanelLeftClose, Pencil, Plus, Sparkles, Terminal, Trash2, Zap } from 'lucide-vue-next'
import { BOT_COLOR_HEX, type BotChatThread, type BotIconKey, type BotProfile, type BotReportItem } from './bot-roster'
import { vMotion } from '../../shared/motion/surfaces'

const props = defineProps<{
  open: boolean; width: number; bots: BotProfile[]; threads: BotChatThread[]; reports: BotReportItem[]
  activeBotId: string; activeThreadId: string | null
}>()

const emit = defineEmits<{
  (e: 'close'): void; (e: 'newChat'): void; (e: 'openCreate'): void
  (e: 'resize', w: number): void; (e: 'resetWidth'): void
  (e: 'editBot', bot: BotProfile): void; (e: 'duplicateBot', bot: BotProfile): void; (e: 'deleteBot', id: string): void
  (e: 'selectBot', id: string): void; (e: 'selectThread', t: BotChatThread): void; (e: 'openReport', r: BotReportItem): void
}>()

function startResize(e: PointerEvent) {
  const startX = e.clientX
  const startW = props.width
  const onMove = (ev: PointerEvent) => emit('resize', startW + (ev.clientX - startX))
  const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

const menuBotId = ref<string | null>(null)
const confirmDeleteId = ref<string | null>(null)
const iconMap = { bot: Bot, sparkles: Sparkles, zap: Zap, compass: Compass, terminal: Terminal }
const iconFor = (k: BotIconKey) => iconMap[k] || Bot
const colorFor = (botId: string) => BOT_COLOR_HEX[props.bots.find(b => b.id === botId)?.color || 'slate']

function toggleMenu(id: string) { confirmDeleteId.value = null; menuBotId.value = menuBotId.value === id ? null : id }
function closeMenu() { menuBotId.value = null; confirmDeleteId.value = null }
function onEdit(b: BotProfile) { closeMenu(); emit('editBot', b) }
function onDuplicate(b: BotProfile) { closeMenu(); emit('duplicateBot', b) }
function onDelete(id: string) { closeMenu(); emit('deleteBot', id) }
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') closeMenu() }

onMounted(() => { document.addEventListener('click', closeMenu); window.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('click', closeMenu); window.removeEventListener('keydown', onKey) })
</script>
