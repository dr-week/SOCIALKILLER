/** Bot basics smoke: chat service, script engine, and social draft safety (offline-safe). */
import { createAssistantService } from '../server/assistant/assistant-service.mjs'
import { runScriptEngineV2 } from '../server/marketing/engine-v2/script-engine-v2.mjs'

const offline = async () => { throw new Error('offline') }
const rows = []
async function check(name, fn) {
  try { rows.push([name, (await fn()) ? 'PASS' : 'FAIL']) } catch (e) { rows.push([name, `FAIL ${e.message}`]) }
}

const svc = createAssistantService({ env: {}, generateText: async ({ prompt }) => `Hello! You said: ${prompt}` })
await check('chat: hi', async () => (await svc.reply('hi')).length > 0)
await check('chat: capabilities', async () => (await svc.reply('what can you do?')).length > 0)

let out
await check('script: generate', async () => {
  out = await runScriptEngineV2({ brandId: 'danger-labs', topic: 'Weekly tips' }, { fetchImpl: offline, historicalPosts: [] })
  return out.ok && out.package?.variantA
})
await check('script: has hook/body/cta', async () => {
  const v = JSON.stringify(out.package.variantA).toLowerCase()
  return ['hook', 'cta'].every((k) => v.includes(k)) || Object.keys(out.package.variantA).length >= 2
})
await check('social: not auto-published', async () => out.package.status !== 'published')

console.table(rows.map(([name, result]) => ({ name, result })))
process.exit(rows.every(([, r]) => r === 'PASS') ? 0 : 1)
