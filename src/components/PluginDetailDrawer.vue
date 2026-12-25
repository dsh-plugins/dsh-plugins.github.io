<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Alert,
  Button,
  Descriptions,
  DescriptionsItem,
  Drawer,
  EmptyState,
  Radio,
  RadioGroup,
  TabPane,
  Tabs,
  Tag,
  Timeline,
  TimelineItem,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconBug,
  IconCodeSquare,
  IconGithub,
  IconHistory,
  IconLaunch,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import {
  buildAgentPrompt,
  buildInstallCmd,
  formatRelativeDate,
  pickCatalogDesc,
  pickCatalogTitle,
} from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { useUiOverlays } from '../composables/useUiOverlays'
import { useI18n } from '../i18n'
import CopyButton from './ui/CopyButton.vue'

type InstallProfile = 'default' | 'web'

const { d, lang } = useI18n()
const { findById } = useCatalog()
const { activePlugin, drawerOpen, openPluginDrawer } = useUiOverlays()

const activeTab = ref('install')
const profile = ref<InstallProfile>('default')
const imgFailed = ref(false)

watch(activePlugin, () => {
  imgFailed.value = false
  activeTab.value = 'install'
})

const plugin = computed(() => activePlugin.value)
const activeTitle = computed(() => (
  plugin.value ? pickCatalogTitle(plugin.value, lang.value) : ''
))
const activeDesc = computed(() => (
  plugin.value ? pickCatalogDesc(plugin.value, lang.value) : ''
))
const installCmd = computed(() => (
  plugin.value ? buildInstallCmd(plugin.value.id, profile.value) : ''
))
const agentPrompt = computed(() => (
  plugin.value ? buildAgentPrompt(plugin.value.id, activeTitle.value) : ''
))
const latestSource = computed(() => plugin.value?.versions[0]?.sourceType ?? 'npm')
const detailsTabLabel = computed(() => (
  lang.value === 'zh' ? '详情与链接' : 'Details & Links'
))

const monogram = computed(() => {
  const name = plugin.value?.shortName ?? 'DP'
  const clean = name.replace(/^dsh-/, '').replace(/[^a-zA-Z0-9]+/g, ' ').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  }
  return (clean.slice(0, 2) || 'DP').toUpperCase()
})

const monogramTone = computed(() => {
  const id = plugin.value?.id ?? ''
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 4
  }
  return ['cobalt', 'cyan', 'emerald', 'amber'][hash] ?? 'cobalt'
})

function formatDate(ts: number): string {
  if (!ts || !Number.isFinite(ts)) return '—'
  const ms = ts > 1e12 ? ts : ts * 1000
  return new Intl.DateTimeFormat(lang.value === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms))
}

function jumpToDependency(id: string) {
  const target = findById(id)
  if (target) {
    openPluginDrawer(target)
  }
}

function hasCatalogEntry(id: string): boolean {
  return Boolean(findById(id))
}
</script>

