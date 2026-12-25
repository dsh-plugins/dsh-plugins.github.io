<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Card, Kbd, Progress, TabPane, Tabs, Tag } from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconArrowRight,
  IconCodeSquare,
  IconDesktop,
  IconNotification,
  IconRefresh,
  IconRobot,
  IconSearch,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import {
  buildInstallCmd,
  formatRelativeDate,
  pickCatalogTitle,
  type CatalogPlugin,
} from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useUiOverlays } from '../composables/useUiOverlays'
import { useI18n } from '../i18n'
import CopyButton from './ui/CopyButton.vue'
import DivingBuddy from './ui/DivingBuddy.vue'

interface ConsolePreset {
  key: 'loader' | 'auxiliary' | 'nexus' | 'monaco'
  label: string
  pkgId: string
  hookNoteZh: string
  hookNoteEn: string
}

const presets: ConsolePreset[] = [
  {
    key: 'loader',
    label: 'dsh-loader',
    pkgId: '@dsh-plugin/dsh-loader',
    hookNoteZh: 'adapter-0.2.3 已挂载，隔离内部 API 变更',
    hookNoteEn: 'adapter-0.2.3 mounted · internal seams isolated',
  },
  {
    key: 'auxiliary',
    label: 'dsh-auxiliary',
    pkgId: '@dsh-plugin/dsh-auxiliary',
    hookNoteZh: '辅助路由就绪：vision / compact / images',
    hookNoteEn: 'auxiliary routes ready: vision / compact / images',
  },
  {
    key: 'nexus',
    label: 'dsh-nexus',
    pkgId: '@dsh-plugin/dsh-nexus',
    hookNoteZh: 'BridgeToolServer 就绪，检测本机 CLI 提供方',
    hookNoteEn: 'BridgeToolServer ready · probing local CLIs',
  },
  {
    key: 'monaco',
    label: 'dsh-monaco',
    pkgId: '@dsh-plugin/dsh-monaco',
    hookNoteZh: '右侧编辑面板接管完成，启用 409 版本守卫',
    hookNoteEn: 'sidebar editor mounted · 409 version guard active',
  },
]

const moodLinesZh: Record<string, string> = {
  focus: '正在比对 ctx.dshLoader 适配器签名与宿主版本…',
  curious: '检测到新的预发布构建，点击继续切换表情状态。',
  happy: '校验通过！零宿主核心修改，随时可以启动。',
  hyper: '高速并发解析 44 个插件索引与版本依赖图中…',
  zen: '会话平稳运行，低功耗监听 Web GUI 事件流…',
  alert: '发现潜在冲突声明，建议在详情抽屉复核。',
}

const moodLinesEn: Record<string, string> = {
  focus: 'Matching ctx.dshLoader adapter signatures to host...',
  curious: 'New prerelease spotted — click again to cycle mood.',
  happy: 'Checks passed with zero host edits. Ready to launch.',
  hyper: 'Scanning all 44 catalog entries and version graphs at full speed...',
  zen: 'Session steady · listening quietly to Web GUI events...',
  alert: 'Potential conflict detected — review in detail drawer.',
}

const { lang, t } = useI18n()
const router = useRouter()
const { plugins } = useCatalog()
const { openPalette, openPluginDrawer } = useUiOverlays()

const shortcutKeys = ref<string[]>(['Ctrl', 'K'])
const activeTab = ref<'cli' | 'buddy' | 'feed'>('cli')
const selectedPresetKey = ref<ConsolePreset['key']>('loader')
const profile = ref<'default' | 'web'>('default')
const installProgress = ref(0)
const failedIcons = ref<Set<string>>(new Set())

const currentMood = ref('focus')
const typedText = ref('')
let progressTimer: number | undefined
let typeTimer: number | undefined

const activePreset = computed<ConsolePreset>(() => {
  return presets.find((p) => p.key === selectedPresetKey.value) ?? presets[0]!
})

