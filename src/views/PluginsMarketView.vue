<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  Alert,
  Button,
  Card,
  EmptyState,
  SearchField,
  Select,
  Skeleton,
  SkeletonLine,
  SkeletonShape,
  Switch,
  Tag,
  ToggleButtonGroup,
  Tooltip,
  type SelectionOption,
  type SelectionValue,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconClockCircle,
  IconGithub,
  IconRefresh,
  IconRight,
  IconSearch,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import {
  buildInstallCmd,
  formatRelativeDate,
  pickCatalogDesc,
  pickCatalogTitle,
  type CatalogPlugin,
  type PluginRelationship,
} from '../api/plugins'
import CopyButton from '../components/ui/CopyButton.vue'
import Reveal from '../components/ui/Reveal.vue'
import { useCatalog } from '../composables/useCatalog'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useUiOverlays } from '../composables/useUiOverlays'
import { useI18n } from '../i18n'

type ScopeFilter = 'all' | '@dsh-plugin' | '@dsh-prism'
type ChannelFilter = 'all' | 'stable' | 'dev'
type SortKey = 'updated' | 'name' | 'versions'
type MonogramTone = 'cobalt' | 'cyan' | 'emerald' | 'amber'

const { lang, t } = useI18n()
const { plugins, loading, error, stats, refresh } = useCatalog()
const { openPluginDrawer } = useUiOverlays()

const query = ref('')
const scopeFilter = ref<ScopeFilter>('all')
const channelFilter = ref<ChannelFilter>('all')
const onlyWithIcon = ref(false)
const engineFilter = ref('all')
const sortBy = ref<SortKey>('updated')
const failedIcons = ref<Record<string, boolean>>({})
const isNarrow = ref(false)
let narrowQuery: MediaQueryList | null = null

function syncNarrowState() {
  isNarrow.value = narrowQuery?.matches ?? false
}

onMounted(() => {
  if (typeof window === 'undefined' || !window.matchMedia) return
  narrowQuery = window.matchMedia('(max-width: 520px)')
  syncNarrowState()
  narrowQuery.addEventListener('change', syncNarrowState)
})

onBeforeUnmount(() => {
  narrowQuery?.removeEventListener('change', syncNarrowState)
  narrowQuery = null
})

const scopeOptions = computed<SelectionOption[]>(() => [
  {
    value: 'all',
    label: isNarrow.value
      ? (lang.value === 'zh' ? '全部' : 'All')
      : t('market.filters.allScopes'),
  },
  { value: '@dsh-plugin', label: '@dsh-plugin' },
  { value: '@dsh-prism', label: '@dsh-prism' },
])

const channelOptions = computed<SelectionOption[]>(() => [
  {
    value: 'all',
    label: isNarrow.value
      ? (lang.value === 'zh' ? '全部' : 'All')
      : t('market.filters.allStatus'),
  },
  { value: 'stable', label: t('market.filters.stableOnly') },
  { value: 'dev', label: t('market.filters.prereleaseOnly') },
])

const engineOptions = computed(() => [
  {
    value: 'all',
    label: lang.value === 'zh' ? '全部 DSH 版本' : 'All DSH versions',
  },
  { value: '0.4', label: 'DSH 0.4' },
  { value: '0.3', label: 'DSH 0.3' },
  { value: '0.2', label: 'DSH 0.2' },
  { value: '0.1', label: 'DSH 0.1' },
])

const sortOptions = computed(() => [
  { value: 'updated', label: t('market.filters.sortUpdated') },
  { value: 'name', label: t('market.filters.sortName') },
  { value: 'versions', label: t('market.filters.sortVersions') },
])

const hasActiveFilters = computed(() => {
  return (
    query.value.trim().length > 0 ||
    scopeFilter.value !== 'all' ||
    channelFilter.value !== 'all' ||
    onlyWithIcon.value ||
    engineFilter.value !== 'all' ||
    sortBy.value !== 'updated'
  )
})

const skeletonSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9]

function collectTexts(value: string | Record<string, string>): string[] {
  return typeof value === 'string' ? [value] : Object.values(value)
}

