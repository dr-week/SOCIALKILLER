import { createAutomation, listAutomationWorkspace } from '../../automation/automation-service.mjs'
import { getVerifiedScreenMap, listVerifiedScreens } from '../../automation/bot-selector-registry.mjs'
import { runPreFlightCheck } from '../../marketing/pre-flight-guard.mjs'
import { sanitizeSandboxSegment } from '../telemetry/bot-file-logger.mjs'

export function listBrandAutomationsTool(brandId) {
  const safeBrand = sanitizeSandboxSegment(brandId)
  const { rules, runs } = listAutomationWorkspace(safeBrand)
  return {
    tool: 'list_brand_automations',
    brandId: safeBrand,
    ruleCount: rules.length,
    runCount: runs.length,
    rules: rules.slice(0, 8).map((r) => ({ id: r.id, name: r.name, triggerType: r.triggerType, enabled: r.enabled })),
  }
}

export function createDraftAutomationTool({ brandId, name, topic, platformIds = ['instagram'], intervalMinutes = 1440 }) {
  const safeBrand = sanitizeSandboxSegment(brandId)
  const validPlatforms = (Array.isArray(platformIds) ? platformIds : ['instagram']).filter((p) =>
    ['instagram', 'x', 'linkedin', 'reddit', 'github', 'discord'].includes(p),
  )
  const rule = createAutomation({
    brandId: safeBrand,
    name: String(name || `Bot Draft · ${topic || 'Social Post'}`).slice(0, 75),
    triggerType: 'schedule',
    triggerConfig: { intervalMinutes: Math.min(10080, Math.max(15, Number(intervalMinutes) || 1440)) },
    conditions: [],
    actions: [
      {
        type: 'create_social_draft',
        topic: String(topic || 'Weekly brand highlight').slice(0, 150),
        notes: 'Created in safe draft-only mode by Bots Platform (HITL required before live publish).',
        platformIds: validPlatforms.length ? validPlatforms.slice(0, 5) : ['instagram'],
      },
    ],
    elseActions: [],
  })
  return { tool: 'create_brand_automation', brandId: safeBrand, rule }
}

export function runPostPreflightTool({ caption = '', platform = 'instagram', targetDate = '', timeStr = '' }) {
  const res = runPreFlightCheck({ caption, platform, targetDate, timeStr })
  return { tool: 'run_post_preflight', platform, ...res }
}

export function inspectPlatformScreenTool(screenKey = 'linkedin') {
  const available = listVerifiedScreens()
  const key = available.includes(screenKey) ? screenKey : 'linkedin'
  const map = getVerifiedScreenMap(key)
  const rawElements = Array.isArray(map?.elements)
    ? map.elements
    : Object.entries(map?.selectors || map || {}).slice(0, 8).map(([id, val]) => ({
        id,
        label: typeof val === 'string' ? val : val?.label || id,
      }))
  return {
    tool: 'inspect_platform_screen',
    screenKey: key,
    availableScreens: available,
    elements: rawElements.slice(0, 8),
  }
}
