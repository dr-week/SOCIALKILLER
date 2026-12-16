import { ref } from 'vue'

export type ChatPhase = 'idle' | 'thinking' | 'streaming' | 'tool_running' | 'waiting_approval' | 'error'

export const MAX_TOOL_STEPS = 4

export function useChatStateMachine() {
  const phase = ref<ChatPhase>('idle')
  const stepCount = ref(0)
  const activeProvider = ref<string>('')
  const errorMessage = ref<string>('')
  let abortController: AbortController | null = null

  function beginTurn(): AbortSignal {
    abortController?.abort()
    abortController = new AbortController()
    phase.value = 'thinking'
    stepCount.value = 0
    errorMessage.value = ''
    return abortController.signal
  }

  function advanceToolStep(): boolean {
    if (stepCount.value >= MAX_TOOL_STEPS) {
      phase.value = 'error'
      errorMessage.value = `Stopped at ${MAX_TOOL_STEPS}-step tool ceiling to protect free-tier quota.`
      return false
    }
    stepCount.value += 1
    phase.value = 'tool_running'
    return true
  }

  function setPhase(next: ChatPhase, provider?: string) {
    phase.value = next
    if (provider !== undefined) activeProvider.value = provider
  }

  function fail(message: string) {
    phase.value = 'error'
    errorMessage.value = message
  }

  function stop() {
    abortController?.abort()
    abortController = null
    phase.value = 'idle'
  }

  return {
    phase,
    stepCount,
    activeProvider,
    errorMessage,
    beginTurn,
    advanceToolStep,
    setPhase,
    fail,
    stop,
  }
}