const cliCommand = computed(() => buildInstallCmd(activePreset.value.pkgId, profile.value))

const latestFeed = computed<CatalogPlugin[]>(() => {
  return [...plugins.value]
    .sort((a, b) => b.latestTimestamp - a.latestTimestamp)
    .slice(0, 3)
})

const isDone = computed(() => installProgress.value >= 1)

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function runInstallSim(): void {
  window.clearInterval(progressTimer)
  if (isReducedMotion()) {
    installProgress.value = 1
    return
  }
  installProgress.value = 0.18
  progressTimer = window.setInterval(() => {
    const next = Math.min(1, Number((installProgress.value + 0.22).toFixed(2)))
    installProgress.value = next
    if (next >= 1) {
      window.clearInterval(progressTimer)
    }
  }, 240)
}

function resolveMoodMessage(mood: string): string {
  const dict = lang.value === 'zh' ? moodLinesZh : moodLinesEn
  const fallback =
    lang.value === 'zh'
      ? `状态切换至 ${mood}，打字机提示已同步刷新。`
      : `Mood switched to ${mood} · synchronized status updated.`
  return dict[mood] ?? fallback
}

function startTypewriter(fullText: string): void {
  window.clearInterval(typeTimer)
  if (isReducedMotion()) {
    typedText.value = fullText
    return
  }
  typedText.value = ''
  let idx = 0
  typeTimer = window.setInterval(() => {
    idx += 1
    typedText.value = fullText.slice(0, idx)
    if (idx >= fullText.length) {
      window.clearInterval(typeTimer)
    }
  }, 28)
}

function onMoodChange(payload: unknown): void {
  let moodKey = 'focus'
  if (typeof payload === 'string' && payload) {
    moodKey = payload.toLowerCase()
  } else if (payload && typeof payload === 'object') {
    const record = payload as { mood?: unknown; key?: unknown; id?: unknown }
    const raw = record.mood ?? record.key ?? record.id
    if (typeof raw === 'string' && raw) moodKey = raw.toLowerCase()
  }
  currentMood.value = moodKey
  startTypewriter(resolveMoodMessage(moodKey))
}

function onTabChange(key: string | number): void {
  if (key === 'buddy' || key === 'feed') {
    activeTab.value = key
  } else {
    activeTab.value = 'cli'
  }
}

function selectPreset(key: ConsolePreset['key']): void {
  selectedPresetKey.value = key
  runInstallSim()
}

function setProfile(next: 'default' | 'web'): void {
  profile.value = next
  runInstallSim()
}

function onIconError(id: string): void {
  if (failedIcons.value.has(id)) return
  const next = new Set(failedIcons.value)
  next.add(id)
  failedIcons.value = next
}

function monogram(plugin: CatalogPlugin): string {
  const clean = plugin.shortName.replace(/^dsh-/, '')
  return (clean.slice(0, 2) || 'DS').toUpperCase()
}

watch(lang, () => {
  startTypewriter(resolveMoodMessage(currentMood.value))
})

onMounted(() => {
  if (typeof navigator !== 'undefined') {
    const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
    shortcutKeys.value = isMac ? ['⌘', 'K'] : ['Ctrl', 'K']
  }
  runInstallSim()
  startTypewriter(resolveMoodMessage(currentMood.value))
})

onBeforeUnmount(() => {
  window.clearInterval(progressTimer)
  window.clearInterval(typeTimer)
})
</script>

