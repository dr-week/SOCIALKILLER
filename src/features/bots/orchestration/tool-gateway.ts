import { getAgentCard } from './agent-cards'
import { getBotTool, type ToolParamSchema } from './mcp-tools'

export const MAX_TOOL_STEPS = 4

export interface ToolGatewayResult {
  status: 'executed' | 'waiting_approval' | 'blocked' | 'rejected'
  toolName: string
  output?: Record<string, unknown>
  reason?: string
}

function validateArgs(schema: Record<string, ToolParamSchema>, args: Record<string, unknown>): string | null {
  for (const [key, rule] of Object.entries(schema)) {
    const val = args[key]
    if (rule.required && (val === undefined || val === null || val === '')) return `Missing required param "${key}"`
    if (val === undefined) continue
    if (typeof val !== rule.type) return `Param "${key}" must be ${rule.type}`
    if (rule.type === 'number') {
      const n = val as number
      if (rule.min !== undefined && n < rule.min) return `Param "${key}" below min ${rule.min}`
      if (rule.max !== undefined && n > rule.max) return `Param "${key}" above max ${rule.max}`
    }
  }
  return null
}

export async function executeToolCall(opts: {
  botId: string
  toolName: string
  args: Record<string, unknown>
  stepCount: number
  requestApproval?: (toolName: string, args: Record<string, unknown>) => Promise<boolean>
}): Promise<ToolGatewayResult> {
  if (opts.stepCount >= MAX_TOOL_STEPS) {
    return { status: 'blocked', toolName: opts.toolName, reason: `Exceeded MAX_TOOL_STEPS (${MAX_TOOL_STEPS})` }
  }
  const card = getAgentCard(opts.botId)
  if (!card.allowedTools.includes(opts.toolName)) {
    return { status: 'blocked', toolName: opts.toolName, reason: `Tool "${opts.toolName}" not in ${card.name} allow-list` }
  }
  const tool = getBotTool(opts.toolName)
  if (!tool) return { status: 'blocked', toolName: opts.toolName, reason: `Unknown tool "${opts.toolName}"` }

  const err = validateArgs(tool.schema, opts.args)
  if (err) return { status: 'blocked', toolName: opts.toolName, reason: err }

  if (tool.requiresApproval) {
    if (!opts.requestApproval) return { status: 'waiting_approval', toolName: opts.toolName }
    const ok = await opts.requestApproval(opts.toolName, opts.args)
    if (!ok) return { status: 'rejected', toolName: opts.toolName, reason: 'Rejected by operator' }
  }

  const output = await tool.run(opts.args)
  return { status: 'executed', toolName: opts.toolName, output }
}