function matchesDshEngine(engine: string, target: string): boolean {
  if (target === 'all') return true
  const raw = engine.trim()
  if (!raw) return false
  const targetMinor = Number.parseInt(target.split('.')[1] ?? '', 10)
  if (!Number.isFinite(targetMinor)) return raw.includes(target)
  const rangeMatch = raw.match(/[\[(]?\s*[>=^~]*\s*0\.(\d+)[^,<)]*(?:(?:<|,)\s*0\.(\d+)\.(\d+))?/)
  if (!rangeMatch) return raw.includes(target)
  const minMinor = Number.parseInt(rangeMatch[1] ?? '', 10)
  const maxMinorRaw = rangeMatch[2]
  const maxPatchRaw = rangeMatch[3]
  if (maxMinorRaw === undefined) return targetMinor === minMinor
  const maxMinor = Number.parseInt(maxMinorRaw, 10)
  const maxPatch = Number.parseInt(maxPatchRaw ?? '0', 10)
  if (targetMinor < minMinor || targetMinor > maxMinor) return false
  if (targetMinor === maxMinor && maxPatch === 0) return false
  return true
}

function matchesQuery(plugin: CatalogPlugin, normalized: string): boolean {
  if (!normalized) return true
  if (plugin.id.toLowerCase().includes(normalized)) return true
  if (plugin.shortName.toLowerCase().includes(normalized)) return true
  if (plugin.dshEngine.toLowerCase().includes(normalized)) return true
  const titles = collectTexts(plugin.title)
  if (titles.some((item) => item.toLowerCase().includes(normalized))) return true
  const descs = collectTexts(plugin.description)
  return descs.some((item) => item.toLowerCase().includes(normalized))
}

const filtered = computed<CatalogPlugin[]>(() => {
  const normalized = query.value.trim().toLowerCase()
  const result = plugins.value.filter((plugin) => {
    if (scopeFilter.value !== 'all' && plugin.scope !== scopeFilter.value) return false
    if (channelFilter.value === 'stable' && !plugin.hasStable) return false
    if (channelFilter.value === 'dev' && plugin.hasStable) return false
    if (onlyWithIcon.value && !plugin.icon) return false
    if (!matchesDshEngine(plugin.dshEngine, engineFilter.value)) return false
    return matchesQuery(plugin, normalized)
  })

  const locale = lang.value === 'zh' ? 'zh-CN' : 'en'
  return [...result].sort((a, b) => {
    if (sortBy.value === 'name') {
      const titleDiff = pickCatalogTitle(a, lang.value).localeCompare(
        pickCatalogTitle(b, lang.value),
        locale,
      )
      return titleDiff !== 0 ? titleDiff : a.shortName.localeCompare(b.shortName)
    }
    if (sortBy.value === 'versions') {
      const verDiff = b.versions.length - a.versions.length
      return verDiff !== 0 ? verDiff : b.latestTimestamp - a.latestTimestamp
    }
    const tsDiff = b.latestTimestamp - a.latestTimestamp
    return tsDiff !== 0 ? tsDiff : a.shortName.localeCompare(b.shortName)
  })
})

function onScopeChange(value: SelectionValue) {
  if (value === 'all' || value === '@dsh-plugin' || value === '@dsh-prism') {
    scopeFilter.value = value
  }
}

function onChannelChange(value: SelectionValue) {
  if (value === 'all' || value === 'stable' || value === 'dev') {
    channelFilter.value = value
  }
}

function onEngineChange(value: string | number | boolean | Record<string, unknown> | Array<unknown>) {
  if (typeof value === 'string') {
    engineFilter.value = value
  }
}

function onSortChange(value: string | number | boolean | Record<string, unknown> | Array<unknown>) {
  if (value === 'updated' || value === 'name' || value === 'versions') {
    sortBy.value = value
  }
}

function resetFilters() {
  query.value = ''
  scopeFilter.value = 'all'
  channelFilter.value = 'all'
  onlyWithIcon.value = false
  engineFilter.value = 'all'
  sortBy.value = 'updated'
}

function onSearchSubmit() {
  /* reactive filtering updates immediately; submit hook prevents form surprises */
}

function onIconError(id: string) {
  failedIcons.value = {
    ...failedIcons.value,
    [id]: true,
  }
}

function showRealIcon(plugin: CatalogPlugin): boolean {
  return Boolean(plugin.icon) && !failedIcons.value[plugin.id]
}

function monogram(plugin: CatalogPlugin): string {
  const cleaned = plugin.shortName.replace(/^dsh-/, '').replace(/[^a-zA-Z0-9-]/g, '')
  const parts = cleaned.split('-').filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
  }
  const single = parts[0] ?? plugin.shortName
  return single.slice(0, 2).toUpperCase() || 'DS'
}