<template>
  <Drawer
    v-model:visible="drawerOpen"
    :width="'min(580px, 100vw)'"
    :footer="false"
    :scroll-gutter="true"
    :label="activeTitle || d.drawer.close"
  >
    <template #title>
      <div v-if="plugin" class="drawer-head-bar">
        <span class="drawer-head-bar__title">{{ activeTitle }}</span>
        <Tag size="small" class="drawer-mono-tag">{{ plugin.scope }}</Tag>
      </div>
    </template>

    <div v-if="plugin" class="drawer-body">
      <div class="drawer-hero">
        <div
          class="drawer-hero__icon"
          :class="[`drawer-hero__icon--${monogramTone}`]"
        >
          <img
            v-if="plugin.icon && !imgFailed"
            :src="plugin.icon"
            :alt="activeTitle"
            @error="imgFailed = true"
          />
          <span v-else class="drawer-hero__monogram">{{ monogram }}</span>
        </div>

        <div class="drawer-hero__info">
          <div class="drawer-hero__id-row">
            <code class="drawer-hero__id">{{ plugin.id }}</code>
            <CopyButton
              :text="plugin.id"
              variant="ghost"
              size="sm"
              :icon-only="true"
              :toast-message="d.palette.copied"
            />
          </div>

          <div class="drawer-hero__tags">
            <Tag v-if="plugin.latestVersion" size="small" color="arcoblue" bordered>
              v{{ plugin.latestVersion }}
            </Tag>
            <Tag
              size="small"
              :color="plugin.hasStable ? 'green' : 'orange'"
              bordered
            >
              {{
                plugin.hasStable
                  ? (lang === 'zh' ? '含稳定版' : 'Has stable')
                  : d.drawer.prerelease
              }}
            </Tag>
            <Tag v-if="plugin.dshEngine" size="small" color="cyan" bordered>
              DSH {{ plugin.dshEngine }}
            </Tag>
          </div>
        </div>
      </div>

      <p v-if="activeDesc" class="drawer-desc">{{ activeDesc }}</p>

      <Tabs v-model:active-key="activeTab" type="line" class="drawer-tabs">
        <TabPane key="install" :title="d.drawer.installTitle">
          <div class="drawer-panel">
            <div class="drawer-profile-row">
              <span class="drawer-label">{{ d.install.profileLabel }}</span>
              <RadioGroup v-model="profile" type="button" size="small">
                <Radio value="default">default</Radio>
                <Radio value="web">web</Radio>
              </RadioGroup>
            </div>

            <div class="drawer-code-card">
              <div class="drawer-code-card__head">
                <span class="drawer-label">{{ d.install.tabCli }}</span>
                <CopyButton
                  :text="installCmd"
                  :label="d.drawer.copyCmd"
                  :copied-label="d.drawer.copiedCmd"
                  :toast-message="d.drawer.copiedCmd"
                  variant="primary"
                  size="sm"
                />
              </div>
              <pre class="drawer-pre"><code>{{ installCmd }}</code></pre>
            </div>

            <div class="drawer-code-card">
              <div class="drawer-code-card__head">
                <span class="drawer-label">{{ d.install.tabAgent }}</span>
                <CopyButton
                  :text="agentPrompt"
                  :label="d.drawer.copyPrompt"
                  :copied-label="d.drawer.copiedPrompt"
                  :toast-message="d.drawer.copiedPrompt"
                  variant="secondary"
                  size="sm"
                />
              </div>
              <pre class="drawer-pre drawer-pre--wrap"><code>{{ agentPrompt }}</code></pre>
            </div>
          </div>
        </TabPane>

        <TabPane key="versions" :title="d.drawer.versionsTitle">
          <div class="drawer-panel">
            <EmptyState
              v-if="plugin.versions.length === 0"
              :description="d.drawer.noVersions"
            >
              <template #image>
                <IconHistory class="drawer-empty-icon" />
              </template>
            </EmptyState>

            <Timeline v-else class="drawer-timeline">
              <TimelineItem
                v-for="(ver, index) in plugin.versions"
                :key="`${ver.version}-${ver.publishTimestamp}`"
                :dot-color="ver.isPrerelease ? 'var(--site-amber)' : 'var(--site-emerald)'"
              >
                <div class="version-entry">
                  <div class="version-entry__top">
                    <code class="version-entry__ver">v{{ ver.version }}</code>
                    <Tag v-if="index === 0" size="small" color="arcoblue">
                      {{ d.drawer.latest }}
                    </Tag>
                    <Tag
                      size="small"
                      :color="ver.isPrerelease ? 'orange' : 'green'"
                    >
                      {{ ver.isPrerelease ? d.drawer.prerelease : d.drawer.stable }}
                    </Tag>
                    <Tag size="small" class="drawer-mono-tag">
                      {{ ver.sourceType }}
                    </Tag>
                  </div>
                  <div class="version-entry__meta">
                    <span>{{ formatDate(ver.publishTimestamp) }}</span>
                    <span>·</span>
                    <span>{{ formatRelativeDate(ver.publishTimestamp, lang) }}</span>
                    <template v-if="ver.dshEngine">
                      <span>·</span>
                      <span class="version-entry__engine">
                        DSH {{ ver.dshEngine }}
                      </span>
                    </template>
                  </div>
                </div>
              </TimelineItem>
            </Timeline>
          </div>
        </TabPane>

        <TabPane key="details" :title="detailsTabLabel">
          <div class="drawer-panel">
            <Descriptions :column="1" bordered size="small">
              <DescriptionsItem :label="d.drawer.scope">
                <Tag size="small" class="drawer-mono-tag">{{ plugin.scope }}</Tag>
              </DescriptionsItem>
              <DescriptionsItem :label="d.drawer.latest">
                <code class="drawer-inline-code">
                  {{ plugin.latestVersion ? `v${plugin.latestVersion}` : '—' }}
                </code>
              </DescriptionsItem>
              <DescriptionsItem :label="d.drawer.engine">
                <code class="drawer-inline-code">{{ plugin.dshEngine || '—' }}</code>
              </DescriptionsItem>
              <DescriptionsItem :label="d.drawer.updated">
                {{ formatRelativeDate(plugin.latestTimestamp, lang) }}
              </DescriptionsItem>
              <DescriptionsItem :label="d.drawer.source">
                <Tag size="small" class="drawer-mono-tag">{{ latestSource }}</Tag>
              </DescriptionsItem>
            </Descriptions>

            <div class="drawer-links">
              <Button
                v-if="plugin.repository"
                variant="outline"
                size="sm"
                :href="plugin.repository"
                target="_blank"
                rel="noopener"
              >
                <IconGithub />
                <span>{{ d.drawer.links.repo }}</span>
              </Button>
              <Button
                v-if="plugin.homepage"
                variant="outline"
                size="sm"
                :href="plugin.homepage"
                target="_blank"
                rel="noopener"
              >
                <IconLaunch />
                <span>{{ d.drawer.links.homepage }}</span>
              </Button>
              <Button
                v-if="plugin.issues"
                variant="outline"
                size="sm"
                :href="plugin.issues"
                target="_blank"
                rel="noopener"
              >
                <IconBug />
                <span>{{ d.drawer.links.issues }}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                :href="plugin.npmUrl"
                target="_blank"
                rel="noopener"
              >
                <IconCodeSquare />
                <span>{{ d.drawer.links.npm }}</span>
              </Button>
            </div>

            <div class="drawer-rel">
              <h4 class="drawer-rel__title">{{ d.drawer.relationships }}</h4>
              <Alert
                v-if="plugin.relationships.length === 0"
                type="info"
                :show-icon="true"
              >
                {{ d.drawer.noRelationships }}
              </Alert>
              <div v-else class="drawer-rel__list">
                <Alert
                  v-for="rel in plugin.relationships"
                  :key="`${rel.type}-${rel.id}-${rel.versions}`"
                  :type="rel.type === 'incompatibility' ? 'error' : 'warning'"
                  :show-icon="true"
                >
                  <div class="drawer-rel__row">
                    <Tag
                      size="small"
                      :color="rel.type === 'incompatibility' ? 'red' : 'orange'"
                    >
                      {{
                        rel.type === 'incompatibility'
                          ? d.drawer.conflicts
                          : d.drawer.depends
                      }}
                    </Tag>
                    <button
                      v-if="hasCatalogEntry(rel.id)"
                      type="button"
                      class="drawer-rel__link"
                      @click="jumpToDependency(rel.id)"
                    >
                      {{ rel.id }}
                    </button>
                    <code v-else class="drawer-inline-code">{{ rel.id }}</code>
                    <Tag v-if="rel.versions" size="small" class="drawer-mono-tag">
                      {{ rel.versions }}
                    </Tag>
                  </div>
                </Alert>
              </div>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </div>
  </Drawer>
