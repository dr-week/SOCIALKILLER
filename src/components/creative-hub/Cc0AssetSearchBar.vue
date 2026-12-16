<script setup lang="ts">
import { ref } from 'vue'

interface Cc0AssetItem {
  id: string
  mediaType: 'images' | 'audio'
  title: string
  creator: string
  license: string
  url: string
  source: string
}

const OFFLINE_DEMO_ITEMS: Cc0AssetItem[] = [
  { id: 'demo-1', mediaType: 'images', title: 'Minimal Dark Studio Workspace 9:16 Plate', creator: 'CC0 Archive', license: 'cc0', url: 'https://openverse.org', source: 'demo_cc0' },
  { id: 'demo-2', mediaType: 'audio', title: 'Crisp Mechanical Cut & Sub-Bass Riser (-14 LUFS)', creator: 'CC0 Foley', license: 'cc0', url: 'https://openverse.org', source: 'demo_cc0' },
]

const query = ref('minimal studio')
const mediaType = ref<'images' | 'audio'>('images')
const loading = ref(false)
const sourceMode = ref('')
const items = ref<Cc0AssetItem[]>([])

async function runSearch() {
  loading.value = true
  try {
    const res = await fetch(`/api/engine/assets?q=${encodeURIComponent(query.value)}&mediaType=${mediaType.value}`)
    if (res.ok) {
      const data = await res.json()
      items.value = data.items || []
      sourceMode.value = data.mode || 'openverse_live'
      return
    }
  } catch {
    // Static GitHub Pages offline Demo fallback
  } finally {
    loading.value = false
  }
  sourceMode.value = 'offline_demo'
  items.value = OFFLINE_DEMO_ITEMS.filter((i) => i.mediaType === mediaType.value)
}
</script>

<template>
  <section class="cc0-hub-bar" aria-label="Free CC0 B-Roll and SFX Finder">
    <div class="cc0-hub-controls">
      <input v-model="query" type="text" placeholder="Search free CC0 B-roll plates or transition SFX..." @keydown.enter="runSearch" />
      <select v-model="mediaType" aria-label="Asset media type">
        <option value="images">CC0 Visual Plates</option>
        <option value="audio">CC0 Foley & SFX</option>
      </select>
      <button type="button" :disabled="loading" @click="runSearch">
        {{ loading ? 'Searching...' : 'Find CC0 Assets' }}
      </button>
    </div>

    <div v-if="items.length" class="cc0-hub-results">
      <article v-for="asset in items" :key="asset.id" class="cc0-asset-chip">
        <div>
          <strong>{{ asset.title }}</strong>
          <span>{{ asset.license.toUpperCase() }} · {{ asset.creator }} ({{ sourceMode }})</span>
        </div>
        <a :href="asset.url" target="_blank" rel="noopener noreferrer">Open</a>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.cc0-hub-bar {
  margin-bottom: 14px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.02);
}
.cc0-hub-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.cc0-hub-controls input {
  flex: 1 1 220px;
  min-height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: rgba(0, 0, 0, 0.2);
  color: inherit;
  font-size: 12px;
}
.cc0-hub-controls select,
.cc0-hub-controls button {
  min-height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}
.cc0-hub-results {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 8px;
}
.cc0-asset-chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--line);
  font-size: 11px;
}
.cc0-asset-chip div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cc0-asset-chip span { color: var(--muted); }
.cc0-asset-chip a { color: var(--accent-primary); font-weight: 700; text-decoration: none; }
</style>
