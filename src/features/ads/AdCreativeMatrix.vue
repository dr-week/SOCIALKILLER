<template>
  <section class="ads-panel">
    <header class="ads-panel-head">
      <h3>Campaign &amp; Framework Matrix</h3>
      <div class="ads-controls-inline">
        <select :value="selectedFramework" @change="$emit('update:selectedFramework', ($event.target as HTMLSelectElement).value)">
          <option value="3-2-2-dct">3-2-2 DCT</option>
          <option value="70-20-10-funnel">70/20/10 Full-Funnel</option>
          <option value="broad-first">Broad-First</option>
        </select>
        <input type="number" min="10" step="10" :value="dailyBudget" @input="$emit('update:dailyBudget', Number(($event.target as HTMLInputElement).value))" />
        <button type="button" class="ads-btn-ghost" @click="download('json')">Export JSON</button>
        <button type="button" class="ads-btn-ghost" @click="download('csv')">Export CSV</button>
        <button type="button" class="ads-btn-ghost" @click="download('csv')">Export to Sheets</button>
      </div>
    </header>
    <p class="ads-muted">{{ frameworkPreview.summary }}</p>
    <div class="ads-table-wrap" v-if="campaigns.length">
      <table class="ads-table">
        <thead>
          <tr><th>Campaign</th><th>Platform</th><th>Spend</th><th>CPA</th><th>ROAS</th><th>CTR</th></tr>
        </thead>
        <tbody>
          <tr v-for="c in campaigns" :key="c.id">
            <td>{{ c.name }}</td>
            <td><span class="ads-badge">{{ c.platform }}</span></td>
            <td>${{ (c.metrics?.spend || 0).toFixed(2) }}</td>
            <td>${{ (c.metrics?.cpa || 0).toFixed(2) }}</td>
            <td>{{ (c.metrics?.roas || 0).toFixed(2) }}x</td>
            <td>{{ (c.metrics?.ctr || 0).toFixed(2) }}%</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="ads-muted">No live campaigns yet. Connect Meta/Google or Run Paper-Trade via Sync &amp; AI Audit.</p>
  </section>
</template>

<script setup lang="ts">
import { exportFrameworkJson, exportFrameworkCsv, type AdFrameworkBlueprint, type AdFrameworkId } from '../../domain/ads/ad-frameworks'

const props = defineProps<{
  campaigns: any[]
  selectedFramework: AdFrameworkId
  dailyBudget: number
  frameworkPreview: AdFrameworkBlueprint
}>()
defineEmits(['update:selectedFramework', 'update:dailyBudget'])

function download(fmt: 'json' | 'csv') {
  const content = fmt === 'json' ? exportFrameworkJson(props.frameworkPreview, props.dailyBudget) : exportFrameworkCsv(props.frameworkPreview, props.dailyBudget)
  const blob = new Blob([content], { type: fmt === 'json' ? 'application/json' : 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.frameworkPreview.id}-blueprint.${fmt}`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
