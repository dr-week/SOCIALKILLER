/**
 * Zero-token post-commit logger: appends commit SHA, ISO timestamp,
 * commit subject, and modified files to .memory-bank/commit-log.md.
 */
import { execSync } from 'node:child_process'
import { appendFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const logPath = join(process.cwd(), '.memory-bank', 'commit-log.md')
if (!existsSync(logPath)) process.exit(0)

try {
  const sha = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
  const msg = execSync('git log -1 --pretty=%s', { encoding: 'utf8' }).trim()
  const files = execSync('git diff-tree --no-commit-id --name-only -r HEAD', { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean)
    .join(', ')
  const line = `- \`${new Date().toISOString()}\` \`${sha}\` **${msg}** — ${files || 'no files'}\n`
  appendFileSync(logPath, line, 'utf8')
} catch {
  // Never fail a commit if logging encounters a transient git state.
}
