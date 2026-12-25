<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Button,
  EmptyState,
  Kbd,
  Modal,
  ScrollShadow,
  SearchField,
  Tag,
  useToast,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconApps,
  IconCheck,
  IconClose,
  IconCodeSquare,
  IconCompass,
  IconCopy,
  IconDesktop,
  IconGithub,
  IconHome,
  IconLanguage,
  IconLaunch,
  IconMoonFill,
  IconNotification,
  IconSunFill,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import {
  buildInstallCmd,
  pickCatalogDesc,
  pickCatalogTitle,
  type CatalogPlugin,
} from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { useTheme } from '../composables/useTheme'
import { useUiOverlays } from '../composables/useUiOverlays'
import { useI18n } from '../i18n'

type PaletteItem =
  | {
      kind: 'page'
      key: string
      label: string
      hint: string
      route: string
      icon: 'home' | 'market' | 'launcher' | 'news'
    }
  | {
      kind: 'action'
      key: string
      label: string
      hint: string
      icon: 'theme' | 'lang' | 'copy' | 'github' | 'npm'
      run: () => void
    }
  | {
      kind: 'plugin'
      key: string
      label: string
      hint: string
      plugin: CatalogPlugin
    }

const ORG_URL = 'https://github.com/dsh-plugins'
const NPM_ORG_URL = 'https://www.npmjs.com/org/dsh-plugin'

const { d, lang, toggle: toggleLang } = useI18n()
const { isDark, toggleTheme } = useTheme()
const { plugins } = useCatalog()
const { paletteOpen, closePalette, openPluginDrawer } = useUiOverlays()
const router = useRouter()
const toast = useToast()

const query = ref('')
const activeIndex = ref(0)
const copiedId = ref('')
const failedIcons = ref<Set<string>>(new Set())
const searchBoxRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
let copiedTimer: number | undefined
let focusTimer: number | undefined

const homeLabel = computed(() => (lang.value === 'zh' ? '首页' : 'Home'))
const pluginCountLabel = computed(() => {
  const count = pluginItems.value.length
  if (lang.value === 'zh') return `${count} 个插件`
  return `${count} ${count === 1 ? 'plugin' : 'plugins'}`
})

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fallback below */
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.left = '-9999px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } finally {
    document.body.removeChild(area)
  }
  return ok
}

function collectSearchText(plugin: CatalogPlugin): string {
  const titleObj = typeof plugin.title === 'string'
    ? plugin.title
    : Object.values(plugin.title).join(' ')
  const descObj = typeof plugin.description === 'string'
    ? plugin.description
    : Object.values(plugin.description).join(' ')
  return [
    plugin.id,
    plugin.shortName,
    plugin.scope,
    plugin.dshEngine,
    titleObj,
    descObj,
  ].join(' ').toLowerCase()
}

const pageItems = computed<PaletteItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  const base: PaletteItem[] = [
    { kind: 'page', key: 'p-home', label: homeLabel.value, hint: '/', route: '/', icon: 'home' },
    {
      kind: 'page',
      key: 'p-market',
      label: d.value.nav.market,
      hint: '/plugins',
      route: '/plugins',
      icon: 'market',
    },
    {
      kind: 'page',
      key: 'p-launcher',
      label: d.value.nav.launcher,
      hint: '/launcher',
      route: '/launcher',
      icon: 'launcher',
    },
    {
      kind: 'page',
      key: 'p-news',
      label: d.value.nav.news,
      hint: '/news',
      route: '/news',
      icon: 'news',
    },
  ]
  if (!q) return base
  return base.filter((item) => (
    item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
  ))
})

