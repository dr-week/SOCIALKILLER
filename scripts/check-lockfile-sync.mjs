/** Fails if package-lock.json is out of sync with package.json (CI uses `npm ci`). */
import { spawnSync } from 'node:child_process'

const r = spawnSync('npm', ['ci', '--dry-run', '--ignore-scripts'], { encoding: 'utf8' })
if (r.status !== 0) {
  console.error('package-lock.json is out of sync with package.json.')
  console.error('Fix: npm install --package-lock-only --ignore-scripts')
  process.exit(1)
}
console.log('Lockfile check passed: package-lock.json is in sync.')