<template>
  <section id="top" class="hero">
    <div class="container-wide hero-grid">
      <div class="hero-copy">
        <p class="eyebrow hero-eyebrow">{{ t('hero.eyebrow') }}</p>

        <h1 class="hero-title">
          {{ t('hero.titleA') }}
          <span class="hero-accent">DeepSeek Harness</span>
          {{ t('hero.titleB') }}
        </h1>

        <p class="hero-sub">{{ t('hero.sub') }}</p>

        <div class="hero-actions">
          <Button variant="primary" size="lg" @click="router.push('/plugins')">
            <template #icon>
              <IconArrowRight :size="16" />
            </template>
            {{ t('hero.ctaMarket') }}
          </Button>
          <Button variant="secondary" size="lg" @click="router.push('/launcher')">
            <template #icon>
              <IconDesktop :size="16" />
            </template>
            {{ t('hero.ctaLauncher') }}
          </Button>
        </div>

        <button type="button" class="palette-hint" @click="openPalette()">
          <IconSearch :size="14" />
          <span>{{ t('nav.search') }}</span>
          <Kbd :keys="shortcutKeys" />
        </button>
      </div>

      <div class="hero-console-wrap">
        <Card
          variant="glass"
          tight
          class="spotlight-surface console-card"
          @mousemove="(e: MouseEvent) => onSpotlightMove(e, { tilt: true, maxTilt: 4 })"
          @mouseleave="onSpotlightLeave"
        >
          <header class="console-head">
            <div class="console-title-row">
              <span class="console-title">DSH Command Console</span>
              <Tag size="small" color="cyan" class="console-badge">
                {{ t('hero.telemetryLive') }}
              </Tag>
            </div>
          </header>

          <Tabs :active-key="activeTab" size="small" class="console-tabs" @change="onTabChange">
            <TabPane key="cli">
              <template #title>
                <span class="console-tab-label">
                  <IconCodeSquare :size="13" />
                  <span class="tab-text-full">CLI Studio</span>
                  <span class="tab-text-short">CLI</span>
                </span>
              </template>

              <div class="studio-pane">
                <div class="studio-controls">
                  <div class="preset-row" role="group" aria-label="Flagship plugins">
                    <button
                      v-for="item in presets"
                      :key="item.key"
                      type="button"
                      class="preset-btn"
                      :class="{ 'is-active': selectedPresetKey === item.key }"
                      @click="selectPreset(item.key)"
                    >
                      {{ item.label }}
                    </button>
                  </div>

                  <div class="profile-toggle" role="group" aria-label="Profile">
                    <button
                      type="button"
                      class="profile-btn"
                      :class="{ 'is-active': profile === 'default' }"
                      @click="setProfile('default')"
                    >
                      default
                    </button>
                    <button
                      type="button"
                      class="profile-btn"
                      :class="{ 'is-active': profile === 'web' }"
                      @click="setProfile('web')"
                    >
                      web
                    </button>
                  </div>
                </div>

                <div class="terminal-surface">
                  <div class="term-cmd-line">
                    <span class="term-prompt">{{ t('hero.terminal.prompt') }}</span>
                    <code>{{ cliCommand }}</code>
                  </div>

                  <div class="term-progress">
                    <Progress
                      :percent="installProgress"
                      :status="isDone ? 'success' : 'normal'"
                      size="small"
                      :show-text="true"
                    />
                  </div>

                  <div class="term-logs">
                    <p class="term-line">
                      <span class="term-ok">[{{ isDone ? 'ok' : '...' }}]</span>
                      <span>
                        {{ lang === 'zh' ? activePreset.hookNoteZh : activePreset.hookNoteEn }}
                      </span>
                    </p>
                    <p v-if="isDone" class="term-line term-line--muted">
                      <span class="term-cyan">[ready]</span>
                      <span>{{ t('hero.terminal.lineReady') }}</span>
                    </p>
                  </div>

                  <div class="term-foot">
                    <Tag size="small" :color="isDone ? 'green' : 'arcoblue'">
                      {{
                        isDone
                          ? lang === 'zh'
                            ? '模拟就绪'
                            : 'Ready'
                          : lang === 'zh'
                            ? '解析依赖中'
                            : 'Resolving'
                      }}
                    </Tag>
                    <div class="term-actions">
                      <Button variant="ghost" size="sm" @click="runInstallSim">
                        <template #icon>
                          <IconRefresh :size="13" />
                        </template>
                        {{ lang === 'zh' ? '重播' : 'Replay' }}
                      </Button>
                      <CopyButton :text="cliCommand" size="sm" variant="secondary" />
                    </div>
                  </div>
                </div>
              </div>
            </TabPane>

            <TabPane key="buddy">
              <template #title>
                <span class="console-tab-label">
                  <IconRobot :size="13" />
                  <span class="tab-text-full">Thought Buddy Lab</span>
                  <span class="tab-text-short">Buddy Lab</span>
                </span>
              </template>

              <div class="buddy-pane">
                <div class="buddy-stage">
                  <DivingBuddy
                    :size="112"
                    interactive
                    show-mood-label
                    @mood-change="onMoodChange"
                  />
                </div>
                <div class="buddy-readout">
                  <div class="buddy-readout-head">
                    <Tag size="small" color="cyan">{{ currentMood }}</Tag>
                    <span class="buddy-hint">
                      {{ lang === 'zh' ? '点击头像切换表情' : 'Click buddy to cycle mood' }}
                    </span>
                  </div>
                  <p class="buddy-typed">
                    <span>{{ typedText }}</span>
                    <span class="buddy-caret" aria-hidden="true"></span>
                  </p>
                </div>
              </div>
            </TabPane>

            <TabPane key="feed">
              <template #title>
                <span class="console-tab-label">
                  <IconNotification :size="13" />
                  <span class="tab-text-full">Live Feed</span>
                  <span class="tab-text-short">Feed</span>
                </span>
              </template>

              <div class="feed-pane">
                <button
                  v-for="item in latestFeed"
                  :key="item.id"
                  type="button"
                  class="feed-row"
                  @click="openPluginDrawer(item)"
                >
                  <span class="feed-icon-wrap">
                    <img
                      v-if="item.icon && !failedIcons.has(item.id)"
                      :src="item.icon"
                      :alt="pickCatalogTitle(item, lang)"
                      class="feed-icon"
                      loading="lazy"
                      @error="onIconError(item.id)"
                    />
                    <span v-else class="feed-monogram">{{ monogram(item) }}</span>
                  </span>
                  <span class="feed-copy">
                    <span class="feed-name">{{ pickCatalogTitle(item, lang) }}</span>
                    <span class="feed-id">{{ item.id }}</span>
                  </span>
                  <span class="feed-meta">
                    <Tag size="small" color="arcoblue" class="feed-ver">
                      v{{ item.latestVersion || '—' }}
                    </Tag>
                    <span class="feed-time">
                      {{ formatRelativeDate(item.latestTimestamp, lang) }}
                    </span>
                  </span>
                </button>
              </div>
            </TabPane>
          </Tabs>
        </Card>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding-top: calc(var(--nav-h) + var(--sp-7));
  padding-bottom: var(--sp-8);
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
  gap: var(--sp-7);
  align-items: center;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.hero-eyebrow {
  margin-bottom: var(--sp-4);
}

