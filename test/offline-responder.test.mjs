import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const mod = await server.ssrLoadModule('/src/features/bots/bot-offline-responder.ts')
await server.close()
const reply = (text) => mod.buildConversationalOfflineReply({
  text, botName: 'Task Automator', botRole: 'x', brandName: 'Demo', mode: 'demo',
})

test('demo bot handles basics', () => {
  assert.match(reply('hi'), /online/)
  assert.match(reply('write a script about coffee'), /HOOK[\s\S]*CTA[\s\S]*coffee/)
  assert.match(reply('write a caption about tea'), /tea[\s\S]*#/)
  assert.match(reply('what can you do?'), /Demo Mode/)
  assert.match(reply('thanks'), /Anytime/)
  assert.match(reply('qwerty'), /Understood/)
})
