<script setup lang="ts">
import { computed, ref } from 'vue'
import { Radio, RadioGroup } from '@dsh-plugin/dsh-ui-components-vue'
import { useCatalog } from '../composables/useCatalog'
import { flagshipPlugins, type FlagshipCategory, type FlagshipPlugin } from '../data/plugins'
import { useI18n } from '../i18n'
import PluginCard from './PluginCard.vue'
import Reveal from './ui/Reveal.vue'

type CategoryFilter = 'all' | FlagshipCategory

const { d, t } = useI18n()
const { findById } = useCatalog()

const category = ref<CategoryFilter>('all')
const selectedId = ref<string>(flagshipPlugins[0]?.id ?? 'loader')
const failedIcons = ref<Set<string>>(new Set())

const categories = computed<{ value: CategoryFilter; label: string }[]>(() => [
  { value: 'all', label: d.value.plugins.categories.all },
  { value: 'runtime', label: d.value.plugins.categories.runtime },
  { value: 'routing', label: d.value.plugins.categories.routing },
  { value: 'ui', label: d.value.plugins.categories.ui },
  { value: 'workflow', label: d.value.plugins.categories.workflow },
])

const filtered = computed<FlagshipPlugin[]>(() => {
  if (category.value === 'all') return flagshipPlugins
  return flagshipPlugins.filter((p) => p.category === category.value)
})

const activePlugin = computed<FlagshipPlugin>(() => {
  return (
    filtered.value.find((p) => p.id === selectedId.value) ??
    filtered.value[0] ??
    flagshipPlugins[0]!
  )
})

const activeCatalog = computed(() => findById(activePlugin.value.pkgId))

function onCategoryChange(val: string | number | boolean): void {
  const next = val as CategoryFilter
  category.value = next
  const list = next === 'all' ? flagshipPlugins : flagshipPlugins.filter((p) => p.category === next)
  if (!list.some((p) => p.id === selectedId.value) && list[0]) {
    selectedId.value = list[0].id
  }
}

function getVersion(plugin: FlagshipPlugin): string {
  return findById(plugin.pkgId)?.latestVersion || plugin.fallbackVersion
}

function formatShortVersion(version: string): string {
  return version.replace(/(-[a-z]+)\.\d+$/i, '$1')
}

function getIcon(plugin: FlagshipPlugin): string | undefined {
  if (failedIcons.value.has(plugin.pkgId)) return undefined
  return findById(plugin.pkgId)?.icon
}

function onIconError(pkgId: string): void {
  if (failedIcons.value.has(pkgId)) return
  const next = new Set(failedIcons.value)
  next.add(pkgId)
  failedIcons.value = next
}

function monogram(plugin: FlagshipPlugin): string {
  const clean = plugin.name.replace(/^dsh-/, '')
  return (clean.slice(0, 2) || 'DS').toUpperCase()
}
</script>

