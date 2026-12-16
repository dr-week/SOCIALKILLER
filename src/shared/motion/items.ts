/**
 * Item-level motion primitives (staggered cascades, message floatUp, button ripple).
 */
import { animatePreset } from './surfaces'
import type { MotionPresetName } from './tokens'

export function staggerPreset(elements: Iterable<HTMLElement>, presetName: MotionPresetName = 'floatUp', staggerMs = 45) {
  let index = 0
  for (const el of elements) {
    animatePreset(el, presetName, { delay: index * staggerMs })
    index++
  }
}

export const animateMessageFloat = (el: HTMLElement | null | undefined) => animatePreset(el, 'floatUp')
export const animatePressRipple = (el: HTMLElement | null | undefined) => animatePreset(el, 'ripple')
