/**
 * Surface motion primitives (drawer slide, popover reveal, Vue v-motion directive).
 */
import type { Directive } from 'vue'
import { prefersReducedMotion, ZUARI_ANIMATION_PRESETS, type MotionPresetName } from './tokens'

export function animatePreset(el: HTMLElement | null | undefined, presetName: MotionPresetName, overrides: KeyframeAnimationOptions = {}) {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return null
  const preset = ZUARI_ANIMATION_PRESETS[presetName]
  el.setAttribute('data-zuari-anim', presetName)
  try {
    return el.animate(preset.keyframes, { ...preset.options, ...overrides })
  } catch {
    return null
  }
}

export const animatePopover = (el: HTMLElement | null | undefined) => animatePreset(el, 'popIn')
export const animateDrawerSlide = (el: HTMLElement | null | undefined) => animatePreset(el, 'slideIn')

export const vMotion: Directive<HTMLElement, MotionPresetName | undefined> = {
  mounted(el, binding) {
    animatePreset(el, binding.value || 'floatUp')
  },
}