.hero-title {
  font-size: clamp(2.45rem, 4.9vw, 4.25rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
  color: var(--site-ink);
  max-width: 15ch;
}

.hero-accent {
  color: var(--site-cyan);
}

.hero-sub {
  margin-top: var(--sp-5);
  max-width: 54ch;
  font-size: clamp(0.98rem, 1.2vw, 1.08rem);
  line-height: 1.72;
  color: var(--site-ink-2);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  margin-top: var(--sp-6);
}

.palette-hint {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: var(--sp-4);
  padding: 6px 12px;
  border-radius: var(--r-md);
  font-size: var(--fs-xs);
  color: var(--site-ink-2);
  background: color-mix(in srgb, var(--surface-secondary) 72%, transparent);
  border: 1px solid var(--site-border);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.palette-hint:hover {
  color: var(--site-ink);
  border-color: var(--spotlight-border);
}

.hero-console-wrap {
  min-width: 0;
  max-width: 100%;
}

.console-card {
  min-width: 0;
  max-width: 100%;
  border-radius: var(--r-xl);
  border-color: var(--site-border-strong);
  box-shadow: var(--site-shadow-float);
}

.console-card :deep(.arco-card-body) {
  padding: var(--sp-5);
  min-width: 0;
}

.console-head {
  margin-bottom: var(--sp-3);
}

.console-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.console-title {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--site-ink);
}

.console-badge {
  font-family: var(--font-mono);
}

.console-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--fs-xs);
  white-space: nowrap;
}

