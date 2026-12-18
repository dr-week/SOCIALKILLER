/**
 * Autonomous Content Engine SQLite Schema (<120 lines)
 * Covers 4-step closed loop: Analytics -> Script Engine v2 -> Video Render/QC -> Publish/Leads.
 */

export function initializeContentEngineSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_briefs (
      id TEXT PRIMARY KEY,
      brandId TEXT NOT NULL DEFAULT 'danger-labs',
      triggerKind TEXT NOT NULL DEFAULT 'manual',
      topic TEXT NOT NULL,
      whyNow TEXT NOT NULL DEFAULT '',
      targetSlot TEXT NOT NULL DEFAULT '15:00',
      patternKey TEXT NOT NULL DEFAULT 'objection',
      relevanceScore REAL NOT NULL DEFAULT 0.8,
      sourceUrlsJson TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'ready',
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_briefs_brand ON content_briefs(brandId, createdAt DESC);

    CREATE TABLE IF NOT EXISTS script_packages (
      id TEXT PRIMARY KEY,
      briefId TEXT NOT NULL,
      brandId TEXT NOT NULL DEFAULT 'danger-labs',
      hooksJson TEXT NOT NULL DEFAULT '[]',
      variantAJson TEXT NOT NULL DEFAULT '{}',
      variantBJson TEXT NOT NULL DEFAULT '{}',
      claimsJson TEXT NOT NULL DEFAULT '[]',
      criticScoresJson TEXT NOT NULL DEFAULT '{}',
      rewriteCount INTEGER NOT NULL DEFAULT 0,
      riskRoute TEXT NOT NULL DEFAULT 'human_required',
      validationErrorsJson TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_packages_brand ON script_packages(brandId, createdAt DESC);

    CREATE TABLE IF NOT EXISTS media_render_jobs (
      id TEXT PRIMARY KEY,
      packageId TEXT NOT NULL,
      brandId TEXT NOT NULL DEFAULT 'danger-labs',
      engineProfile TEXT NOT NULL DEFAULT 'free_dev',
      variantKey TEXT NOT NULL DEFAULT 'A',
      mp4Path TEXT NOT NULL DEFAULT '',
      publicUrl TEXT NOT NULL DEFAULT '',
      qcReportJson TEXT NOT NULL DEFAULT '{}',
      costUsd REAL NOT NULL DEFAULT 0,
      regenCount INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'queued',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS metric_snapshots (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      brandId TEXT NOT NULL DEFAULT 'danger-labs',
      platformId TEXT NOT NULL,
      patternKey TEXT NOT NULL DEFAULT 'objection',
      slotKey TEXT NOT NULL DEFAULT '15:00',
      windowKey TEXT NOT NULL DEFAULT '24h',
      views INTEGER NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      comments INTEGER NOT NULL DEFAULT 0,
      shares INTEGER NOT NULL DEFAULT 0,
      saves INTEGER NOT NULL DEFAULT 0,
      capturedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_snapshots_brand_window ON metric_snapshots(brandId, windowKey);

    CREATE TABLE IF NOT EXISTS brand_compliance_rules (
      brandId TEXT PRIMARY KEY,
      allowedDomainsJson TEXT NOT NULL DEFAULT '[]',
      blockedPhrasesJson TEXT NOT NULL DEFAULT '[]',
      sensitiveKeywordsJson TEXT NOT NULL DEFAULT '[]',
      rssFeedsJson TEXT NOT NULL DEFAULT '[]',
      leadTriggerWord TEXT NOT NULL DEFAULT 'INFO',
      dailyBudgetCapUsd REAL NOT NULL DEFAULT 10.0,
      autoApproveUnlocked INTEGER NOT NULL DEFAULT 0,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS engine_cost_ledger (
      id TEXT PRIMARY KEY,
      brandId TEXT NOT NULL,
      dayKey TEXT NOT NULL,
      service TEXT NOT NULL,
      amountUsd REAL NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lead_reply_dedupe (
      commentId TEXT PRIMARY KEY,
      brandId TEXT NOT NULL,
      platformId TEXT NOT NULL,
      leadId TEXT NOT NULL,
      repliedAt TEXT NOT NULL
    );
  `)

  const now = new Date().toISOString()
  const seed = db.prepare(`
    INSERT OR IGNORE INTO brand_compliance_rules
      (brandId, allowedDomainsJson, blockedPhrasesJson, sensitiveKeywordsJson, rssFeedsJson, leadTriggerWord, dailyBudgetCapUsd, autoApproveUnlocked, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  seed.run(
    'danger-labs',
    JSON.stringify(['github.com', 'developer.mozilla.org', 'nodejs.org', 'nmc.org.in', 'who.int']),
    JSON.stringify(['no hidden costs', 'guaranteed hostel safety', '100% visa guarantee', 'guaranteed placement']),
    JSON.stringify(['fee', 'fees', 'tuition', 'eligibility', 'regulation', 'regulatory', 'nmc', 'fmge', 'visa', 'news']),
    JSON.stringify(['https://hnrss.org/frontpage']),
    'DOCTOR',
    12.0,
    0,
    now
  )
}
