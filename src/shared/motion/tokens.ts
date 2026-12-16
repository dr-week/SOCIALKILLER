/**
 * Motion tokens & presets aligned with Zuari (@zuari/presets/animations).
 * Framework-agnostic WAAPI keyframes + prefers-reduced-motion guard.
 */

export type MotionPresetName = 'floatUp' | 'popIn' | 'slideIn' | 'brushIn' | 'softPulse' | 'ripple'

export interface MotionPreset {
  keyframes: Keyframe[]
  options: KeyframeAnimationOptions
}

export const MOTION_EASING = {
  smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  brush: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const

export const ZUARI_ANIMATION_PRESETS: Record<MotionPresetName, MotionPreset> = {
  floatUp: {
    keyframes: [
      { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.97)' },
      { opacity: 1, transform: 'translate3d(0, -1px, 0) scale(1.005)', offset: 0.7 },
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
    ],
    options: { duration: 320, easing: MOTION_EASING.smooth, fill: 'both' },
  },
  popIn: {
    keyframes: [
      { opacity: 0, transform: 'scale(0.86) translateY(6px)' },
      { opacity: 1, transform: 'scale(1.035) translateY(-2px)', offset: 0.62 },
      { opacity: 1, transform: 'scale(1) translateY(0)' },
    ],
    options: { duration: 220, easing: MOTION_EASING.spring, fill: 'both' },
  },
  slideIn: {
    keyframes: [
      { opacity: 0, transform: 'translate3d(-14px, 0, 0)' },
      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
    ],
    options: { duration: 240, easing: MOTION_EASING.smooth, fill: 'both' },
  },
  brushIn: {
    keyframes: [
      { opacity: 0, transform: 'scaleX(0.92) translateY(4px)', filter: 'blur(3px)' },
      { opacity: 1, transform: 'scaleX(1) translateY(0)', filter: 'blur(0px)' },
    ],
    options: { duration: 260, easing: MOTION_EASING.brush, fill: 'both' },
  },
  softPulse: {
    keyframes: [
      { opacity: 0.88, transform: 'scale(0.995)' },
      { opacity: 1, transform: 'scale(1.01)', offset: 0.5 },
      { opacity: 0.88, transform: 'scale(0.995)' },
    ],
    options: { duration: 2400, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', iterations: 1, fill: 'both' },
  },
  ripple: {
    keyframes: [
      { transform: 'scale(0.95)', opacity: 0.78 },
      { transform: 'scale(1.02)', opacity: 1, offset: 0.5 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    options: { duration: 180, easing: MOTION_EASING.smooth, fill: 'both' },
  },
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}