const actionItems = computed<PaletteItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  const base: PaletteItem[] = [
    {
      kind: 'action',
      key: 'a-theme',
      label: d.value.palette.actions.toggleTheme,
      hint: isDark.value ? d.value.theme.light : d.value.theme.dark,
      icon: 'theme',
      run: () => {
        toggleTheme()
      },
    },
    {
      kind: 'action',
      key: 'a-lang',
      label: d.value.palette.actions.toggleLang,
      hint: d.value.nav.lang,
      icon: 'lang',
      run: () => {
        toggleLang()
      },
    },
    {
      kind: 'action',
      key: 'a-copy-org',
      label: d.value.palette.actions.copyOrgUrl,
      hint: ORG_URL,
      icon: 'copy',
      run: () => {
        void writeClipboard(ORG_URL).then((ok) => {
          if (ok) {
            toast.success({ content: d.value.palette.copied, duration: 2000 })
          }
        })
      },
    },
    {
      kind: 'action',
      key: 'a-github',
      label: d.value.palette.actions.openGithub,
      hint: 'github.com/dsh-plugins',
      icon: 'github',
      run: () => {
        window.open(ORG_URL, '_blank', 'noopener')
      },
    },
    {
      kind: 'action',
      key: 'a-npm',
      label: d.value.palette.actions.openNpm,
      hint: 'npmjs.com/org/dsh-plugin',
      icon: 'npm',
      run: () => {
        window.open(NPM_ORG_URL, '_blank', 'noopener')
      },
    },
  ]
  if (!q) return base
  return base.filter((item) => (
    item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
  ))
})

const pluginItems = computed<PaletteItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  const matched = q
    ? plugins.value.filter((plugin) => collectSearchText(plugin).includes(q))
    : plugins.value
  return matched.map((plugin) => ({
    kind: 'plugin',
    key: `pl-${plugin.id}`,
    label: pickCatalogTitle(plugin, lang.value),
    hint: plugin.id,
    plugin,
  }))
})

const flatItems = computed<PaletteItem[]>(() => [
  ...pageItems.value,
  ...actionItems.value,
  ...pluginItems.value,
])

const indexMap = computed(() => {
  const map = new Map<string, number>()
  flatItems.value.forEach((item, idx) => {
    map.set(item.key, idx)
  })
  return map
})

function monogramFor(name: string): string {
  const clean = name.replace(/^dsh-/, '').replace(/[^a-zA-Z0-9]+/g, ' ').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  }
  return (clean.slice(0, 2) || 'DP').toUpperCase()
}

function markIconFailed(id: string) {
  const next = new Set(failedIcons.value)
  next.add(id)
  failedIcons.value = next
}

function executeItem(item: PaletteItem) {
  closePalette()
  if (item.kind === 'page') {
    void router.push(item.route)
    return
  }
  if (item.kind === 'action') {
    item.run()
    return
  }
  openPluginDrawer(item.plugin)
}

async function copyInstall(plugin: CatalogPlugin) {
  const cmd = buildInstallCmd(plugin.id)
  const ok = await writeClipboard(cmd)
  if (!ok) return
  copiedId.value = plugin.id
  toast.success({
    content: `${d.value.palette.copied}: ${cmd}`,
    duration: 2200,
  })
  window.clearTimeout(copiedTimer)
  copiedTimer = window.setTimeout(() => {
    copiedId.value = ''
  }, 2000)
}

function scrollActiveIntoView() {
  void nextTick(() => {
    const active = listRef.value?.querySelector<HTMLElement>(
      `[data-palette-idx="${activeIndex.value}"]`,
    )
    active?.scrollIntoView({ block: 'nearest' })
  })
}

function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return
  if (e.key === 'ArrowDown') {
    if (!flatItems.value.length) return
    e.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % flatItems.value.length
    scrollActiveIntoView()
    return
  }
  if (e.key === 'ArrowUp') {
    if (!flatItems.value.length) return
    e.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + flatItems.value.length) % flatItems.value.length
    scrollActiveIntoView()
    return
  }
  if (e.key === 'Enter') {
    const item = flatItems.value[activeIndex.value]
    if (!item) return
    e.preventDefault()
    executeItem(item)
    return
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    closePalette()
  }
}

watch(query, () => {
  activeIndex.value = 0
})

watch(paletteOpen, (open) => {
  if (!open) return
  query.value = ''
  activeIndex.value = 0
  void nextTick(() => {
    window.clearTimeout(focusTimer)
    focusTimer = window.setTimeout(() => {
      const input = searchBoxRef.value?.querySelector<HTMLInputElement>('input')
      input?.focus()
    }, 40)
  })
})

onBeforeUnmount(() => {
  window.clearTimeout(copiedTimer)
  window.clearTimeout(focusTimer)
})
</script>

