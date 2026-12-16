/** Merges rapid back-to-back user messages into ONE model call (saves tokens/quota). */
export function createTurnBatcher(flush: (joined: string, count: number) => void, windowMs = 1200) {
  let buffer: string[] = []
  let timer: ReturnType<typeof setTimeout> | null = null

  function run() {
    timer = null
    const items = buffer
    buffer = []
    if (items.length) flush(items.join('\n'), items.length)
  }

  return {
    push(text: string) {
      buffer.push(text)
      if (timer) clearTimeout(timer)
      timer = setTimeout(run, windowMs)
    },
    flushNow() { if (timer) { clearTimeout(timer); run() } },
    cancel() { if (timer) clearTimeout(timer); timer = null; buffer = [] },
    get pending() { return buffer.length },
  }
}
