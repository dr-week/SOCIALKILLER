/**
 * CLI-Anything Subcommands for Hybrid SDLC & Cast Continuity (<75 lines)
 */
import { runSdlcCheck } from '../sdlc-check.mjs'
import { auditCastContinuity, compileLockedShotPrompts } from '../../server/media/director/cast-lock.mjs'

export const EXTRA_CLI_COMMANDS = [
  { name: 'sdlc', description: 'Run 5-Stage Hybrid SDLC Kanban WIP <= 2 & Stage 5 SQLite crash triage check', args: ['--triage'] },
  { name: 'cast-audit', description: 'Audit recurring cast continuity & compile locked 9:16 shot prompts', args: ['--cast', '--visual'] },
]

function readFlag(args: string[], flag: string, fallback = ''): string {
  const idx = args.indexOf(flag)
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : fallback
}

export function tryRunExtraCliCommand(command: string, argv: string[]) {
  if (command === 'sdlc') {
    const report = runSdlcCheck({ triage: argv.includes('--triage') })
    return { ok: Boolean(report.ok), data: report }
  }

  if (command === 'cast-audit') {
    const castId = readFlag(argv, '--cast', 'advisory_mentor')
    const visual = readFlag(argv, '--visual', 'Tight 9:16 portrait medium shot holding official circular')
    const shots = [{ shot: 1, window: '0:00-0:03', visual }]
    const audit = auditCastContinuity({ castId, shots })
    const compiled = compileLockedShotPrompts({ castId, shots })
    return { ok: audit.valid, data: { audit, compiled } }
  }

  return null
}
