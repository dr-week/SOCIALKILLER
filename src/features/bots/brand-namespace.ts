/** Per-brand sandbox: every persisted key is namespaced by brand id. */
export function brandKey(base: string, brandId: string): string {
  return `${base}::${brandId || 'default'}`
}

export function readBrandJson<T>(base: string, brandId: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(brandKey(base, brandId))
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

export function writeBrandJson(base: string, brandId: string, value: unknown): void {
  try { localStorage.setItem(brandKey(base, brandId), JSON.stringify(value)) } catch { /* quota */ }
}
