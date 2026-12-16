/**
 * FFmpeg Audio DSP & Blend-Mode Filter Builders (distilled from dr-week/mr-autocut) (<95 lines)
 * Covers dead-air silence stripping, speech-triggered sidechain auto-ducking (-14 LUFS), and VFX blend modes.
 */

export const BLEND_MODE_PRESETS = {
  light_leak: { category: 'light_leak', ffmpegBlend: 'screen', opacity: 0.72, description: 'Screen blend for light leaks & film burns' },
  energy_flash: { category: 'energy_flash', ffmpegBlend: 'addition', opacity: 0.85, description: 'Linear Dodge (Add) for transition flashes' },
  paper_texture: { category: 'paper_texture', ffmpegBlend: 'multiply', opacity: 0.65, description: 'Multiply blend for crumpled paper & retro grit' },
  film_grain: { category: 'film_grain', ffmpegBlend: 'overlay', opacity: 0.35, description: 'Overlay blend for subtle 35mm grain' },
}

export function buildSilenceTrimFilter({
  thresholdDb = -35,
  minSilenceSec = 0.28,
} = {}) {
  const db = Number(thresholdDb) || -35
  const dur = Math.max(0.1, Number(minSilenceSec) || 0.28)
  return `silenceremove=start_periods=1:start_duration=0.1:start_threshold=${db}dB:stop_periods=-1:stop_duration=${dur}:stop_threshold=${db}dB`
}

export function buildSpeechAutoDuckFilter({
  musicGainDb = -10,
  duckRatio = 6,
  attackMs = 25,
  releaseMs = 280,
  targetLufs = -14,
} = {}) {
  return [
    `[0:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,asplit=2[vo_sc][vo_mix]`,
    `[1:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,volume=${musicGainDb}dB[bgm]`,
    `[bgm][vo_sc]sidechaincompress=threshold=0.03:ratio=${duckRatio}:attack=${attackMs}:release=${releaseMs}[bgm_ducked]`,
    `[vo_mix][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=${targetLufs}:TP=-1.5:LRA=11[aout]`,
  ].join(';')
}

export function buildBlendOverlayFilter(presetKey = 'light_leak') {
  const preset = BLEND_MODE_PRESETS[presetKey] || BLEND_MODE_PRESETS.light_leak
  return `[0:v]format=gbrp[base];[1:v]scale=1080:1920,format=gbrp[fx];[base][fx]blend=all_mode=${preset.ffmpegBlend}:all_opacity=${preset.opacity},format=yuv420p[vout]`
}