function toneKey(plugin: CatalogPlugin): MonogramTone {
  const tones: MonogramTone[] = ['cobalt', 'cyan', 'emerald', 'amber']
  let hash = 0
  for (let i = 0; i < plugin.id.length; i += 1) {
    hash = (hash * 31 + plugin.id.charCodeAt(i)) >>> 0
  }
  return tones[hash % tones.length] ?? 'cobalt'
}

function isLatestPrerelease(plugin: CatalogPlugin): boolean {
  return plugin.latestVersion.includes('-')
}

function formatVersionBadge(version: string): string {
  const clean = version.replace(/^v/, '')
  const devMatch = clean.match(/^(\d+\.\d+\.\d+)-([a-zA-Z]+)\.\d{5,}$/)
  if (devMatch) {
    return `v${devMatch[1]}-${devMatch[2]}`
  }
  return `v${clean}`
}

function shortRelId(id: string): string {
  const slash = id.indexOf('/')
  return slash >= 0 ? id.slice(slash + 1) : id
}

function visibleRelationships(plugin: CatalogPlugin): PluginRelationship[] {
  return plugin.relationships.slice(0, 2)
}

function extraRelTooltip(plugin: CatalogPlugin): string {
  return plugin.relationships
    .slice(2)
    .map((rel) => `${rel.id} ${rel.versions}`)
    .join(', ')
}

function onCardMove(e: MouseEvent) {
  onSpotlightMove(e, { tilt: true, maxTilt: 3 })
}

function onCardKeydown(e: KeyboardEvent, plugin: CatalogPlugin) {
  if (e.target !== e.currentTarget) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    openPluginDrawer(plugin)
  }
}

function pluginAriaLabel(plugin: CatalogPlugin): string {
  return `${pickCatalogTitle(plugin, lang.value)} (${plugin.id})`
}

function resultCountUnit(count: number): string {
  const unit = t('market.resultCount').trim()
  if (lang.value === 'en' && count === 1) {
    return unit.replace(/s$/i, '')
  }
  return unit
}

function formatPluginCount(count: number): string {
  return `${count} ${resultCountUnit(count)}`
}

function handleRetry() {
  void refresh()
}
</script>

