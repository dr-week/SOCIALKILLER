import { routeAiCompletion } from '../assistant/ai-router.mjs'
import { controlBrowserSession } from './browser/browser-session.mjs'
import {
  createDraftAutomationTool,
  inspectPlatformScreenTool,
  listBrandAutomationsTool,
  runPostPreflightTool,
} from './tools/bot-automation-tools.mjs'

export const MAX_BOT_TOOL_STEPS = 4

function classifyIntent(text = '') {
  const lower = text.toLowerCase()
  if (/\b(publish now|post live|push live|spend budget)\b/.test(lower)) return { tool: 'publish_post', requiresApproval: true }
  if (/\b(log ?in|sign ?in|connect linkedin|connect slack|connect meta|2fa|captcha)\b/.test(lower)) {
    const screen = lower.includes('slack') ? 'slackSignin' : lower.includes('meta') || lower.includes('instagram') ? 'metaComposerEmpty' : 'linkedin'
    return { tool: 'browser_login_handoff', screen, requiresApproval: true }
  }
  if (/\b(create|add|schedule)\b.*\b(automation|workflow)\b/.test(lower)) return { tool: 'create_brand_automation', requiresApproval: false }
  if (/\b(list|show|check)\b.*\b(automations?|workflows?)\b/.test(lower)) return { tool: 'list_brand_automations', requiresApproval: false }
  if (/\b(pre-?flight|validate caption|hashtag check|29-?day)\b/.test(lower)) return { tool: 'run_post_preflight', requiresApproval: false }
  if (/\b(open browser|inspect screen|element map|linkedin feed|meta composer)\b/.test(lower)) {
    const screen = lower.includes('meta') ? 'metaComposerEmpty' : lower.includes('slack') ? 'slackSignin' : 'linkedin'
    return { tool: 'inspect_platform_screen', screen, requiresApproval: false }
  }
  return { tool: null, requiresApproval: false }
}

function buildSmartReply({ text, brandName, botId, toolOutput }) {
  const t = text.trim()
  if (toolOutput) {
    if (toolOutput.tool === 'list_brand_automations') {
      const names = toolOutput.rules.map((r) => `• ${r.name} (${r.enabled ? 'active' : 'draft'})`).join('\n')
      return `Workspace "${brandName}" has ${toolOutput.ruleCount} automation(s) and ${toolOutput.runCount} recorded run(s).\n${names || '• No rules yet — ask me to "create a scheduled automation" to add a safe draft rule.'}`
    }
    if (toolOutput.tool === 'create_brand_automation') {
      return `Created draft-first automation "${toolOutput.rule.name}" for "${brandName}" (status: disabled until you review & activate in Automations).`
    }
    if (toolOutput.tool === 'run_post_preflight') {
      return toolOutput.ok
        ? `Pre-Flight PASSED (${toolOutput.hashtags.length} hashtags verified). Ready to queue for HITL approval.`
        : `Pre-Flight caught ${toolOutput.errors.length} issue(s):\n• ${toolOutput.errors.join('\n• ')}`
    }
    if (toolOutput.tool === 'inspect_platform_screen') {
      return `Opened Live Browser Viewport on "${toolOutput.screenKey}" with ${toolOutput.elements.length} verified UI elements highlighted in the right pane.`
    }
  }
  if (/^(hi|hello|hey|yo|good\s+(morning|afternoon|evening))\b/i.test(t)) {
    return `Hi! I'm your ${botId} agent inside the "${brandName}" sandbox. I can draft danger.labs captions (3–5 hashtags), run pre-flight schedule checks, create brand-isolated draft automations, or open the Live Browser Viewport for human-handoff sign-ins. What would you like to work on?`
  }
  return null
}

