import { brandKey, readBrandJson, writeBrandJson } from '../brand-namespace'

const SEMANTIC_BASE = 'sk_bots_semantic_v1'
const MAX_FACTS = 12
const MAX_RECALL_CHARS = 240

export interface SemanticMemory {
  facts: string[]
  updatedAt: string
}

export function recallBrandMemory(brandId: string, userId = 'local'): string {
  const mem = readBrandJson<SemanticMemory>(SEMANTIC_BASE, brandId, { facts: [], updatedAt: '' }, userId)
  if (!mem.facts.length) return ''
  return mem.facts.slice(0, 4).join(' · ').slice(0, MAX_RECALL_CHARS)
}

export function rememberBrandFact(brandId: string, fact: string, userId = 'local'): void {
  const clean = fact.trim().replace(/\s+/g, ' ').slice(0, 120)
  if (!clean) return
  const mem = readBrandJson<SemanticMemory>(SEMANTIC_BASE, brandId, { facts: [], updatedAt: '' }, userId)
  const deduped = [clean, ...mem.facts.filter(f => f !== clean)].slice(0, MAX_FACTS)
  writeBrandJson(SEMANTIC_BASE, brandId, { facts: deduped, updatedAt: new Date().toISOString() }, userId)
}

export function getSemanticStorageKey(brandId: string, userId = 'local'): string {
  return brandKey(SEMANTIC_BASE, brandId, userId)
}
