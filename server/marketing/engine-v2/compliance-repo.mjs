/**
 * Repository for Autonomous Content Engine tables (<135 lines)
 */
import { randomUUID } from 'node:crypto'
import { db } from '../../db/sqlite-engine.mjs'

const DEFAULT_RULES = {
  allowedDomains: ['github.com', 'developer.mozilla.org', 'nodejs.org', 'nmc.org.in', 'who.int', 'ugc.gov.in'],
  blockedPhrases: ['no hidden costs', 'guaranteed hostel safety', '100% visa guarantee', 'guaranteed placement'],
  sensitiveKeywords: ['fee', 'fees', 'tuition', 'eligibility', 'regulation', 'regulatory', 'nmc', 'fmge', 'visa', 'news'],
  rssFeeds: ['https://hnrss.org/frontpage'],
  leadTriggerWord: 'DOCTOR',
  dailyBudgetCapUsd: 12.0,
  autoApproveUnlocked: false,
}

function parseJson(raw, fallback) {
  try { return JSON.parse(raw) } catch { return fallback }
}

export function getBrandComplianceRules(brandId = 'danger-labs') {
  const row = db.prepare(`SELECT * FROM brand_compliance_rules WHERE brandId = ?`).get(brandId)
  if (!row) return { brandId, ...DEFAULT_RULES }
  return {
    brandId: row.brandId,
    allowedDomains: parseJson(row.allowedDomainsJson, DEFAULT_RULES.allowedDomains),
    blockedPhrases: parseJson(row.blockedPhrasesJson, DEFAULT_RULES.blockedPhrases),
    sensitiveKeywords: parseJson(row.sensitiveKeywordsJson, DEFAULT_RULES.sensitiveKeywords),
    rssFeeds: parseJson(row.rssFeedsJson, DEFAULT_RULES.rssFeeds),
    leadTriggerWord: row.leadTriggerWord || 'DOCTOR',
    dailyBudgetCapUsd: Number(row.dailyBudgetCapUsd ?? 12.0),
    autoApproveUnlocked: Boolean(row.autoApproveUnlocked),
  }
}

export function upsertBrandComplianceRules(brandId, patch = {}) {
  const cur = getBrandComplianceRules(brandId)
  const next = { ...cur, ...patch, brandId }
  db.prepare(`
    INSERT INTO brand_compliance_rules
      (brandId, allowedDomainsJson, blockedPhrasesJson, sensitiveKeywordsJson, rssFeedsJson, leadTriggerWord, dailyBudgetCapUsd, autoApproveUnlocked, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(brandId) DO UPDATE SET
      allowedDomainsJson = excluded.allowedDomainsJson,
      blockedPhrasesJson = excluded.blockedPhrasesJson,
      sensitiveKeywordsJson = excluded.sensitiveKeywordsJson,
      rssFeedsJson = excluded.rssFeedsJson,
      leadTriggerWord = excluded.leadTriggerWord,
      dailyBudgetCapUsd = excluded.dailyBudgetCapUsd,
      autoApproveUnlocked = excluded.autoApproveUnlocked,
      updatedAt = excluded.updatedAt
  `).run(
    brandId,
    JSON.stringify(next.allowedDomains),
    JSON.stringify(next.blockedPhrases),
    JSON.stringify(next.sensitiveKeywords),
    JSON.stringify(next.rssFeeds),
    String(next.leadTriggerWord || 'DOCTOR').toUpperCase(),
    Number(next.dailyBudgetCapUsd || 12),
    next.autoApproveUnlocked ? 1 : 0,
    new Date().toISOString()
  )
  return getBrandComplianceRules(brandId)
}

export function saveContentBrief(input = {}) {
  const brief = {
    id: input.id || `brief-${randomUUID().slice(0, 8)}`,
    brandId: String(input.brandId || 'danger-labs'),
    triggerKind: String(input.triggerKind || 'manual'),
    topic: String(input.topic || 'Short-form explainer').trim(),
    whyNow: String(input.whyNow || 'High-intent audience question'),
    targetSlot: String(input.targetSlot || '15:00'),
    patternKey: String(input.patternKey || 'parent_voice'),
    relevanceScore: Number(input.relevanceScore ?? 0.85),
    sourceUrls: Array.isArray(input.sourceUrls) ? input.sourceUrls : [],
    status: String(input.status || 'ready'),
    createdAt: input.createdAt || new Date().toISOString(),
  }
  db.prepare(`
    INSERT OR REPLACE INTO content_briefs
      (id, brandId, triggerKind, topic, whyNow, targetSlot, patternKey, relevanceScore, sourceUrlsJson, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    brief.id, brief.brandId, brief.triggerKind, brief.topic, brief.whyNow,
    brief.targetSlot, brief.patternKey, brief.relevanceScore, JSON.stringify(brief.sourceUrls), brief.status, brief.createdAt
  )
  return brief
}

export function listContentBriefs(brandId = 'danger-labs', limit = 20) {
  return db.prepare(`SELECT * FROM content_briefs WHERE brandId = ? ORDER BY createdAt DESC LIMIT ?`)
    .all(brandId, limit)
    .map((r) => ({ ...r, sourceUrls: parseJson(r.sourceUrlsJson, []) }))
}

export function saveScriptPackage(pkg) {
  const id = pkg.id || `pkg-${randomUUID().slice(0, 8)}`
  const createdAt = pkg.createdAt || new Date().toISOString()
  db.prepare(`
    INSERT OR REPLACE INTO script_packages
      (id, briefId, brandId, hooksJson, variantAJson, variantBJson, claimsJson, criticScoresJson, rewriteCount, riskRoute, validationErrorsJson, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, pkg.briefId, pkg.brandId, JSON.stringify(pkg.hooks || []),
    JSON.stringify(pkg.variantA || {}), JSON.stringify(pkg.variantB || {}),
    JSON.stringify(pkg.claims || []), JSON.stringify(pkg.critic || {}),
    Number(pkg.rewriteCount || 0), pkg.riskRoute || 'human_required',
    JSON.stringify(pkg.validationErrors || []), createdAt
  )
  return { ...pkg, id, createdAt }
}

export function listScriptPackages(brandId = 'danger-labs', limit = 15) {
  return db.prepare(`SELECT * FROM script_packages WHERE brandId = ? ORDER BY createdAt DESC LIMIT ?`)
    .all(brandId, limit)
    .map((r) => ({
      id: r.id, briefId: r.briefId, brandId: r.brandId,
      hooks: parseJson(r.hooksJson, []),
      variantA: parseJson(r.variantAJson, {}),
      variantB: parseJson(r.variantBJson, {}),
      claims: parseJson(r.claimsJson, []),
      critic: parseJson(r.criticScoresJson, {}),
      rewriteCount: r.rewriteCount,
      riskRoute: r.riskRoute,
      validationErrors: parseJson(r.validationErrorsJson, []),
      createdAt: r.createdAt,
    }))
}