<template>
  <Modal
    v-model:visible="paletteOpen"
    class="palette-modal"
    :title="d.palette.title"
    :label="d.palette.title"
    :hide-title="true"
    :footer="false"
    :align-center="false"
    :top="72"
    :width="'min(640px, calc(100vw - 24px))'"
    :mask-closable="true"
    :esc-to-close="true"
    :body-style="{ padding: '0' }"
  >
    <div class="palette" @keydown="onKeydown">
      <div ref="searchBoxRef" class="palette__header">
        <SearchField
          v-model="query"
          class="palette__search"
          :placeholder="d.palette.placeholder"
          :label="d.palette.title"
        />
        <Button
          variant="ghost"
          size="sm"
          :icon-only="true"
          :aria-label="d.palette.close"
          @click="closePalette"
        >
          <IconClose />
        </Button>
      </div>

      <ScrollShadow class="palette__scroll" :max-height="'min(480px, calc(100vh - 220px))'">
        <div ref="listRef" class="palette__list" role="listbox">
          <template v-if="flatItems.length > 0">
            <section v-if="pageItems.length > 0" class="palette__group">
              <div class="palette__group-title">{{ d.palette.groups.pages }}</div>
              <button
                v-for="item in pageItems"
                :key="item.key"
                type="button"
                role="option"
                class="palette__row"
                :class="{ 'palette__row--active': activeIndex === indexMap.get(item.key) }"
                :aria-selected="activeIndex === indexMap.get(item.key)"
                :data-palette-idx="indexMap.get(item.key)"
                @mouseenter="activeIndex = indexMap.get(item.key) ?? 0"
                @click="executeItem(item)"
              >
                <span class="palette__icon-box">
                  <IconHome v-if="item.kind === 'page' && item.icon === 'home'" />
                  <IconApps v-else-if="item.kind === 'page' && item.icon === 'market'" />
                  <IconDesktop v-else-if="item.kind === 'page' && item.icon === 'launcher'" />
                  <IconNotification v-else />
                </span>
                <span class="palette__row-main">
                  <span class="palette__row-title">{{ item.label }}</span>
                </span>
                <span class="palette__row-meta">{{ item.hint }}</span>
              </button>
            </section>

            <section v-if="actionItems.length > 0" class="palette__group">
              <div class="palette__group-title">{{ d.palette.groups.actions }}</div>
              <button
                v-for="item in actionItems"
                :key="item.key"
                type="button"
                role="option"
                class="palette__row"
                :class="{ 'palette__row--active': activeIndex === indexMap.get(item.key) }"
                :aria-selected="activeIndex === indexMap.get(item.key)"
                :data-palette-idx="indexMap.get(item.key)"
                @mouseenter="activeIndex = indexMap.get(item.key) ?? 0"
                @click="executeItem(item)"
              >
                <span class="palette__icon-box">
                  <template v-if="item.kind === 'action' && item.icon === 'theme'">
                    <IconSunFill v-if="isDark" />
                    <IconMoonFill v-else />
                  </template>
                  <IconLanguage v-else-if="item.kind === 'action' && item.icon === 'lang'" />
                  <IconCopy v-else-if="item.kind === 'action' && item.icon === 'copy'" />
                  <IconGithub v-else-if="item.kind === 'action' && item.icon === 'github'" />
                  <IconCodeSquare v-else />
                </span>
                <span class="palette__row-main">
                  <span class="palette__row-title">{{ item.label }}</span>
                </span>
                <span class="palette__row-meta palette__row-meta--truncate">{{ item.hint }}</span>
                <IconLaunch
                  v-if="item.kind === 'action' && (item.icon === 'github' || item.icon === 'npm')"
                  class="palette__ext-icon"
                />
              </button>
            </section>

            <section v-if="pluginItems.length > 0" class="palette__group">
              <div class="palette__group-title">
                <span>{{ d.palette.groups.plugins }}</span>
                <span class="palette__group-count">{{ pluginItems.length }}</span>
              </div>
              <div
                v-for="item in pluginItems"
                :key="item.key"
                role="option"
                class="palette__row palette__row--plugin"
                :class="{ 'palette__row--active': activeIndex === indexMap.get(item.key) }"
                :aria-selected="activeIndex === indexMap.get(item.key)"
                :data-palette-idx="indexMap.get(item.key)"
                @mouseenter="activeIndex = indexMap.get(item.key) ?? 0"
                @click="executeItem(item)"
              >
                <template v-if="item.kind === 'plugin'">
                  <span class="palette__plugin-icon">
                    <img
                      v-if="item.plugin.icon && !failedIcons.has(item.plugin.id)"
                      :src="item.plugin.icon"
                      :alt="item.label"
                      @error="markIconFailed(item.plugin.id)"
                    />
                    <span v-else class="palette__monogram">
                      {{ monogramFor(item.plugin.shortName) }}
                    </span>
                  </span>
                  <span class="palette__row-main">
                    <span class="palette__row-title-line">
                      <span class="palette__row-title">{{ item.label }}</span>
                      <Tag size="small" class="palette__tag">
                        {{ item.plugin.scope }}
                      </Tag>
                      <Tag
                        v-if="item.plugin.latestVersion"
                        size="small"
                        :color="item.plugin.latestVersion.includes('-') ? 'orange' : 'green'"
                        class="palette__tag"
                      >
                        v{{ item.plugin.latestVersion }}
                      </Tag>
                    </span>
                    <span class="palette__row-desc">
                      {{ pickCatalogDesc(item.plugin, lang) || item.plugin.id }}
                    </span>
                  </span>
                  <Button
                    class="palette__copy-btn"
                    variant="ghost"
                    size="sm"
                    :icon-only="true"
                    :aria-label="d.market.copyInstall"
                    @click.stop="copyInstall(item.plugin)"
                  >
                    <IconCheck
                      v-if="copiedId === item.plugin.id"
                      class="palette__copy-ok"
                    />
                    <IconCopy v-else />
                  </Button>
                </template>
              </div>
            </section>
          </template>

          <div v-else class="palette__empty">
            <EmptyState :description="d.palette.empty">
              <template #image>
                <IconCompass class="palette__empty-icon" />
              </template>
            </EmptyState>
          </div>
        </div>
      </ScrollShadow>

      <div class="palette__footer">
        <div class="palette__hints">
          <span class="palette__hint">
            <Kbd :keys="['↑', '↓']" />
            <span>{{ d.palette.hintNavigate }}</span>
          </span>
          <span class="palette__hint">
            <Kbd :keys="['↵']" />
            <span>{{ d.palette.hintOpen }}</span>
          </span>
          <span class="palette__hint">
            <Kbd :keys="['Esc']" />
            <span>{{ d.palette.hintClose }}</span>
          </span>
        </div>
        <span class="palette__count">
          {{ pluginCountLabel }}
        </span>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.palette {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--overlay);
  color: var(--site-ink);
}