<template>
  <main class="market">
    <div class="container-wide">
      <Reveal :delay="0">
        <header class="market-head">
          <div class="market-head-main">
            <p class="eyebrow">{{ t('market.eyebrow') }}</p>
            <div class="market-title-row">
              <h1 class="market-title">{{ t('market.title') }}</h1>
              <Tag
                v-if="stats.totalPlugins > 0"
                bordered
                class="market-tag market-tag--cyan market-count-tag tabular-nums"
              >
                {{ formatPluginCount(stats.totalPlugins) }}
              </Tag>
            </div>
            <p class="market-lead">{{ t('market.lead') }}</p>
          </div>

          <div v-if="stats.totalPlugins > 0" class="market-telemetry" aria-label="Catalog telemetry">
            <div class="telemetry-item">
              <span class="telemetry-value tabular-nums">{{ stats.dshPluginCount }}</span>
              <span class="telemetry-label">@dsh-plugin</span>
            </div>
            <span class="telemetry-divider" aria-hidden="true"></span>
            <div class="telemetry-item">
              <span class="telemetry-value tabular-nums">{{ stats.prismCount }}</span>
              <span class="telemetry-label">@dsh-prism</span>
            </div>
            <span class="telemetry-divider" aria-hidden="true"></span>
            <div class="telemetry-item">
              <span class="telemetry-value tabular-nums">{{ stats.withIconsCount }}</span>
              <span class="telemetry-label">{{ t('market.filters.withIcon') }}</span>
            </div>
            <span class="telemetry-divider" aria-hidden="true"></span>
            <div class="telemetry-item">
              <span class="telemetry-value">{{ formatRelativeDate(stats.latestUpdatedTs, lang) }}</span>
              <span class="telemetry-label">{{ t('stats.updated') }}</span>
            </div>
          </div>
        </header>

        <div class="market-search-wrap">
          <SearchField
            v-model="query"
            class="market-search"
            :placeholder="t('market.searchPlaceholder')"
            :aria-label="t('market.searchPlaceholder')"
            @search="onSearchSubmit"
          >
            <template #prefix>
              <IconSearch class="market-search-icon" />
            </template>
          </SearchField>
        </div>

        <Card variant="glass" :glass-opacity="0.68" class="market-toolbar">
          <div class="toolbar-row toolbar-row--primary">
            <div class="toolbar-group">
              <ToggleButtonGroup
                :model-value="scopeFilter"
                :options="scopeOptions"
                :allow-empty="false"
                :label="t('drawer.scope')"
                @update:model-value="onScopeChange"
              />
            </div>

            <div class="toolbar-group">
              <ToggleButtonGroup
                :model-value="channelFilter"
                :options="channelOptions"
                :allow-empty="false"
                :label="t('drawer.source')"
                @update:model-value="onChannelChange"
              />
            </div>
          </div>

          <div class="toolbar-row toolbar-row--secondary">
            <div class="toolbar-controls">
              <label class="market-switch">
                <Switch v-model="onlyWithIcon" size="small" />
                <span>{{ t('market.filters.withIcon') }}</span>
              </label>

              <div class="toolbar-select-wrap toolbar-select-wrap--engine">
                <Select
                  :model-value="engineFilter"
                  :options="engineOptions"
                  size="medium"
                  class="toolbar-select"
                  :aria-label="t('market.supports')"
                  @update:model-value="onEngineChange"
                />
              </div>

              <div class="toolbar-select-wrap toolbar-select-wrap--sort">
                <Select
                  :model-value="sortBy"
                  :options="sortOptions"
                  size="medium"
                  class="toolbar-select"
                  :aria-label="t('market.filters.sortUpdated')"
                  @update:model-value="onSortChange"
                />
              </div>
            </div>

            <div class="toolbar-summary">
              <span class="result-readout tabular-nums">
                <strong>{{ filtered.length }}</strong>
                <span class="result-sep">/</span>
                <span>{{ stats.totalPlugins }}</span>
                <span class="result-unit">{{ resultCountUnit(stats.totalPlugins) }}</span>
              </span>

              <Button
                v-if="hasActiveFilters"
                variant="ghost"
                size="sm"
                @click="resetFilters"
              >
                <IconRefresh />
                <span>{{ t('market.resetFilters') }}</span>
              </Button>
            </div>
          </div>
        </Card>
      </Reveal>

      <section class="market-results" :aria-busy="loading">
          <Alert
            v-if="error && plugins.length > 0"
            type="error"
            show-icon
            :title="t('market.error')"
            class="market-alert market-alert--inline"
          >
            <code class="error-code">{{ error }}</code>
            <template #action>
              <Button variant="outline" size="sm" @click="handleRetry">
                <IconRefresh />
                <span>{{ t('market.retry') }}</span>
              </Button>
            </template>
          </Alert>

          <div v-if="loading && plugins.length === 0" class="market-grid" role="status">
            <span class="sr-only">{{ t('market.loading') }}</span>
            <Card
              v-for="slot in skeletonSlots"
              :key="slot"
              variant="glass"
              :glass-opacity="0.56"
              class="skeleton-card"
            >
              <Skeleton animation class="skeleton-inner">
                <div class="skeleton-head">
                  <SkeletonShape shape="square" size="large" class="skeleton-icon" />
                  <div class="skeleton-title-lines">
                    <SkeletonLine :rows="2" :widths="['64%', '82%']" />
                  </div>
                </div>
                <SkeletonLine :rows="3" :widths="['100%', '92%', '58%']" />
                <div class="skeleton-footer">
                  <SkeletonLine :rows="1" :widths="['44%']" />
                </div>
              </Skeleton>
            </Card>
          </div>

          <div v-else-if="error && plugins.length === 0" class="market-error-wrap">
            <Alert
              type="error"
              show-icon
              :title="t('market.error')"
              class="market-alert"
            >
              <code class="error-code">{{ error }}</code>
              <template #action>
                <Button variant="outline" size="sm" @click="handleRetry">
                  <IconRefresh />
                  <span>{{ t('market.retry') }}</span>
                </Button>
              </template>
            </Alert>
          </div>

          <div v-else-if="filtered.length === 0" class="market-empty">
            <EmptyState :description="t('market.empty')" />
            <Button variant="secondary" size="sm" @click="resetFilters">
              <IconRefresh />
              <span>{{ t('market.resetFilters') }}</span>
            </Button>
          </div>

          <div v-else class="market-grid">
            <Card
              v-for="plugin in filtered"
              :key="plugin.id"
              variant="glass"
              :glass-opacity="0.62"
              class="plugin-card spotlight-surface"
              role="button"
              tabindex="0"
              :aria-label="pluginAriaLabel(plugin)"
              @mousemove="onCardMove"
              @mouseleave="onSpotlightLeave"
              @click="openPluginDrawer(plugin)"
              @keydown="onCardKeydown($event, plugin)"
            >
              <div class="plugin-head">
                <div class="plugin-icon-box">
                  <img
                    v-if="showRealIcon(plugin)"
                    :src="plugin.icon"
                    :alt="pickCatalogTitle(plugin, lang)"
                    class="plugin-icon-img"
                    loading="lazy"
                    decoding="async"
                    @error="onIconError(plugin.id)"
                  />
                  <span
                    v-else
                    class="plugin-monogram"
                    :class="`plugin-monogram--${toneKey(plugin)}`"
                    aria-hidden="true"
                  >
                    {{ monogram(plugin) }}
                  </span>
                </div>

                <div class="plugin-identity">
                  <h2 class="plugin-title">{{ pickCatalogTitle(plugin, lang) }}</h2>
                  <code class="plugin-pkg">{{ plugin.id }}</code>
                </div>

                <Tag
                  v-if="plugin.latestVersion"
                  bordered
                  size="small"
                  class="market-tag market-tag--mono plugin-ver"
                  :class="isLatestPrerelease(plugin) ? 'market-tag--amber' : 'market-tag--emerald'"
                  :title="plugin.latestVersion"
                >
                  {{ formatVersionBadge(plugin.latestVersion) }}
                </Tag>
              </div>

              <p class="plugin-desc">
                {{ pickCatalogDesc(plugin, lang) || '—' }}
              </p>

              <div class="plugin-meta">
                <div class="plugin-tags">
                  <Tag
                    v-if="plugin.dshEngine"
                    bordered
                    size="small"
                    class="market-tag market-tag--cyan market-tag--mono plugin-engine"
                    :title="`${t('market.supportTitle')}: ${plugin.dshEngine}`"
                  >
                    {{ plugin.dshEngine }}
                  </Tag>

                  <Tag
                    v-for="rel in visibleRelationships(plugin)"
                    :key="`${rel.type}-${rel.id}`"
                    bordered
                    size="small"
                    class="market-tag market-tag--mono plugin-rel"
                    :class="rel.type === 'dependency' ? 'market-tag--cobalt' : 'market-tag--danger'"
                    :title="`${rel.type === 'dependency' ? t('market.depends') : t('market.conflicts')} ${rel.id} ${rel.versions}`"
                  >
                    {{ rel.type === 'dependency' ? t('market.depends') : t('market.conflicts') }}
                    {{ shortRelId(rel.id) }}
                  </Tag>

                  <Tooltip
                    v-if="plugin.relationships.length > 2"
                    :content="extraRelTooltip(plugin)"
                  >
                    <Tag bordered size="small" class="market-tag market-tag--mono">
                      +{{ plugin.relationships.length - 2 }}
                    </Tag>
                  </Tooltip>
                </div>

                <span v-if="plugin.latestTimestamp" class="plugin-updated">
                  <IconClockCircle :size="13" />
                  <span>{{ formatRelativeDate(plugin.latestTimestamp, lang) }}</span>
                </span>
              </div>

              <div class="plugin-actions" @click.stop>
                <CopyButton
                  :text="buildInstallCmd(plugin.id)"
                  :label="t('drawer.copyCmd')"
                  :copied-label="t('drawer.copiedCmd')"
                  :toast-message="t('market.copied')"
                  variant="outline"
                  size="sm"
                />

                <div class="plugin-actions-right">
                  <Tooltip v-if="plugin.repository" :content="t('market.repo')">
                    <Button
                      :href="plugin.repository"
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="ghost"
                      size="sm"
                      icon-only
                      :aria-label="t('market.repo')"
                    >
                      <IconGithub />
                    </Button>
                  </Tooltip>

                  <Button
                    variant="secondary"
                    size="sm"
                    @click="openPluginDrawer(plugin)"
                  >
                    <span>{{ t('market.inspect') }}</span>
                    <IconRight />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.market {
  padding: calc(var(--nav-h) + var(--sp-8)) 0 var(--sp-10);
  min-height: 70vh;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* ---------- header instrumentation ---------- */

.market-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--sp-6);
}