<template>
  <section id="plugins" class="section plugins-section">
    <div class="container-wide">
      <Reveal>
        <div class="section-head">
          <p class="eyebrow">{{ t('plugins.eyebrow') }}</p>
          <h2 class="section-title">{{ t('plugins.title') }}</h2>
          <p class="section-lead">{{ t('plugins.lead') }}</p>
        </div>
      </Reveal>

      <Reveal :delay="80">
        <div class="filter-row">
          <RadioGroup
            :model-value="category"
            type="button"
            size="small"
            class="cat-radio"
            @update:model-value="onCategoryChange"
          >
            <Radio v-for="cat in categories" :key="cat.value" :value="cat.value">
              {{ cat.label }}
            </Radio>
          </RadioGroup>
        </div>
      </Reveal>

      <div class="spotlight-layout">
        <Reveal :delay="120" class="rail-wrap">
          <div class="selector-rail" role="tablist" :aria-label="t('plugins.eyebrow')">
            <button
              v-for="item in filtered"
              :key="item.id"
              type="button"
              role="tab"
              :aria-selected="activePlugin.id === item.id"
              class="selector-item"
              :class="{ 'is-active': activePlugin.id === item.id, [`accent--${item.accent}`]: true }"
              @click="selectedId = item.id"
            >
              <span class="sel-icon">
                <img
                  v-if="getIcon(item)"
                  :src="getIcon(item)"
                  :alt="item.name"
                  class="sel-icon-img"
                  loading="lazy"
                  @error="onIconError(item.pkgId)"
                />
                <span v-else class="sel-monogram" :class="`mono--${item.accent}`">
                  {{ monogram(item) }}
                </span>
              </span>
              <span class="sel-copy">
                <span class="sel-name">{{ d.plugins[item.id].name }}</span>
                <span class="sel-meta">
                  <span class="sel-cat">{{ d.plugins.categories[item.category] }}</span>
                  <span class="sel-ver" :title="`v${getVersion(item)}`">
                    v{{ formatShortVersion(getVersion(item)) }}
                  </span>
                </span>
              </span>
            </button>
          </div>
        </Reveal>

        <Reveal :delay="160" class="stage-wrap">
          <Transition name="stage-fade" mode="out-in">
            <PluginCard
              :key="activePlugin.id"
              :plugin="activePlugin"
              :catalog-item="activeCatalog"
            />
          </Transition>
        </Reveal>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plugins-section {
  border-top: 1px solid var(--site-border);
}

.filter-row {
  margin-bottom: var(--sp-5);
  overflow-x: auto;
  max-width: 100%;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}

.cat-radio {
  display: inline-flex;
  flex-wrap: nowrap;
  width: max-content;
}

.cat-radio :deep(.arco-radio-button),
.cat-radio :deep(.arco-radio-button-content) {
  white-space: nowrap;
}

.spotlight-layout {
  display: grid;
  grid-template-columns: minmax(260px, 320px) minmax(0, 1fr);
  gap: var(--sp-5);
  align-items: start;
}

.rail-wrap,
.stage-wrap {
  min-width: 0;
  max-width: 100%;
}

.selector-rail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selector-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  padding: 12px 14px;
  text-align: start;
  border-radius: var(--r-md);
  border: 1px solid var(--site-border);
  background: color-mix(in srgb, var(--site-glass) 78%, transparent);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.selector-item:hover {
  border-color: var(--site-border-strong);
  background: var(--surface-secondary);
}

.selector-item.is-active {
  border-color: var(--spotlight-border);
  background: var(--surface-secondary);
}

.selector-item.is-active::before {
  content: '';
  position: absolute;
  inset-block: 10px;
  inset-inline-start: 0;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--site-cobalt);
}

.selector-item.is-active.accent--cyan::before {
  background: var(--site-cyan);
}

.selector-item.is-active.accent--emerald::before {
  background: var(--site-emerald);
}

.selector-item.is-active.accent--amber::before {
  background: var(--site-amber);
}

.sel-icon {
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: var(--r-sm);
  overflow: hidden;
  border: 1px solid var(--site-border);
  background: var(--surface);
  display: grid;
  place-items: center;
}

.sel-icon-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sel-monogram {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
}

.mono--cobalt {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
}

.mono--cyan {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 14%, transparent);
}

.mono--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
}

.mono--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
}

.sel-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}

.sel-name {
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sel-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  font-family: var(--font-mono);
  font-size: 0.72rem;
}

.sel-cat {
  color: var(--site-ink-3);
  white-space: nowrap;
}

.sel-ver {
  color: var(--site-cyan);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex: none;
}

.stage-fade-enter-active,
.stage-fade-leave-active {
  transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
}

.stage-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.stage-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 920px) {
  .spotlight-layout {
    grid-template-columns: 1fr;
  }

  .selector-rail {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 6px;
  }

  .selector-item {
    width: auto;
    min-width: 200px;
    flex: none;
  }

  .selector-item.is-active::before {
    inset-block: auto 0;
    inset-inline: 12px;
    width: auto;
    height: 2px;
    border-radius: 2px 2px 0 0;
  }
}
</style>
