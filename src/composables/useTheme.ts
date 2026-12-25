import { computed, ref, watchEffect } from 'vue'

export type SiteTheme = 'dark' | 'light'

const STORAGE_KEY = 'dsh-plugins.theme'

function readInitialTheme(): SiteTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* privacy mode or SSR fallback */
  }
  return 'dark'
}

const theme = ref<SiteTheme>(readInitialTheme())
let watcherBound = false

function applyTheme(next: SiteTheme) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = next
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', next === 'light' ? '#f4f6fa' : '#06090f')
  }
}

export function useTheme() {
  if (!watcherBound) {
    watcherBound = true
    watchEffect(() => {
      applyTheme(theme.value)
    })
  }

  const isDark = computed(() => theme.value === 'dark')

  const setTheme = (next: SiteTheme) => {
    theme.value = next
    applyTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore storage failures */
    }
  }

  const toggleTheme = () => {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  }
}
