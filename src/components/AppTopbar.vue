<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { mountAppTopbar, type AppTopbarIsland, type AppTopbarProps } from '../islands/app-shell/topbar'
import TopbarBrandSwitcher from './TopbarBrandSwitcher.vue'
import type { BrandProfile } from '../types/brand'
import type { View } from '../types'

const props = defineProps<AppTopbarProps & { brands?: BrandProfile[]; activeBrand?: BrandProfile }>()
const emit = defineEmits<{
  (e: 'update:menuOpen', val: boolean): void
  (e: 'update:activeView', val: View): void
  (e: 'update:searchQuery', val: string): void
  (e: 'searchSubmit', val: string): void
  (e: 'selectBrand', brandId: string): void
  (e: 'createBrand', name: string, focus: string): void
}>()
const host = ref<HTMLElement | null>(null)
const actionsTarget = ref<HTMLElement | null>(null)
let island: AppTopbarIsland | undefined

onMounted(() => {
  if (!host.value) throw new Error('Topbar island host was not mounted.')
  island = mountAppTopbar(host.value, props, {
    toggleMenu: () => emit('update:menuOpen', !props.menuOpen),
    openWorkspace: () => {
      emit('update:menuOpen', false)
      emit('update:activeView', 'app-launcher')
    },
    onSearch: (query) => emit('update:searchQuery', query),
    onSearchSubmit: (query) => emit('searchSubmit', query)
  })
  actionsTarget.value = host.value.querySelector('.top-actions')
})

watch(() => ({ ...props }), nextProps => island?.update(nextProps))

onBeforeUnmount(() => {
  island?.destroy()
  island = undefined
})
</script>

<template>
  <div ref="host" class="app-topbar-host"></div>
  <Teleport v-if="actionsTarget && activeBrand && brands?.length" :to="actionsTarget">
    <TopbarBrandSwitcher
      :brands="brands"
      :active-brand="activeBrand"
      @select-brand="emit('selectBrand', $event)"
      @create-brand="(name, focus) => emit('createBrand', name, focus)"
    />
  </Teleport>
</template>
