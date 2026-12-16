import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { Readable } from 'node:stream'
import test from 'node:test'
import { createBotRoutes } from './bot-routes.mjs'
import { sanitizeSandboxSegment } from './telemetry/bot-file-logger.mjs'
import { clearBrowserSessionsForTest } from './browser/browser-session.mjs'

async function callBot(handler, method, path, body = null) {
  const req = Readable.from(body == null ? [] : [JSON.stringify(body)])
  req.method = method
  req.url = path
  req.headers = { host: '127.0.0.1:4174', 'content-type': 'application/json' }
  const out = { status: 0, body: null }
  const readJsonBody = async (r) => {
    const chunks = []
    for await (const c of r) chunks.push(Buffer.from(c))
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
  }
  await handler({
    req,
    res: {},
    url: new URL(path, 'http://127.0.0.1:4174'),
    json: (_res, status, payload) => { out.status = status; out.body = payload; return true },
    readJsonBody,
  })
  return out
}

test('Bots Platform: basic greeting, HITL gate, brand automation isolation, logs/crashes & secret redaction', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'sk-bots-test-'))
  clearBrowserSessionsForTest()
  const memDb = new DatabaseSync(':memory:')

  try {
    const fakeSecret = ['GOCSPX', 'FakeSecretValue1234567890'].join('-')
    const routes = createBotRoutes({
      database: memDb,
      rootDir: tempRoot,
      aiRouter: async ({ prompt }) => {
        if (prompt.includes('CRASH_ME')) throw new Error(`Provider failed with token ${fakeSecret} and Bearer abc.def.ghi`)
        return { ok: true, provider: 'mock-ai', text: `AI answered: ${prompt}` }
      },
    })

    // 1. Basic conversational greeting
    const hi = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: 'brand-a', brandName: 'Alpha Co', botId: 'content-ops', text: 'Hi there!',
    })
    assert.equal(hi.status, 200)
    assert.equal(hi.body.ok, true)
    assert.match(hi.body.reply, /Alpha Co/)

    // 2. HITL Approval Gate blocks publish_post until approvedTool is passed
    const blocked = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: 'brand-a', brandName: 'Alpha Co', text: 'Publish now to Instagram',
    })
    assert.equal(blocked.body.status, 'waiting_approval')
    assert.equal(blocked.body.pendingApproval.toolName, 'publish_post')

    const approved = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: 'brand-a', brandName: 'Alpha Co', text: 'Publish now to Instagram', approvedTool: 'publish_post',
    })
    assert.equal(approved.body.status, 'ok')

    // 3. Brand-scoped draft automation creation & isolation
    const uniqueBrandA = `brand-a-${Date.now()}`
    const uniqueBrandB = `brand-b-${Date.now()}`
    const created = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: uniqueBrandA, brandName: 'Alpha', text: 'Create a scheduled automation for weekly reels',
    })
    assert.equal(created.body.status, 'ok')
    assert.equal(created.body.toolOutput.rule.enabled, false) // Draft-first safety!

    const listB = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: uniqueBrandB, brandName: 'Beta', text: 'List my automations',
    })
    assert.equal(listB.body.toolOutput.ruleCount, 0)

    // 4. Crash logging, separate logs/ and crashes/ folders, secret redaction & self-learning lesson
    const crashed = await callBot(routes, 'POST', '/api/bots/chat', {
      userId: 'user-1', brandId: 'brand-a', brandName: 'Alpha Co', text: 'Please CRASH_ME now',
    })
    assert.equal(crashed.body.status, 'error')

    const logsDir = join(tempRoot, 'data', 'brands', 'brand-a', 'logs')
    const crashesDir = join(tempRoot, 'data', 'brands', 'brand-a', 'crashes')
    assert.equal(existsSync(logsDir), true)
    assert.equal(existsSync(crashesDir), true)

    const crashFiles = readdirSync(crashesDir)
    assert.equal(crashFiles.length, 1)
    const crashContent = readFileSync(join(crashesDir, crashFiles[0]), 'utf8')
    assert.equal(crashContent.includes(fakeSecret), false)
    assert.equal(crashContent.includes('abc.def.ghi'), false)
    assert.equal(crashContent.includes('[REDACTED]'), true)

    const telA = await callBot(routes, 'GET', '/api/bots/telemetry?userId=user-1&brandId=brand-a')
    assert.equal(telA.body.crashes.length, 1)
    assert.equal(telA.body.lessons.length, 1)

    const telOtherUser = await callBot(routes, 'GET', '/api/bots/telemetry?userId=user-2&brandId=brand-a')
    assert.equal(telOtherUser.body.crashes.length, 0)

    // 5. Path traversal guard
    assert.equal(sanitizeSandboxSegment('../../etc/passwd'), '------etc-passwd')
  } finally {
    rmSync(tempRoot, { recursive: true, force: true })
  }
})
