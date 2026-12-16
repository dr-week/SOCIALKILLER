/**
 * 3x2 Contact-Sheet Vision QC & ffprobe Platform Delivery Verifier (<110 lines)
 * Distilled from kajisho5/ffmpeg-skill (look.py & check.py):
 *   - Stitches 6 shot keyframes into ONE 1080x1280 3x2 tiled PNG (cuts Vision QC token cost by 83%).
 *   - Verifies codec, pixel format, 9:16 aspect, audio stream, and platform duration limits.
 */

export const PLATFORM_VIDEO_LIMITS = {
  instagram: { maxDurationSec: 90, minDurationSec: 3, aspect: '9:16' },
  youtube: { maxDurationSec: 180, minDurationSec: 3, aspect: '9:16' },
  facebook: { maxDurationSec: 90, minDurationSec: 3, aspect: '9:16' },
  threads: { maxDurationSec: 300, minDurationSec: 3, aspect: '9:16' },
  linkedin: { maxDurationSec: 600, minDurationSec: 3, aspect: '9:16' },
  x: { maxDurationSec: 140, minDurationSec: 3, aspect: '9:16' },
}

export function buildContactSheetArgs({
  inputMp4Path,
  outputPngPath,
  durationSec = 18,
  cols = 3,
  rows = 2,
} = {}) {
  const totalTiles = Math.max(1, cols * rows)
  const safeDur = Math.max(1, Number(durationSec) || 18)
  const sampleFps = (totalTiles / safeDur).toFixed(4)

  return {
    totalTiles,
    estimatedTokenSavingsPct: Math.round(((totalTiles - 1) / totalTiles) * 100),
    ffmpegArgs: [
      '-y',
      '-i', String(inputMp4Path || 'input.mp4'),
      '-vf', `fps=${sampleFps},scale=360:640:force_original_aspect_ratio=decrease,pad=360:640:(ow-iw)/2:(oh-ih)/2,tile=${cols}x${rows}`,
      '-frames:v', '1',
      String(outputPngPath || 'contact_sheet_3x2.png'),
    ],
  }
}

export function evaluateFfprobeDelivery({ probeJson = {}, platform = 'instagram' } = {}) {
  const limits = PLATFORM_VIDEO_LIMITS[platform] || PLATFORM_VIDEO_LIMITS.instagram
  const streams = Array.isArray(probeJson.streams) ? probeJson.streams : []
  const video = streams.find((s) => s.codec_type === 'video')
  const audio = streams.find((s) => s.codec_type === 'audio')
  const durationSec = Number(probeJson.format?.duration ?? video?.duration ?? 0)

  const errors = []
  const warnings = []

  if (!video) {
    errors.push('Missing video stream in rendered output.')
  } else {
    if (video.codec_name && video.codec_name !== 'h264') {
      errors.push(`Expected h264 video codec for ${platform}, found "${video.codec_name}".`)
    }
    if (video.pix_fmt && video.pix_fmt !== 'yuv420p') {
      errors.push(`Expected yuv420p pixel format for universal mobile playback, found "${video.pix_fmt}".`)
    }
    const w = Number(video.width || 0)
    const h = Number(video.height || 0)
    if (w > 0 && h > 0 && Math.abs(w / h - 9 / 16) > 0.03) {
      errors.push(`Expected 9:16 vertical aspect ratio for ${platform}, found ${w}x${h}.`)
    }
  }

  if (!audio) {
    warnings.push('No audio stream detected; short-form platforms strongly penalize silent Reels/Shorts.')
  }

  if (durationSec > 0) {
    if (durationSec < limits.minDurationSec) errors.push(`Duration ${durationSec}s is under ${platform} minimum ${limits.minDurationSec}s.`)
    if (durationSec > limits.maxDurationSec) errors.push(`Duration ${durationSec}s exceeds ${platform} maximum ${limits.maxDurationSec}s.`)
  }

  return {
    ok: errors.length === 0,
    platform,
    durationSec,
    errors,
    warnings,
  }
}
