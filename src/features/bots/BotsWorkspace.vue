<template>
  <div class="bots-workspace">
    <BotsRosterBar :bots="bots" :activeBotId="activeBotId" :status="status" @select="selectBot" />

    <div class="bots-shell" :class="{ 'has-artifact': artifactOpen }">
      <section class="bots-main">
        <header class="bots-header">
          <div class="bots-title-group">
            <span class="bot-avatar-ring" :class="`is-${status}`">{{ activeBot.name.slice(0, 2).toUpperCase() }}</span>
            <div>
              <h2>{{ activeBot.name }}</h2>
              <small class="bots-muted">{{ activeBot.role }} · {{ status }}</small>
            </div>
          </div>
          <div class="bots-controls">
            <select v-model="mode" aria-label="Bot mode">
              <option value="Fast">Fast</option>
              <option value="Auto">Auto</option>
              <option value="Deep">Deep</option>
            </select>
            <button type="button" class="bot-btn-ghost" @click="artifactOpen = !artifactOpen">{{ artifactOpen ? 'Hide Artifact' : 'Artifact' }}</button>
            <button type="button" class="bot-btn-ghost" @click="clearChat">New Chat</button>
          </div>
        </header>

        <div class="bots-stream">
          <div v-if="!messages.length" class="bots-empty">
            <h3>Start an automation with {{ activeBot.name }}</h3>
            <div class="bots-starters">
              <button v-for="s in activeBot.starters" :key="s" type="button" class="bot-starter-card" @click="send(s)">{{ s }}</button>
            </div>
          </div>

          <div v-for="m in messages" :key="m.id" :class="['bot-msg', `is-${m.role}`]">
            <div class="bot-msg-meta">{{ m.role === 'user' ? 'You' : `${activeBot.name} (${m.provider || 'ai'})` }}</div>
            <div class="bot-msg-text">{{ m.text }}</div>
            <BotToolCard v-if="m.tool" :tool="m.tool" @decide="decideTool(m, $event)" />
          </div>
        </div>

        <div class="bots-followups">
          <button v-for="pill in activeBot.followUps" :key="pill" type="button" class="bot-pill-btn" @click="send(pill)">{{ pill }}</button>
        </div>

        <form class="bots-composer" @submit.prevent="send()">
          <input v-model="input" type="text" placeholder="Delegate a task, workflow, or draft..." />
          <button type="submit" class="bot-btn-primary" :disabled="!input.trim() || status === 'thinking'">Send</button>
        </form>
      </section>

      <aside v-if="artifactOpen" class="bots-artifact">
        <header class="bots-header">
          <strong>Artifact Preview</strong>
          <button type="button" class="bot-btn-ghost" @click="artifactOpen = false">Close</button>
        </header>
        <pre class="bots-artifact-body">{{ artifactContent || 'Generated drafts, tables, and plans appear here.' }}</pre>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useBotsWorkspace } from './useBotsWorkspace'
import BotsRosterBar from './BotsRosterBar.vue'
import BotToolCard from './BotToolCard.vue'
import './bots.scss'

const { bots, activeBotId, activeBot, mode, status, input, messages, artifactOpen, artifactContent, selectBot, clearChat, decideTool, send } = useBotsWorkspace()
</script>