.tab-text-short {
  display: none;
}

.studio-pane {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding-top: var(--sp-2);
}

.studio-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-btn,
.profile-btn {
  padding: 4px 9px;
  border-radius: var(--r-xs);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--site-ink-2);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  transition:
    color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.preset-btn:hover,
.profile-btn:hover {
  color: var(--site-ink);
}

.preset-btn.is-active {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 42%, transparent);
}

.profile-toggle {
  display: inline-flex;
  gap: 4px;
}

.profile-btn.is-active {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border-color: color-mix(in srgb, var(--site-cyan) 34%, transparent);
}

.terminal-surface {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: color-mix(in srgb, var(--site-bg) 82%, transparent);
  border: 1px solid var(--site-border);
}

.term-cmd-line {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  line-height: 1.55;
  color: var(--site-ink);
}

.term-cmd-line code {
  min-width: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.term-prompt {
  color: var(--site-cyan);
  user-select: none;
  flex: none;
}

.term-logs {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 44px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
}

.term-line {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--site-ink);
}

.term-line--muted {
  color: var(--site-ink-2);
}

.term-ok {
  color: var(--site-emerald);
  flex: none;
}

.term-cyan {
  color: var(--site-cyan);
  flex: none;
}

.term-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding-top: var(--sp-2);
  border-top: 1px solid var(--site-border);
}

.term-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.buddy-pane {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding-top: var(--sp-2);
}

.buddy-stage {
  display: grid;
  place-items: center;
  min-height: 158px;
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: color-mix(in srgb, var(--site-bg-2) 80%, transparent);
  border: 1px solid var(--site-border);
}

.buddy-readout {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
}

.buddy-readout-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.buddy-hint {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--site-ink-3);
}

.buddy-typed {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  min-height: 1.6em;
  color: var(--site-ink);
}

.buddy-caret {
  display: inline-block;
  width: 6px;
  height: 1em;
  margin-inline-start: 3px;
  vertical-align: -2px;
  background: var(--site-cyan);
}

.feed-pane {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: var(--sp-2);
}

.feed-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  padding: 11px 12px;
  border-radius: var(--r-md);
  text-align: start;
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.feed-row:hover {
  border-color: var(--spotlight-border);
  transform: translateX(2px);
}

.feed-icon-wrap {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: var(--r-sm);
  overflow: hidden;
  display: grid;
  place-items: center;
  background: var(--surface);
  border: 1px solid var(--site-border);
}

.feed-icon {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feed-monogram {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--site-cyan);
}

.feed-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.feed-name {
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-id {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--site-ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex: none;
}

.feed-ver {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.feed-time {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--site-ink-3);
}

@media (max-width: 980px) {
  .hero {
    padding-top: calc(var(--nav-h) + var(--sp-6));
  }

  .hero-grid {
    grid-template-columns: 1fr;
    gap: var(--sp-6);
  }

  .hero-title {
    max-width: none;
  }
}

@media (max-width: 560px) {
  .console-card :deep(.arco-card-body) {
    padding: var(--sp-4) var(--sp-3);
  }

  .tab-text-full {
    display: none;
  }

  .tab-text-short {
    display: inline;
  }

  .console-tabs :deep(.arco-tabs-nav-tab-list) {
    display: flex;
    gap: 2px;
  }

  .console-tabs :deep(.arco-tabs-tab) {
    margin: 0 8px 0 0;
    padding: 8px 4px;
  }

  .console-tabs :deep(.arco-tabs-tab:last-child) {
    margin-inline-end: 0;
  }
}
</style>
