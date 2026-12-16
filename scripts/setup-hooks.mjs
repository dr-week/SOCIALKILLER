/**
 * Configures local Git hooks (.githooks/) and ensures executable permissions.
 */
import { execSync } from 'node:child_process'
import { chmodSync, existsSync } from 'node:fs'

for (const hook of ['.githooks/pre-commit', '.githooks/commit-msg', '.githooks/post-commit']) {
  if (existsSync(hook)) chmodSync(hook, 0o755)
}
execSync('git config core.hooksPath .githooks', { stdio: 'inherit' })
console.log('Configured git core.hooksPath -> .githooks')
