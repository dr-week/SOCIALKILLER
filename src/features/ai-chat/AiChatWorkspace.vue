<template>
  <div class="ai-chat-workspace">
    <header class="ai-chat-header">
      <div>
        <h2>AI Bot &amp; Copilot</h2>
        <p class="ai-chat-muted">Grok / ChatGPT-style workspace backed by Ollama → Gemini → Offline</p>
      </div>
      <div class="ai-chat-starters">
        <select v-model="persona" class="ai-chat-select">
          <option value="copilot">General Copilot</option>
          <option value="copywriter">danger.labs Copywriter</option>
          <option value="ad-buyer">Ad Buying Strategist</option>
        </select>
        <button type="button" class="ai-chat-chip" @click="clearChat">New Chat</button>
      </div>
    </header>

    <div class="ai-chat-starters">
      <button type="button" class="ai-chat-chip" @click="send('Write a danger.labs Instagram hook + 5 hashtags')">Instagram Hook + 5 Hashtags</button>
      <button type="button" class="ai-chat-chip" @click="send('Audit my Meta 3-2-2 DCT campaign CPA')">Audit 3-2-2 DCT</button>
      <button type="button" class="ai-chat-chip" @click="send('Draft a LinkedIn post ending with Follow @DANGER.LABS')">LinkedIn Post</button>
    </div>

    <div class="ai-chat-stream">
      <div v-for="m in messages" :key="m.id" :class="['ai-chat-bubble', `is-${m.role}`]">
        <div class="ai-chat-meta">{{ m.role === 'user' ? 'You' : `Bot (${m.provider || 'ai'})` }}</div>
        <div class="ai-chat-text">{{ m.text }}</div>
        <div v-if="m.role === 'assistant'" class="ai-chat-starters" style="margin-top: 0.45rem;">
          <button type="button" class="ai-chat-chip" @click="copyMessage(m.text)">Copy</button>
          <button type="button" class="ai-chat-chip" @click="validateDraft(m)">Check Rules</button>
          <span v-if="m.validation" class="ai-chat-muted">{{ m.validation.summary }}</span>
        </div>
      </div>
    </div>

    <form class="ai-chat-composer" @submit.prevent="send()">
      <input v-model="input" type="text" placeholder="Ask anything about content, ads, or workflows..." :disabled="loading" />
      <button type="submit" :disabled="loading || !input.trim()">{{ loading ? 'Thinking...' : 'Send' }}</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useAiChat } from './useAiChat'
import './ai-chat.scss'

const { persona, input, loading, messages, send, clearChat, copyMessage, validateDraft } = useAiChat()
</script>
