<template>
  <div class="auth-storage-bar" style="display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(18,19,29,.6)">
    <span style="opacity:.75">Storage:</span>
    <select :value="storageTarget" @change="onTargetChange" style="background:#12131d;color:#e6e8f0;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:2px 6px;font-size:12px">
      <option value="local-folder">Local Folder</option>
      <option value="browser-offline">Browser Offline</option>
      <option value="google-drive">Google Drive Sync</option>
    </select>
    <button type="button" @click="syncDrive" style="background:transparent;color:#54d6ee;border:1px solid rgba(84,214,238,.35);border-radius:6px;padding:2px 8px;cursor:pointer;font-size:11px">
      Drive Sync
    </button>
    <span style="margin-left:auto;opacity:.8">{{ currentUser.name }}</span>
    <button v-if="currentUser.provider !== 'google'" type="button" @click="signInWithGoogle" style="background:#26293d;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:6px;padding:3px 10px;cursor:pointer;font-size:12px">
      Sign in with Google
    </button>
    <button v-else type="button" @click="signOut" style="background:transparent;color:#ff7b88;border:1px solid rgba(255,123,136,.35);border-radius:6px;padding:3px 10px;cursor:pointer;font-size:12px">
      Sign out
    </button>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStorage, type StorageTarget } from '../domain/storage/user-storage'

const { storageTarget, currentUser, setStorageTarget, refreshAuthUser, signInWithGoogle, signOut } = useUserStorage()

function onTargetChange(e: Event) {
  setStorageTarget((e.target as HTMLSelectElement).value as StorageTarget)
}

async function syncDrive() {
  try { await fetch('/api/storage/gdrive/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"direction":"backup"}' }) } catch { /* offline */ }
}

onMounted(() => { refreshAuthUser() })
</script>
