const SECRET_PATTERNS = [
  /GOCSPX-[A-Za-z0-9_-]+/g,
  /AIza[0-9A-Za-z_-]{30,45}/g,
  /\bsk-[A-Za-z0-9_-]{20,}/g,
  /\bgsk_[A-Za-z0-9_-]{20,}/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/g,
  /\bxox[baprs]-[A-Za-z0-9-]{15,}/g,
  /Bearer\s+[A-Za-z0-9._~+/=-]+/gi,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
]

const SENSITIVE_KEY_RE = /^(password|passwd|secret|client_secret|apikey|api_key|token|access_token|refresh_token|cookie|set-cookie|authorization|credential)$/i

export function redactString(input = '') {
  let out = String(input)
  for (const pattern of SECRET_PATTERNS) {
    out = out.replace(pattern, '[REDACTED]')
  }
  return out
}

export function redactObject(value, depth = 0) {
  if (depth > 6 || value == null) return value
  if (typeof value === 'string') return redactString(value)
  if (typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map((item) => redactObject(item, depth + 1))

  const clean = {}
  for (const [k, v] of Object.entries(value)) {
    clean[k] = SENSITIVE_KEY_RE.test(k) ? '[REDACTED]' : redactObject(v, depth + 1)
  }
  return clean
}