</template>

<style scoped>
.drawer-head-bar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.drawer-head-bar__title {
  font-weight: 700;
  font-size: 1rem;
  color: var(--site-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-body {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}

.drawer-hero {
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: var(--sp-4);
  border-radius: var(--r-md);
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
}

.drawer-hero__icon {
  width: 58px;
  height: 58px;
  flex: none;
  border-radius: var(--r-md);
  overflow: hidden;
  border: 1px solid var(--site-border-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.drawer-hero__icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.drawer-hero__icon--cobalt {
  background: color-mix(in srgb, var(--site-cobalt) 18%, var(--surface));
  color: var(--accent-soft-foreground);
}

.drawer-hero__icon--cyan {
  background: color-mix(in srgb, var(--site-cyan) 18%, var(--surface));
  color: var(--site-cyan);
}

.drawer-hero__icon--emerald {
  background: color-mix(in srgb, var(--site-emerald) 18%, var(--surface));
  color: var(--success-soft-foreground);
}

.drawer-hero__icon--amber {
  background: color-mix(in srgb, var(--site-amber) 18%, var(--surface));
  color: var(--warning-soft-foreground);
}

.drawer-hero__monogram {
  font-family: var(--font-mono);
  font-size: 1.15rem;
  font-weight: 700;
}

.drawer-hero__info {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.drawer-hero__id-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.drawer-hero__id {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drawer-hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.drawer-desc {
  font-size: var(--fs-sm);
  line-height: var(--lh-body);
  color: var(--site-ink-2);
}

.drawer-panel {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding-top: var(--sp-2);
}

.drawer-profile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}

.drawer-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--site-ink-2);
  letter-spacing: 0.03em;
}

.drawer-code-card {
  border-radius: var(--r-md);
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  overflow: hidden;
}

.drawer-code-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 10px 12px;
  border-bottom: 1px solid var(--site-border);
}

.drawer-pre {
  margin: 0;
  padding: 14px;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  line-height: 1.65;
  color: var(--site-ink);
  background: transparent;
}

.drawer-pre--wrap {
  white-space: pre-wrap;
  word-break: break-word;
}

.drawer-timeline {
  padding-inline-start: 4px;
}

.version-entry {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 8px;
}

.version-entry__top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.version-entry__ver {
  font-family: var(--font-mono);
  font-size: var(--fs-sm);
  font-weight: 700;
  color: var(--site-ink);
}

.version-entry__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
}

.version-entry__engine {
  font-family: var(--font-mono);
  color: var(--site-cyan);
}

.drawer-mono-tag {
  font-family: var(--font-mono);
}

.drawer-inline-code {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink);
}

.drawer-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.drawer-rel {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.drawer-rel__title {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--site-ink-3);
}

.drawer-rel__list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.drawer-rel__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.drawer-rel__link {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-cyan);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.drawer-rel__link:hover {
  color: var(--site-cobalt);
}

.drawer-empty-icon {
  font-size: 32px;
  color: var(--site-ink-3);
}
</style>
