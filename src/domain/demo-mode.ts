import { ref } from 'vue'

const isDemoMode = ref(false)
let checked = false

export function useDemoMode() {
  if (!checked && typeof window !== 'undefined') {
    checked = true
    fetch('/api/health')
      .then((res) => { if (!res.ok) isDemoMode.value = true })
      .catch(() => { isDemoMode.value = true })
  }
  return { isDemoMode }
}