.market-head-main {
  max-width: 680px;
}

.market-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}

.market-title {
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4.2vw, 3.1rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--site-ink);
}

.market-count-tag {
  gap: 5px;
  font-family: var(--font-mono);
  font-weight: 600;
}

.market-lead {
  margin-top: var(--sp-3);
  color: var(--site-ink-2);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  max-width: 60ch;
}

.market-telemetry {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-4);
  padding: 12px 18px;
  border-radius: var(--r-md);
  border: 1px solid var(--site-border);
  background: var(--site-glass);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.telemetry-value {
  font-family: var(--font-mono);
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--site-ink);
  white-space: nowrap;
}

.telemetry-label {
  font-size: 0.72rem;
  color: var(--site-ink-3);
  white-space: nowrap;
}

.telemetry-divider {
  width: 1px;
  height: 26px;
  background: var(--site-border);
}

/* ---------- search ---------- */

.market-search-wrap {
  margin-top: var(--sp-6);
  max-width: 720px;
}

.market-search :deep(.arco-input-wrapper) {
  min-height: 50px;
  padding-inline: 16px;
  border-radius: var(--r-md);
  border: 1px solid var(--site-border-strong);
  background: var(--site-glass);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  box-shadow: var(--site-shadow);
  transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
}

.market-search :deep(.arco-input-wrapper:hover) {
  border-color: var(--spotlight-border);
}

