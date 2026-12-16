<template>
  <div v-if="open" class="bots-modal-backdrop" @click.self="$emit('close')">
    <form v-motion="'popIn'" class="bots-modal" @submit.prevent="submit">
      <header class="bots-modal-head">
        <h3>{{ editingBot ? 'Edit Bot' : 'Create Custom Bot' }}</h3>
        <button type="button" class="bots-icon-btn" @click="$emit('close')"><X :size="15" /></button>
      </header>

      <label class="bots-field">
        <span>Bot Name</span>
        <input v-model="name" type="text" placeholder="e.g. Growth Strategist" required maxlength="40" autofocus />
      </label>

      <div class="bots-field">
        <span>Icon</span>
        <div class="bots-chip-row">
          <button v-for="ic in icons" :key="ic" type="button" class="bots-pick-btn" :class="{ 'is-active': icon === ic }" @click="icon = ic">{{ ic }}</button>
        </div>
      </div>

      <div class="bots-field">
        <span>Color Token</span>
        <div class="bots-chip-row">
          <button
            v-for="c in colors"
            :key="c"
            type="button"
            class="bots-color-btn"
            :class="{ 'is-active': color === c }"
            :style="{ background: BOT_COLOR_HEX[c] }"
            :aria-label="c"
            @click="color = c"
          ></button>
        </div>
      </div>

      <label class="bots-field">
        <span>System Instructions</span>
        <textarea v-model="instructions" rows="3" placeholder="Optional persona, tone, or automation rules..." maxlength="400"></textarea>
      </label>

      <div class="bots-modal-actions">
        <button type="button" class="bots-btn-ghost" @click="$emit('close')">Cancel</button>
        <button type="submit" class="bots-btn-send" style="padding: 7px 14px; border-radius: 10px;">{{ editingBot ? 'Save Changes' : 'Create Bot' }}</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { BOT_COLOR_HEX, type BotColorToken, type BotIconKey, type BotProfile } from './bot-roster'
import { vMotion } from '../../shared/motion/surfaces'

const props = defineProps<{ open: boolean; editingBot?: BotProfile | null }>()
const emit = defineEmits<{ (e: 'close'): void; (e: 'save', name: string, icon: BotIconKey, color: BotColorToken, instructions: string): void }>()

const name = ref('')
const icon = ref<BotIconKey>('bot')
const color = ref<BotColorToken>('coral')
const instructions = ref('')
const icons: BotIconKey[] = ['bot', 'sparkles', 'zap', 'compass', 'terminal']
const colors: BotColorToken[] = ['amber', 'coral', 'violet', 'cyan', 'slate']

watch(() => [props.open, props.editingBot], () => {
  if (!props.open) return
  name.value = props.editingBot?.name || ''
  icon.value = props.editingBot?.icon || 'bot'
  color.value = props.editingBot?.color || 'coral'
  instructions.value = props.editingBot?.instructions || ''
})

function submit() {
  const clean = name.value.trim()
  if (!clean) return
  emit('save', clean, icon.value, color.value, instructions.value.trim())
}
</script>
