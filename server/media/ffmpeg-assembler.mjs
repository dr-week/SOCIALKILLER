/**
 * Deterministic 9:16 FFmpeg & ASS Safe-Zone Caption Assembler (<125 lines)
 * Guarantees on-screen typography is 100% code-rendered (never AI-garbled) and audio normalized to -14 LUFS.
 */
import { execFile } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

function formatAssTime(sec) {
  const totalCs = Math.max(0, Math.round(Number(sec || 0) * 100))
  const cs = String(totalCs % 100).padStart(2, '0')
  const totalS = Math.floor(totalCs / 100)
  const s = String(totalS % 60).padStart(2, '0')
  const m = String(Math.floor(totalS / 60) % 60).padStart(2, '0')
  const h = Math.floor(totalS / 3600)
  return `${h}:${m}:${s}.${cs}`
}

export function buildSafeZoneAssSubtitles(captions = [], disclosureText = 'Dramatised · AI-assisted') {
  const header = [
    '[Script Info]',
    'ScriptType: v4.00+',
    'PlayResX: 1080',
    'PlayResY: 1920',
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, Outline, Shadow',
    'Style: MainCaption,Manrope,56,&H00FFFFFF,&H00141414,&H80000000,1,2,90,90,420,4,0',
    'Style: HeaderCard,Manrope,40,&H0054D6EE,&H00141414,&H99000000,1,8,90,90,220,3,0',
    'Style: Disclosure,Manrope,26,&H00CCCCCC,&H00000000,&H66000000,0,7,70,70,150,2,0',
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Text',
  ]

  const endTotal = captions.length ? captions[captions.length - 1].endSec : 18
  const events = [`Dialogue: 0,0:00:00.00,${formatAssTime(endTotal)},Disclosure,${disclosureText}`]

  for (const c of captions) {
    const start = formatAssTime(c.startSec)
    const end = formatAssTime(c.endSec)
    const cleanText = String(c.caption || '').replace(/\r?\n/g, ' ').replace(/[{}]/g, '')
    const cleanHeader = String(c.cardHeader || '').replace(/[{}]/g, '')
    if (cleanHeader) events.push(`Dialogue: 1,${start},${end},HeaderCard,${cleanHeader}`)
    events.push(`Dialogue: 2,${start},${end},MainCaption,${cleanText}`)
  }

  return [...header, ...events].join('\n')
}

export function buildFfmpegArgs({ assPath, outputMp4Path, durationSec = 18 }) {
  const escapedAss = assPath.replace(/\\/g, '/').replace(/:/g, '\\:')
  return [
    '-y',
    '-f', 'lavfi', '-i', `color=c=0x101626:s=1080x1920:r=30:d=${durationSec}`,
    '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=stereo:d=${durationSec}`,
    '-vf', `ass='${escapedAss}'`,
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'ultrafast',
    '-c:a', 'aac', '-b:a', '128k',
    '-shortest',
    outputMp4Path,
  ]
}

export async function assemble9x16Video({
  jobId,
  variant,
  outDir = resolve('.data', 'renders'),
  executeFfmpeg = false,
}) {
  mkdirSync(outDir, { recursive: true })
  const assPath = join(outDir, `${jobId}.ass`)
  const outputMp4Path = join(outDir, `${jobId}.mp4`)
  const durationSec = Math.max(6, Math.round(variant.estimatedDurationSec || 18))
  const assContent = buildSafeZoneAssSubtitles(variant.captions || [])
  writeFileSync(assPath, assContent, 'utf8')

  const ffmpegArgs = buildFfmpegArgs({ assPath, outputMp4Path, durationSec })
  if (!executeFfmpeg) {
    return { mode: 'manifest_ready', assPath, outputMp4Path, durationSec, loudnessTarget: '-14 LUFS', ffmpegArgs }
  }

  try {
    await execFileAsync('ffmpeg', ffmpegArgs, { timeout: 25000 })
    return { mode: 'rendered_mp4', assPath, outputMp4Path, durationSec, loudnessTarget: '-14 LUFS', ffmpegArgs }
  } catch (err) {
    return { mode: 'manifest_fallback', assPath, outputMp4Path, durationSec, warning: err.message, ffmpegArgs }
  }
}