.market-search :deep(.arco-input-wrapper.arco-input-focus) {
  border-color: var(--site-cobalt);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.market-search :deep(.arco-input) {
  font-size: var(--fs-body);
  color: var(--site-ink);
}

.market-search-icon {
  color: var(--site-ink-3);
  margin-right: 4px;
}

/* ---------- filter toolbar ---------- */

.market-toolbar {
  margin-top: var(--sp-5);
  border-radius: var(--r-lg);
}

.market-toolbar :deep(.arco-card-body) {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-row--secondary {
  padding-top: 12px;
  border-top: 1px solid var(--site-border);
}

.toolbar-group,
.toolbar-controls,
.toolbar-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.toolbar-group {
  min-width: 0;
  max-width: 100%;
}

.toolbar-controls {
  flex-wrap: nowrap;
  min-width: 0;
}

.toolbar-group :deep(.dsh-toggle-group) {
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  flex-wrap: nowrap;
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.toolbar-group :deep(.dsh-toggle-group::-webkit-scrollbar) {
  display: none;
}

.toolbar-group :deep(.dsh-toggle-button) {
  white-space: nowrap;
  flex: none;
}

.market-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--r-sm);
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  flex: none;
  transition: border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
}

.market-switch:hover {
  border-color: var(--site-border-strong);
  color: var(--site-ink);
}

.toolbar-select-wrap {
  min-width: 0;
  flex: 0 0 auto;
}

.toolbar-select-wrap--engine {
  width: 172px;
}

.toolbar-select-wrap--sort {
  width: 172px;
}

.toolbar-select-wrap :deep(.arco-select-view-single) {
  width: 100%;
}

.result-readout {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-size: var(--fs-sm);
  color: var(--site-ink-3);
  white-space: nowrap;
}

.result-readout strong {
  color: var(--site-ink);
  font-family: var(--font-mono);
  font-size: 0.94rem;
}

.result-sep {
  opacity: 0.55;
}

.result-unit {
  margin-left: 2px;
}

/* ---------- states ---------- */

.market-results {
  margin-top: var(--sp-6);
  animation: market-fade-in 0.35s var(--ease-out) both;
}

@keyframes market-fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.market-alert--inline {
  margin-bottom: var(--sp-5);
}

.market-error-wrap {
  max-width: 680px;
  margin: var(--sp-7) auto;
}

.error-code {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  word-break: break-word;
}

.market-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--sp-4);
  padding: var(--sp-9) var(--sp-4);
  text-align: center;
}

/* ---------- grid ---------- */

