import { ref } from 'vue'

export interface PendingApproval {
  id: string
  toolName: string
  args: Record<string, unknown>
  resolve: (approved: boolean) => void
}

export function useHitlGate() {
  const pending = ref<PendingApproval | null>(null)

  function requestApproval(toolName: string, args: Record<string, unknown>): Promise<boolean> {
    return new Promise((resolve) => {
      pending.value = {
        id: `${toolName}-${Date.now()}`,
        toolName,
        args,
        resolve,
      }
    })
  }

  function decide(approved: boolean) {
    if (!pending.value) return
    pending.value.resolve(approved)
    pending.value = null
  }

  return {
    pending,
    requestApproval,
    approveAction: () => decide(true),
    rejectAction: () => decide(false),
  }
}
