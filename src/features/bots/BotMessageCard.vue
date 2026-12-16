<template>
  <div v-if="msg.role === 'user'" v-motion="'floatUp'" class="bot-msg is-user">
    <div class="bot-msg-text">{{ msg.text }}</div>
    <div v-if="msg.attachments?.length" class="bots-attachments" style="margin-top:6px;margin-bottom:0;">
      <span v-for="a in msg.attachments" :key="a.id" class="bots-att-chip">{{ a.name }}</span>
    </div>
  </div>

  <div v-else v-motion="'floatUp'" class="bot-assistant-block">
    <div class="bot-assistant-name">{{ botName }}</div>
    <button type="button" class="bot-thought-toggle" @click="thoughtOpen = !thoughtOpen">
      <span>{{ thoughtOpen ? '▾' : '›' }} Thought for 1.8s: Extracting rules &amp; context...</span>
    </button>
    <p v-if="thoughtOpen" class="bot-thought-detail">Checked `agent-knowledge/` voice rules, 29-day Meta window, and active brand context.</p>

    <div class="bot-msg-text">{{ msg.text }}</div>

    <div v-if="steps.length" class="bot-checklist-card">
      <div class="bot-checklist-title">Execution Plan</div>
      <label v-for="(step, i) in steps" :key="i" class="bot-check-row">
        <input type="checkbox" :checked="i < 2" />
        <span>{{ step }}</span>
      </label>
    </div>

    <div v-if="followUps?.length" class="bot-action-pills">
      <button v-for="pill in followUps" :key="pill" type="button" class="bots-pill-btn" @click="$emit('followUp', pill)">
        {{ pill }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { BotMessage } from './bot-roster'
import { vMotion } from '../../shared/motion/surfaces'

const props = defineProps<{ msg: BotMessage; botName: string; followUps?: string[] }>()
defineEmits<{ (e: 'followUp', text: string): void }>()
const thoughtOpen = ref(false)

const steps = computed(() =>
  props.msg.text
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => /^(\d+\.|-|\*)\s+/.test(l))
    .map(l => l.replace(/^(\d+\.|-|\*)\s+/, ''))
    .slice(0, 5)
)
</script>
