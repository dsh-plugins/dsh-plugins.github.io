import { computed, ref, watchEffect } from 'vue'
import { zh, type Dict } from './zh'
import { en } from './en'

export type Lang = 'zh' | 'en'
export type { Dict }

export const messages: Record<Lang, Dict> = { zh, en }

const STORAGE_KEY = 'dsh-plugins.lang'

function detect(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    /* privacy mode / SSR fallback */
  }
  if (typeof navigator !== 'undefined') {
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  }
  return 'zh'
}

const langRef = ref<Lang>(detect())
let watcherBound = false

function lookup(dict: Dict, path: string): string {
  const result = path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, dict)
  return typeof result === 'string' ? result : path
}

export const lang = computed<Lang>(() => langRef.value)
export const d = computed<Dict>(() => messages[langRef.value])

export function t(path: string): string {
  return lookup(d.value, path)
}

export function setLang(next: Lang): void {
  langRef.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    /* ignore */
  }
}

export function toggle(): void {
  setLang(langRef.value === 'zh' ? 'en' : 'zh')
}

const PAGE_TITLES: Record<Lang, string> = {
  zh: 'dsh-plugins — DeepSeek Harness 开源插件生态',
  en: 'dsh-plugins — Open-Source Plugins for DeepSeek Harness',
}

export function useI18n() {
  if (!watcherBound) {
    watcherBound = true
    watchEffect(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = langRef.value === 'zh' ? 'zh-CN' : 'en'
        document.title = PAGE_TITLES[langRef.value]
      }
    })
  }

  return { lang, d, t, toggle, setLang }
}
