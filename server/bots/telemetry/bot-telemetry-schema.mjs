export function ensureBotTelemetrySchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS bot_runs (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      brandId TEXT NOT NULL,
      botId TEXT NOT NULL,
      runtime TEXT NOT NULL,
      status TEXT NOT NULL,
      stepCount INTEGER NOT NULL DEFAULT 0,
      startedAt TEXT NOT NULL,
      completedAt TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_bot_runs_tenant ON bot_runs(userId, brandId, startedAt DESC);

    CREATE TABLE IF NOT EXISTS bot_logs (
      id TEXT PRIMARY KEY,
      runId TEXT NOT NULL,
      userId TEXT NOT NULL,
      brandId TEXT NOT NULL,
      level TEXT NOT NULL,
      event TEXT NOT NULL,
      detailJson TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bot_logs_tenant ON bot_logs(userId, brandId, createdAt DESC);

    CREATE TABLE IF NOT EXISTS bot_crashes (
      id TEXT PRIMARY KEY,
      runId TEXT NOT NULL,
      userId TEXT NOT NULL,
      brandId TEXT NOT NULL,
      errorCode TEXT NOT NULL,
      message TEXT NOT NULL,
      filePath TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bot_crashes_tenant ON bot_crashes(userId, brandId, createdAt DESC);

    CREATE TABLE IF NOT EXISTS bot_lessons (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      brandId TEXT NOT NULL,
      botId TEXT NOT NULL,
      triggerPattern TEXT NOT NULL,
      lessonHint TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bot_lessons_tenant ON bot_lessons(userId, brandId, createdAt DESC);
  `)
}