.palette__header {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--sp-2);
  padding: 12px 14px;
  border-bottom: 1px solid var(--site-border);
}

.palette__scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.palette__search {
  flex: 1;
  min-width: 0;
}

.palette__search :deep(.dsh-field__label),
.palette__search :deep(label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.palette__list {
  padding: 8px 8px 32px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.palette__group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.palette__group-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--site-ink-3);
}

.palette__group-count {
  font-variant-numeric: tabular-nums;
}

.palette__row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border-radius: var(--r-sm);
  border: 1px solid transparent;
  text-align: left;
  cursor: pointer;
  color: var(--site-ink);
  transition:
    background-color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out);
}

.palette__row--active {
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 28%, transparent);
}

.palette__icon-box {
  width: 30px;
  height: 30px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--r-xs);
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  color: var(--site-cyan);
  font-size: 15px;
}

.palette__plugin-icon {
  width: 32px;
  height: 32px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--r-xs);
  overflow: hidden;
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
}

.palette__plugin-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.palette__monogram {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--accent-soft-foreground);
}

.palette__row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.palette__row-title-line {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.palette__row-title {
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-ink);
}

.palette__row-desc {
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.palette__row-meta {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--site-ink-3);
  white-space: nowrap;
}

.palette__row-meta--truncate {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.palette__tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
}

.palette__ext-icon {
  font-size: 12px;
  color: var(--site-ink-3);
  flex: none;
}

.palette__copy-btn {
  flex: none;
}

.palette__copy-ok {
  color: var(--site-emerald);
}

.palette__empty {
  padding: var(--sp-7) var(--sp-4);
}

.palette__empty-icon {
  font-size: 32px;
  color: var(--site-ink-3);
}

.palette__footer {
  display: flex;
  flex: none;
  position: relative;
  z-index: 2;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 10px 14px;
  border-top: 1px solid var(--site-border);
  background: var(--surface-secondary);
  font-size: 11px;
  color: var(--site-ink-3);
}

.palette__hints {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.palette__hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.palette__count {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

@media (max-width: 560px) {
  .palette__row-meta--truncate {
    display: none;
  }
}
</style>