export function createBotOrchestrator({ telemetry, aiRouter = routeAiCompletion, rootDir = process.cwd() }) {
  return async function runBotTurn(input = {}) {
    const userId = String(input.userId || 'local-guest')
    const brandId = String(input.brandId || 'default')
    const brandName = String(input.brandName || brandId)
    const botId = String(input.botId || 'task-automator')
    const text = String(input.text || '').trim()
    const run = telemetry.startRun({ userId, brandId, botId, runtime: 'server' })
    let steps = 0

    try {
      const intent = classifyIntent(text)
      if (intent.requiresApproval && input.approvedTool !== intent.tool) {
        telemetry.finishRun({ runId: run.id, userId, brandId, status: 'waiting_approval', stepCount: 1 })
        return {
          status: 'waiting_approval',
          runId: run.id,
          provider: 'hitl-gate',
          reply: `Approval required before running "${intent.tool}" in sandbox "${brandName}".`,
          pendingApproval: { toolName: intent.tool, args: { brandId, screen: intent.screen || 'default', prompt: text.slice(0, 160) } },
        }
      }

      let toolOutput = null
      if (intent.tool && steps < MAX_BOT_TOOL_STEPS) {
        steps += 1
        if (intent.tool === 'list_brand_automations') toolOutput = listBrandAutomationsTool(brandId)
        else if (intent.tool === 'create_brand_automation') toolOutput = createDraftAutomationTool({ brandId, topic: text })
        else if (intent.tool === 'run_post_preflight') toolOutput = runPostPreflightTool({ caption: text })
        else if (intent.tool === 'inspect_platform_screen') {
          controlBrowserSession({ userId, brandId, command: 'navigate', target: intent.screen, rootDir })
          toolOutput = inspectPlatformScreenTool(intent.screen)
        } else if (intent.tool === 'browser_login_handoff') {
          controlBrowserSession({ userId, brandId, command: 'navigate', target: intent.screen, rootDir })
          const session = controlBrowserSession({ userId, brandId, command: 'handoff', reason: `Sign in on ${intent.screen} inside your isolated "${brandName}" profile.`, rootDir })
          toolOutput = { tool: 'browser_login_handoff', sessionStatus: session.status, url: session.currentUrl }
        } else if (intent.tool === 'publish_post') {
          toolOutput = { tool: 'publish_post', queuedDraftOnly: true }
        }
        telemetry.logEvent({ runId: run.id, userId, brandId, event: 'tool.executed', detail: { tool: intent.tool, steps } })
      }

      const direct = buildSmartReply({ text, brandName, botId, toolOutput })
      if (direct) {
        telemetry.finishRun({ runId: run.id, userId, brandId, status: 'succeeded', stepCount: steps })
        return { status: 'ok', runId: run.id, provider: toolOutput ? 'bot-tools' : 'bot-conversational', reply: direct, toolOutput }
      }

      const lessons = telemetry.getRecentLessons({ userId, brandId, limit: 3 }).map((l) => l.lessonHint).join(' | ')
      const sys = [input.system || `Brand: ${brandName}. Bot: ${botId}.`, lessons ? `Lessons: ${lessons}` : ''].filter(Boolean).join('\n')
      const ai = await aiRouter({ prompt: text, systemPrompt: sys, apiKey: input.byokKey || process.env.GEMINI_API_KEY || '' })
      const reply = ai.provider === 'offline'
        ? `[${brandName} · ${botId}] Here's an action plan for "${text.slice(0, 110)}":\n1. Draft hook (<=140 chars) + 3–5 verified hashtags.\n2. Run Pre-Flight check against the 29-day Meta window.\n3. Queue as draft for HITL approval.`
        : ai.text
      telemetry.finishRun({ runId: run.id, userId, brandId, status: 'succeeded', stepCount: steps })
      return { status: 'ok', runId: run.id, provider: ai.provider || 'ai-router', reply, toolOutput }
    } catch (err) {
      const crash = telemetry.recordCrash({ runId: run.id, userId, brandId, botId, errorCode: err?.code || 'orchestrator_error', message: err?.message || String(err), context: { text } })
      telemetry.finishRun({ runId: run.id, userId, brandId, status: 'failed', stepCount: steps })
      return { status: 'error', runId: run.id, provider: 'crash-guard', reply: `Captured error and recorded lesson (${crash.lessonHint}).`, error: err?.message || 'Bot turn failed' }
    }
  }
}
