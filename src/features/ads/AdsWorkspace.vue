<template>
  <div class="ads-workspace">
    <header class="ads-header">
      <div>
        <h2>Ads &amp; Media Buying AI <span v-if="demoMode" class="ads-badge">Demo Mode</span></h2>
        <p class="ads-muted">Micro-modular QUBO budget solver (&lt;2.5ms) + Bandits + Paper-Trade HITL</p>
      </div>
      <div class="ads-actions">
        <button type="button" class="ads-btn-ghost" :disabled="loading" @click="runQuboAllocation">Run QUBO + Bandit</button>
        <button type="button" class="ads-btn-primary" :disabled="loading" @click="syncAndAudit">
          {{ loading ? 'Syncing...' : 'Sync & AI Audit' }}
        </button>
      </div>
    </header>

    <AdKpiRail :totals="totals" :pacingStatus="pacingStatus" />

    <section v-if="quboResult" class="ads-panel">
      <header class="ads-panel-head">
        <h3>QUBO Cross-Channel Allocation</h3>
        <span class="ads-badge">{{ quboResult.elapsedMs }} ms</span>
      </header>
      <div v-for="a in quboResult.allocations" :key="a.id" class="ads-approval-item">
        <span><strong>{{ a.platform }}</strong> ({{ a.id }})</span>
        <span>${{ a.currentBudget }} → <strong>${{ a.recommendedBudget }}</strong></span>
      </div>
    </section>

    <AdCreativeMatrix
      :campaigns="campaigns"
      v-model:selectedFramework="selectedFramework"
      v-model:dailyBudget="dailyBudget"
      :frameworkPreview="frameworkPreview"
    />

    <AdRulesPanel
      :approvals="approvals"
      v-model:paperTrade="paperTrade"
      @execute="executeApproval"
    />

    <section v-if="auditReport" class="ads-panel">
      <h3>AI Copilot Audit</h3>
      <pre class="ads-audit-pre">{{ auditReport }}</pre>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAdsWorkspace } from './useAdsWorkspace'
import AdKpiRail from './AdKpiRail.vue'
import AdCreativeMatrix from './AdCreativeMatrix.vue'
import AdRulesPanel from './AdRulesPanel.vue'
import './ads.scss'

const { campaigns, approvals, auditReport, quboResult, demoMode, loading, paperTrade, selectedFramework, dailyBudget, frameworkPreview, pacingStatus, totals, refresh, syncAndAudit, runQuboAllocation, executeApproval } = useAdsWorkspace()

onMounted(() => { refresh() })
</script>
