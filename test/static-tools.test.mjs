import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const t = await server.ssrLoadModule('/src/features/bots/static-tools.ts')
const q = await server.ssrLoadModule('/src/features/bots/local-queue.ts')
await server.close()

test('static tools run without a backend', () => {
  assert.match(t.runStaticTool('plan a week about coffee', 'Demo'), /7-day plan[\s\S]*Sun/)
  assert.match(t.runStaticTool('give me variants about tea', 'Demo'), /Variant A[\s\S]*Variant B/)
  assert.match(t.runStaticTool('pre-flight: Great coffee #a #b #c', 'Demo'), /PASS/)
  assert.match(t.runStaticTool('pre-flight: guaranteed results', 'Demo'), /NEEDS FIXES/)
  assert.match(t.runStaticTool('queue a draft about tea', 'Demo'), /pending approval[\s\S]*Nothing was published|Queued locally/)
  assert.equal(t.runStaticTool('hello', 'Demo'), null)
  assert.equal(typeof q.exportQueueJson(), 'string')
})
