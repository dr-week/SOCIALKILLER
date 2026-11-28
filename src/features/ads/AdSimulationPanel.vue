<template>
  <section v-if="simulation" class="ads-panel">
    <header class="ads-panel-head">
      <h3>QUBO + Bandit Simulation</h3>
      <span class="ads-badge">{{ simulation.latencyMs }} ms (&lt; 2.5ms target)</span>
    </header>
    <div class="ads-sim-grid">
      <div>
        <h4>Recommended Budget Shifts</h4>
        <ul class="ads-sim-list">
          <li v-for="s in simulation.shifts" :key="s.id">
            <div style="display:flex;justify-content:space-between;gap:8px">
              <strong>{{ s.name }}</strong>
              <span>${{ s.currentBudget }} → ${{ s.recommendedBudget }} <span class="ads-muted">({{ s.deltaPct >= 0 ? '+' : '' }}{{ s.deltaPct }}%)</span></span>
            </div>
            <div style="height:4px;background:rgba(255,255,255,.08);border-radius:4px;margin-top:4px;overflow:hidden">
              <div :style="{ width: Math.min(100, Math.max(8, (s.recommendedBudget / simulation.totalBudget) * 100)) + '%', height: '100%', background: s.deltaPct >= 0 ? '#59ddb6' : '#ff7b88' }"></div>
            </div>
          </li>
        </ul>
      </div>
      <div>
        <h4>Bandit Creative Weights</h4>
        <ul class="ads-sim-list">
          <li v-for="b in simulation.banditWeights" :key="b.id">
            <strong>{{ b.name }}</strong>: {{ b.weightPct }}% <span class="ads-muted">({{ b.roas }}x ROAS)</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { SimulationResult } from '../../domain/ads/ads-simulator'

defineProps<{ simulation: SimulationResult | null }>()
</script>
