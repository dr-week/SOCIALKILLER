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
            <strong>{{ s.name }}</strong>: ${{ s.currentBudget }} → ${{ s.recommendedBudget }}
            <span class="ads-muted">({{ s.deltaPct >= 0 ? '+' : '' }}{{ s.deltaPct }}%)</span>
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
