import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'

const FORBIDDEN_FILES = [
  /^\.env(\..+)?$/,
  /client_secret_.*\.json$/i,
  /\.pem$/i,
  /id_rsa$/i,
]

const SECRET_RULES = [
  { name: 'Google OAuth Client Secret', re: /GOCSPX-[A-Za-z0-9_-]{16,}/ },
  { name: 'Google API Key', re: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'OpenAI / OpenRouter Secret Key', re: /\bsk-(?:proj-|or-v1-)?[A-Za-z0-9_-]{28,}/ },
  { name: 'Groq Secret Key', re: /\bgsk_[A-Za-z0-9]{28,}/ },
  { name: 'GitHub Personal Access Token', re: /\bgh[pousr]_[A-Za-z0-9]{28,}/ },
  { name: 'PEM Private Key', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
]

const SELF_ALLOWLIST = new Set([
  'scripts/security-check.mjs',
  'server/bots/telemetry/secret-redactor.mjs',
])

const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split(/\r?\n/)
  .map((f) => f.trim())
  .filter(Boolean)

const failures = []

for (const file of tracked) {
  if (file !== '.env.example' && FORBIDDEN_FILES.some((re) => re.test(file))) {
    failures.push(`Forbidden credential file tracked in git: ${file}`)
    continue
  }
  if (SELF_ALLOWLIST.has(file) || !existsSync(file) || !statSync(file).isFile()) continue
  if (/\.(png|jpg|jpeg|webp|gif|ico|tgz|woff2?|sqlite)$/i.test(file)) continue

  const content = readFileSync(file, 'utf8')
  for (const rule of SECRET_RULES) {
    if (rule.re.test(content)) {
      failures.push(`${rule.name} pattern detected in tracked file: ${file}`)
    }
  }
}

const routerSrc = readFileSync('server/router.mjs', 'utf8')
for (const guardedPath of ['/api/bots', '/api/auth', '/api/storage', '/api/automations', '/api/runtime']) {
  if (!routerSrc.includes(guardedPath)) {
    failures.push(`server/router.mjs missing origin guard reference for ${guardedPath}`)
  }
}

if (failures.length) {
  console.error('SECURITY CHECK FAILED:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}

console.log(`Security check passed: ${tracked.length} tracked files scanned; 0 leaked secrets; router guards active.`)
