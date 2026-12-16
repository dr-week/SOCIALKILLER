/** Per-user + per-brand sandbox: every persisted key is namespaced by (userId, brandId). */
export function brandKey(base: string, brandId: string, userId = 'local-guest'): string {
  return `${base}::${userId || 'local-guest'}::${brandId || 'default'}`
}

export function readBrandJson<T>(base: string, brandId: string, fallback: T, userId = 'local-guest'): T {
  try {
    const raw = localStorage.getItem(brandKey(base, brandId, userId))
    if (raw) return JSON.parse(raw)
    if (!userId || userId === 'local-guest') {
      const legacy = localStorage.getItem(`${base}::${brandId || 'default'}`)
      if (legacy) return JSON.parse(legacy)
    }
    return fallback
  } catch {
    return fallback
  }
}

export function writeBrandJson(base: string, brandId: string, value: unknown, userId = 'local-guest'): void {
  try {
    localStorage.setItem(brandKey(base, brandId, userId), JSON.stringify(value))
  } catch { /* quota */ }
}
