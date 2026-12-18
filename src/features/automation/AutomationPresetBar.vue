<script setup lang="ts">
import { Zap } from 'lucide-vue-next'
import { AUTOMATION_PRESETS, type AutomationPreset } from './automation-presets'

defineProps<{ busy?: boolean }>()
const emit = defineEmits<{ (e: 'install', preset: AutomationPreset): void }>()
</script>

<template>
  <div class="automation-presets-bar" aria-label="1-Click Automation Presets">
    <button
      v-for="preset in AUTOMATION_PRESETS"
      :key="preset.id"
      type="button"
      class="ui-btn ui-btn--ghost"
      :disabled="busy"
      :title="preset.description"
      @click="emit('install', preset)"
    >
      <Zap :size="13" /> {{ preset.label }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.automation-presets-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
</style>
