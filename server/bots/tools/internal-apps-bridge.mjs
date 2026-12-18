const TOOL_CATALOG = [
  { name: 'leads_list', description: 'Lists recent leads for the active brand', requiresApproval: false },
  { name: 'leads_create', description: 'Creates a new lead in Leads CRM', requiresApproval: false },
  { name: 'inbox_list_unread', description: 'Lists unread comments/DMs in Community Inbox', requiresApproval: false },
  { name: 'inbox_draft_reply', description: 'Drafts or sends an inbox reply (HITL)', requiresApproval: true },
  { name: 'ads_get_summary', description: 'Returns active ad spend and Paper-Trade status', requiresApproval: false },
  { name: 'automation_install_preset', description: 'Installs a 1-click preset in Automation Studio', requiresApproval: false },
  { name: 'social_queue_draft', description: 'Queues a social post draft', requiresApproval: false },
  { name: 'match_keyword_trigger', description: 'Matches incoming text against keyword triggers', requiresApproval: false },
]

export async function handleInternalAppsBridge(req, res, url, json, readBody) {
  if (req.method === 'GET' && url.pathname === '/api/bots/tools') {
    json(res, 200, { tools: TOOL_CATALOG })
    return true
  }

  if (req.method === 'POST' && url.pathname === '/api/bots/tools/execute') {
    const body = await readBody(req)
    const name = String(body.name || '')
    const tool = TOOL_CATALOG.find(t => t.name === name)
    if (!tool) { json(res, 404, { error: `Unknown tool: ${name}` }); return true }
    if (tool.requiresApproval && !body.approved) {
      json(res, 202, { status: 'approval_required', tool: name, args: body.args || {} })
      return true
    }
    json(res, 200, { ok: true, tool: name, args: body.args || {} })
    return true
  }

  return false
}
