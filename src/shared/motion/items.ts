/**
 * Item-level motion primitives (staggered cascades, message floatUp, button ripple).
 */
import type { Directive } from 'vue'
import { animatePreset } from './surfaces'
import type { MotionPresetName } from './tokens'

export function staggerPreset(elements: Iterable<HTMLElement>, presetName: MotionPresetName = 'floatUp', staggerMs = 40) {
  let index = 0
  for (const el of elements) {
    if (index >= 8) break
    animatePreset(el, presetName, { delay: index * staggerMs })
    index++
  }
}

export const vStagger: Directive<HTMLElement, MotionPresetName | undefined> = {
  mounted(el, binding) {
    const children = Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement)
    staggerPreset(children, binding.value || 'floatUp')
  },
}

export const animateMessageFloat = (el: HTMLElement | null | undefined) => animatePreset(el, 'floatUp')
export const animatePressRipple = (el: HTMLElement | null | undefined) => animatePreset(el, 'ripple')