.market-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 18px;
}

@media (max-width: 420px) {
  .market-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ---------- skeleton ---------- */

.skeleton-card {
  border-radius: var(--r-lg);
}

.skeleton-card :deep(.arco-card-body) {
  padding: 20px;
}

.skeleton-inner {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}

.skeleton-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.skeleton-icon {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: var(--r-md);
}

.skeleton-title-lines {
  flex: 1;
}

.skeleton-footer {
  padding-top: var(--sp-3);
  border-top: 1px solid var(--site-border);
}

/* ---------- plugin card ---------- */

.plugin-card {
  border-radius: var(--r-lg);
  height: 100%;
  min-width: 0;
  cursor: pointer;
  outline: none;
}

.plugin-card:focus-visible {
  border-color: var(--site-cyan);
  box-shadow: 0 0 0 2px var(--site-cyan);
}

.plugin-card :deep(.arco-card-body) {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  min-width: 0;
  padding: 20px;
}

.plugin-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.plugin-icon-box {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: var(--r-md);
  border: 1px solid var(--site-border-strong);
  background: var(--surface-secondary);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.plugin-icon-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plugin-monogram {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.plugin-monogram--cobalt {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
}

.plugin-monogram--cyan {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 14%, transparent);
}

.plugin-monogram--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
}

.plugin-monogram--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
}

.plugin-identity {
  flex: 1;
  min-width: 0;
}

.plugin-title {
  font-family: var(--font-display);
  font-size: 1.04rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: var(--site-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plugin-pkg {
  display: block;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--site-ink-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plugin-ver {
  flex: none;
  max-width: 122px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plugin-desc {
  font-size: var(--fs-sm);
  line-height: 1.6;
  color: var(--site-ink-2);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.6em * 2);
}

.plugin-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
}

.plugin-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}

.plugin-engine,
.plugin-rel {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plugin-updated {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  white-space: nowrap;
  flex: none;
}

.plugin-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--site-border);
}

.plugin-actions-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* ---------- semantic tags (dark & light safe) ---------- */

.market .market-tag {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  border-radius: var(--r-full);
  border: 1px solid var(--site-border);
  font-size: 0.72rem;
  line-height: 1.4;
  height: auto;
  padding: 2px 9px;
  background: var(--surface-secondary);
  color: var(--site-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.market .market-tag :deep(.dsh-tag-label) {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}

.market .market-tag.market-tag--mono {
  font-family: var(--font-mono);
}

.market .market-tag.market-tag--cobalt {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 30%, transparent);
}

.market .market-tag.market-tag--cyan {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border-color: color-mix(in srgb, var(--site-cyan) 30%, transparent);
}

.market .market-tag.market-tag--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--site-emerald) 30%, transparent);
}

.market .market-tag.market-tag--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
  border-color: color-mix(in srgb, var(--site-amber) 32%, transparent);
}

.market .market-tag.market-tag--danger {
  color: var(--danger-soft-foreground);
  background: var(--danger-soft);
  border-color: color-mix(in srgb, var(--site-danger) 30%, transparent);
}

/* ---------- responsive ---------- */

@media (max-width: 768px) {
  .market {
    padding-top: calc(var(--nav-h) + var(--sp-6));
  }

  .market-telemetry {
    width: 100%;
    justify-content: space-between;
    gap: var(--sp-2);
    padding: 10px 14px;
    overflow-x: auto;
  }

  .toolbar-controls {
    flex-wrap: wrap;
    width: 100%;
  }

  .toolbar-group :deep(.dsh-toggle-button) {
    padding: 0 10px;
    font-size: 0.82rem;
  }

  .toolbar-select-wrap--engine,
  .toolbar-select-wrap--sort {
    flex: 1 1 140px;
    width: auto;
    min-width: 132px;
  }
}

@media (max-width: 520px) {
  .market-toolbar :deep(.arco-card-body) {
    padding: 12px;
  }

  .toolbar-group :deep(.dsh-toggle-group) {
    padding: 3px;
    gap: 4px;
  }

  .toolbar-group :deep(.dsh-toggle-button) {
    height: 32px;
    padding: 0 9px;
    font-size: 0.78rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .market-results {
    animation: none;
  }

  .market-search :deep(.arco-input-wrapper),
  .market-switch {
    transition: none;
  }
}
</style>
