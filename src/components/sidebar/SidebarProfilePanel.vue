<template>
  <div v-motion="'slideIn'" class="profile-panel">
    <button type="button" class="settings-back" @click="$emit('back')">
      <ArrowLeft :size="14" />
      <span>Back</span>
    </button>

    <div class="profile-panel-card">
      <div class="avatar">{{ initials }}</div>
      <div class="profile-panel-meta">
        <strong>{{ currentUser.name }}</strong>
        <span class="profile-badge">{{ currentUser.provider === 'google' ? 'Google Connected' : 'Local Guest' }}</span>
      </div>
    </div>

    <label class="profile-field">
      <span>Storage Target</span>
      <select :value="storageTarget" @change="onTargetChange">
        <option value="local-folder">Local Folder (.data)</option>
        <option value="browser-offline">Browser Offline</option>
        <option value="google-drive">Google Drive Sync</option>
      </select>
    </label>

    <button type="button" class="profile-action-btn" @click="syncDrive">
      <RefreshCw :size="13" />
      <span>{{ syncing ? 'Syncing...' : 'Sync Drive Backup' }}</span>
    </button>

    <button v-if="currentUser.provider !== 'google'" type="button" class="profile-action-btn is-primary" @click="signInWithGoogle">
      <LogIn :size="13" />
      <span>Sign in with Google</span>
    </button>
    <button v-else type="button" class="profile-action-btn is-danger" @click="signOut">
      <LogOut :size="13" />
      <span>Sign out</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ArrowLeft, LogIn, LogOut, RefreshCw } from 'lucide-vue-next'
import { useUserStorage, type StorageTarget } from '../../domain/storage/user-storage'
import { vMotion } from '../../shared/motion/surfaces'

defineEmits<{ (event: 'back'): void }>()
const { storageTarget, currentUser, setStorageTarget, refreshAuthUser, signInWithGoogle, signOut } = useUserStorage()
const syncing = ref(false)
const initials = computed(() => currentUser.value.name.slice(0, 2).toUpperCase())

function onTargetChange(e: Event) {
  setStorageTarget((e.target as HTMLSelectElement).value as StorageTarget)
}

async function syncDrive() {
  syncing.value = true
  try { await fetch('/api/storage/gdrive/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"direction":"backup"}' }) } catch {}
  syncing.value = false
}

onMounted(() => { refreshAuthUser() })
</script>

<style scoped>
.profile-panel { display: grid; gap: 10px; padding: 8px 4px; overflow-y: auto; }
.settings-back { display: inline-flex; align-items: center; gap: 6px; padding: 6px 8px; border: 1px solid var(--glass-border); border-radius: 10px; background: var(--surface-raised); color: var(--ink); cursor: pointer; font-size: 12px; width: fit-content; }
.profile-panel-card { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 14px; border: 1px solid var(--glass-border); background: var(--surface-raised); }
.avatar { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 50%; background: linear-gradient(140deg, var(--accent-primary), var(--accent-secondary)); color: #fff; font-size: 12px; font-weight: 700; }
.profile-panel-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.profile-panel-meta strong { font-size: 13px; color: var(--ink); }
.profile-badge { font-size: 10px; color: var(--accent-primary); font-weight: 600; }
.profile-field { display: grid; gap: 4px; font-size: 11px; color: var(--muted); }
.profile-field select { padding: 6px 8px; border-radius: 10px; border: 1px solid var(--glass-border); background: var(--surface-raised); color: var(--ink); font-size: 12px; }
.profile-action-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 10px; border-radius: 12px; border: 1px solid var(--glass-border); background: var(--surface-raised); color: var(--ink); cursor: pointer; font-size: 12px; font-weight: 600; }
.profile-action-btn.is-primary { border-color: var(--accent-primary); background: color-mix(in srgb, var(--accent-primary) 18%, var(--surface)); }
.profile-action-btn.is-danger { color: #ff7b88; border-color: rgba(255, 123, 136, 0.35); }
</style>
