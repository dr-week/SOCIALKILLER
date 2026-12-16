/**
 * Brand Voice & Caption Validator for danger.labs
 * Derived from agent-knowledge/learned/2026-12-16_danger-labs-social-voice-and-rules.md
 */

export function extractHashtags(caption = '') {
  return String(caption).match(/#[A-Za-z0-9_]+/g) || []
}

export function validateDangerLabsCaption({ caption = '', platform = 'instagram', existingCaptions = [] }) {
  const text = String(caption).trim()
  const errors = []
  if (!text) return { valid: false, errors: ['Caption cannot be empty'], hashtags: [] }

  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const firstLine = lines[0] || ''
  if (!firstLine || firstLine.startsWith('#') || firstLine.length > 140) {
    errors.push('First line must be a concise hook (<= 140 chars, not starting with #)')
  }

  const hashtags = extractHashtags(text)
  if (hashtags.length < 3 || hashtags.length > 5) {
    errors.push(`Use 3 to 5 hashtags per caption (found ${hashtags.length})`)
  }
  if (platform === 'instagram' && hashtags.length !== 5) {
    errors.push(`Instagram captions require exactly 5 hashtags (found ${hashtags.length})`)
  }

  if (platform === 'linkedin' && !text.includes('Follow @DANGER.LABS')) {
    errors.push('LinkedIn captions must end with "Follow @DANGER.LABS"')
  }

  const normalized = text.toLowerCase()
  if (existingCaptions.some(c => String(c).trim().toLowerCase() === normalized)) {
    errors.push('Caption must be unique; duplicate found in posting history')
  }

  if (/\b(as an ai|batch approved|process note)\b/i.test(text)) {
    errors.push('Remove process or meta lines from caption')
  }

  return { valid: errors.length === 0, errors, hashtags }
}
