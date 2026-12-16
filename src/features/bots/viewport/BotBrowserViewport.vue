<template>
  <aside v-if="open" class="bot-viewport" aria-label="Live Browser &amp; Automation Viewport">
    <header class="bot-vp-head">
      <div class="bot-vp-title">
        <Globe :size="14" />
        <strong>Live Browser</strong>
        <span class="bot-vp-badge">{{ userId }} · {{ brandName }}</span>
      </div>
      <button type="button" class="bots-icon-btn" aria-label="Close Live Browser" @click="$emit('close')">
        <X :size="14" />
      </button>
    </header>

    <div class="bot-vp-bar">
      <select :value="screenKey" class="bot-vp-select" aria-label="Target platform screen" @change="onTargetChange">
        <option value="linkedin">LinkedIn Feed</option>
        <option value="metaComposerEmpty">Meta Composer</option>
        <option value="metaScheduledList">Meta Scheduled</option>
        <option value="slackSignin">Slack Sign-In</option>
      </select>
      <span class="bot-vp-status" :data-state="state">{{ stateLabel }}</span>
    </div>

    <div class="bot-vp-url" :title="currentUrl">{{ currentUrl }}</div>

    <div v-if="state === 'waiting_handoff'" class="bot-vp-handoff">
      <strong>Human Handoff Active (Login / 2FA / CAPTCHA)</strong>
      <p>{{ handoffReason || 'Complete sign-in once in this brand sandbox, then click Resume.' }}</p>
      <button type="button" class="bots-top-pill" @click="sendCmd('resume')">Resume Bot Session</button>
    </div>

    <div class="bot-vp-stage">
      <div class="bot-vp-stage-head">Verified UI &amp; Icon Recognition ({{ elements.length }})</div>
      <div class="bot-vp-elements">
        <button
          v-for="el in elements"
          :key="el.id"
          type="button"
          class="bot-vp-el"
          :class="{ 'is-picked': pickedEl === el.id }"
          @click="pickElement(el)"
        >
          <span class="bot-vp-dot"></span>
          <span>{{ el.label || el.id }}</span>
        </button>
      </div>
    </div>

    <div class="bot-vp-controls">
      <button type="button" class="bots-top-pill" @click="sendCmd('pause')"><Pause :size="12" /> Pause</button>
      <button type="button" class="bots-top-pill" @click="sendCmd('handoff')"><Hand :size="12" /> Take Over</button>
      <button type="button" class="bots-top-pill" @click="sendCmd('stop')"><Square :size="12" /> Stop</button>
    </div>

    <div class="bot-vp-steps">
      <div v-for="s in steps" :key="s.id" class="bot-vp-step">
        <strong>{{ s.action }}</strong>
        <span>{{ s.detail }}</span>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Globe, Hand, Pause, Square, X } from 'lucide-vue-next'

const props = defineProps<{ open: boolean; userId: string; brandId: string; brandName: string }>()
defineEmits<{ (e: 'close'): void }>()

interface UiEl { id: string; label?: string }
interface StepItem { id: string; action: string; detail: string }

const FALLBACK_SCREENS: Record<string, { url: string; elements: UiEl[] }> = {
  linkedin: { url: 'https://www.linkedin.com/feed/', elements: [{ id: 'start-post', label: 'Start a post button' }, { id: 'media-icon', label: 'Add media icon' }, { id: 'schedule-clock', label: 'Schedule clock icon' }, { id: 'post-submit', label: 'Post CTA' }] },
  metaComposerEmpty: { url: 'https://business.facebook.com/latest/composer', elements: [{ id: 'post-to-picker', label: 'Post to IG/FB selector' }, { id: 'caption-box', label: 'Text caption input' }, { id: 'hashtag-btn', label: '# Hashtag cluster icon' }, { id: 'schedule-toggle', label: '29-day schedule toggle' }] },
  metaScheduledList: { url: 'https://business.facebook.com/latest/posts/scheduled_posts', elements: [{ id: 'calendar-grid', label: 'Planner slot list' }, { id: 'filter-ig', label: 'Instagram badge filter' }] },
  slackSignin: { url: 'https://slack.com/signin', elements: [{ id: 'workspace-domain', label: 'Workspace URL field' }, { id: 'google-sso', label: 'Sign in with Google button' }] },
}

const screenKey = ref('linkedin')
const state = ref<'idle' | 'running' | 'paused' | 'waiting_handoff'>('idle')
const currentUrl = ref(FALLBACK_SCREENS.linkedin.url)
const handoffReason = ref('')
const elements = ref<UiEl[]>(FALLBACK_SCREENS.linkedin.elements)
const pickedEl = ref('')
const steps = ref<StepItem[]>([{ id: 'init', action: 'sandbox.ready', detail: 'Isolated brand browser viewport ready' }])

const stateLabel = computed(() => state.value.replace('_', ' '))

function applyLocal(cmd: string, target = screenKey.value) {
  const fb = FALLBACK_SCREENS[target] || FALLBACK_SCREENS.linkedin
  if (cmd === 'navigate' || cmd === 'inspect') { screenKey.value = target; currentUrl.value = fb.url; elements.value = fb.elements; state.value = 'running' }
  else if (cmd === 'handoff') { state.value = 'waiting_handoff'; handoffReason.value = `Manual sign-in / 2FA active for ${props.brandName}.` }
  else if (cmd === 'resume') { state.value = 'running'; handoffReason.value = '' }
  else if (cmd === 'pause') state.value = 'paused'
  else if (cmd === 'stop') state.value = 'idle'
  steps.value = [{ id: `${Date.now()}`, action: `browser.${cmd}`, detail: `${target} (${state.value})` }, ...steps.value].slice(0, 8)
}

async function sendCmd(command: string, target = screenKey.value) {
  try {
    const res = await fetch('/api/bots/browser', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: props.userId, brandId: props.brandId, command, target }),
    })
    if (!res.ok) throw new Error('offline')
    const data = await res.json()
    if (data?.session) {
      screenKey.value = data.session.screenKey || target
      state.value = data.session.status || 'idle'
      currentUrl.value = data.session.currentUrl || currentUrl.value
      handoffReason.value = data.session.handoffReason || ''
      elements.value = data.session.elements?.length ? data.session.elements : (FALLBACK_SCREENS[target]?.elements || [])
      steps.value = data.session.steps || steps.value
      return
    }
  } catch { applyLocal(command, target) }
}

function onTargetChange(e: Event) { sendCmd('navigate', (e.target as HTMLSelectElement).value) }
function pickElement(el: UiEl) {
  pickedEl.value = el.id
  steps.value = [{ id: `${Date.now()}`, action: 'element.focus', detail: `Highlighted ${el.label || el.id}` }, ...steps.value].slice(0, 8)
}

watch(() => [props.open, props.brandId, props.userId], ([isOpen]) => { if (isOpen) sendCmd('inspect', screenKey.value) })
onMounted(() => { if (props.open) sendCmd('inspect', screenKey.value) })
</script>

<style scoped src="./bot-browser-viewport.scss"></style>
