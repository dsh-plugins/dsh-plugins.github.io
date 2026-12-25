<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { Button, Card, Tag, useToast } from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconBranch,
  IconBulb,
  IconCheck,
  IconCode,
  IconDashboard,
  IconEdit,
  IconExclamationCircle,
  IconEye,
  IconGithub,
  IconLaunch,
  IconLayers,
  IconLayout,
  IconLink,
  IconLock,
  IconPalette,
  IconPlus,
  IconRobot,
  IconSafe,
  IconSettings,
  IconStorage,
  IconSun,
  IconSwap,
  IconSync,
  IconThunderbolt,
  IconTool,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { buildInstallCmd, type CatalogPlugin } from '../api/plugins'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useUiOverlays } from '../composables/useUiOverlays'
import type { FlagshipPlugin } from '../data/plugins'
import { useI18n } from '../i18n'
import CopyButton from './ui/CopyButton.vue'

const props = defineProps<{
  plugin: FlagshipPlugin
  catalogItem?: CatalogPlugin
}>()

const { d, lang, t } = useI18n()
const { openPluginById } = useUiOverlays()
const toast = useToast()

const iconFailed = ref(false)
const inspecting = ref(false)

watch(
  () => props.plugin.pkgId,
  () => {
    iconFailed.value = false
  },
)

const featureIcons: Record<string, Component> = {
  layers: IconLayers,
  safe: IconSafe,
  code: IconCode,
  settings: IconSettings,
  eye: IconEye,
  swap: IconSwap,
  storage: IconStorage,
  palette: IconPalette,
  link: IconLink,
  tool: IconTool,
  dashboard: IconDashboard,
  check: IconCheck,
  plus: IconPlus,
  bulb: IconBulb,
  sync: IconSync,
  robot: IconRobot,
  sun: IconSun,
  thunder: IconThunderbolt,
  branch: IconBranch,
  layout: IconLayout,
  warning: IconExclamationCircle,
  edit: IconEdit,
  lock: IconLock,
}

const copy = computed(() => d.value.plugins[props.plugin.id])

const displayVersion = computed(() => {
  return props.catalogItem?.latestVersion || props.plugin.fallbackVersion
})

const shortDisplayVersion = computed(() => {
  return displayVersion.value.replace(/(-[a-z]+)\.\d+$/i, '$1')
})

const installCommand = computed(() => buildInstallCmd(props.plugin.pkgId))

const monogram = computed(() => {
  const clean = props.plugin.name.replace(/^dsh-/, '')
  return (clean.slice(0, 2) || 'DS').toUpperCase()
})

const accentTagColor = computed(() => {
  switch (props.plugin.accent) {
    case 'cyan':
      return 'cyan'
    case 'emerald':
      return 'green'
    case 'amber':
      return 'orange'
    default:
      return 'arcoblue'
  }
})

async function handleInspect(): Promise<void> {
  inspecting.value = true
  try {
    const opened = await openPluginById(props.plugin.pkgId)
    if (!opened) {
      toast.info(
        lang.value === 'zh'
          ? '该插件尚未收录进静态市场索引，请直接前往 GitHub 仓库查看。'
          : 'Not yet indexed in the static market feed — open the GitHub repository for details.',
      )
    }
  } finally {
    inspecting.value = false
  }
}
</script>

<template>
  <Card
    variant="glass"
    tight
    class="spotlight-surface stage-card"
    :class="`accent--${plugin.accent}`"
    @mousemove="onSpotlightMove"
    @mouseleave="onSpotlightLeave"
  >
    <div class="stage-head">
      <div class="stage-identity">
        <div class="stage-icon-box">
          <img
            v-if="catalogItem?.icon && !iconFailed"
            :src="catalogItem.icon"
            :alt="copy.name"
            class="stage-icon-img"
            loading="lazy"
            @error="iconFailed = true"
          />
          <span v-else class="stage-monogram" :class="`mono--${plugin.accent}`">
            {{ monogram }}
          </span>
        </div>
        <div class="stage-title-wrap">
          <h3 class="stage-name">{{ copy.name }}</h3>
          <code class="stage-pkg">{{ plugin.pkgId }}</code>
        </div>
      </div>

      <div class="stage-tags">
        <Tag
          size="small"
          :color="accentTagColor"
          class="mono-tag"
          :title="`${t('plugins.version')}${displayVersion}`"
        >
          {{ t('plugins.version') }}{{ shortDisplayVersion }}
        </Tag>
        <Tag size="small" class="mono-tag">{{ plugin.license }}</Tag>
        <Tag size="small" class="mono-tag">{{ plugin.language }}</Tag>
        <Tag v-if="catalogItem?.dshEngine" size="small" color="cyan" class="mono-tag">
          DSH {{ catalogItem.dshEngine }}
        </Tag>
      </div>
    </div>

    <p class="stage-tagline">{{ copy.tagline }}</p>
    <p class="stage-desc">{{ copy.desc }}</p>

    <div class="feature-matrix">
      <div v-for="feat in copy.features" :key="feat.title" class="matrix-cell">
        <span class="matrix-icon" :class="`mono--${plugin.accent}`" aria-hidden="true">
          <component :is="featureIcons[feat.icon] ?? IconCode" :size="16" />
        </span>
        <div class="matrix-copy">
          <h4 class="matrix-title">{{ feat.title }}</h4>
          <p class="matrix-desc">{{ feat.desc }}</p>
        </div>
      </div>
    </div>

    <div class="install-bar">
      <code class="install-cmd">
        <span class="install-prompt" aria-hidden="true">$</span>
        {{ installCommand }}
      </code>
      <span class="install-copy">
        <CopyButton :text="installCommand" size="sm" variant="secondary" />
      </span>
    </div>

    <div class="stage-actions">
      <Button variant="primary" size="md" :loading="inspecting" @click="handleInspect">
        <template #icon>
          <IconLayers :size="15" />
        </template>
        {{ lang === 'zh' ? '查看完整版本' : 'Full Version History' }}
      </Button>
      <Button
        variant="secondary"
        size="md"
        :href="plugin.repo"
        target="_blank"
        rel="noopener"
      >
        <template #icon>
          <IconGithub :size="15" />
        </template>
        {{ t('plugins.viewRepo') }}
      </Button>
      <Button
        variant="outline"
        size="md"
        :href="plugin.npm"
        target="_blank"
        rel="noopener"
      >
        <template #icon>
          <IconLaunch :size="14" />
        </template>
        {{ t('plugins.viewNpm') }}
      </Button>
    </div>
  </Card>
</template>

<style scoped>
.stage-card {
  height: 100%;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  border-radius: var(--r-xl);
}

.stage-card :deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  padding: var(--sp-6);
  height: 100%;
  min-width: 0;
}

.stage-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--sp-4);
  min-width: 0;
}

.stage-identity {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-width: 0;
  max-width: 100%;
}

.stage-icon-box {
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: var(--r-md);
  overflow: hidden;
  border: 1px solid var(--site-border);
  background: var(--surface-secondary);
  display: grid;
  place-items: center;
}

.stage-icon-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.stage-monogram {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  font-family: var(--font-mono);
  font-size: 0.9rem;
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

.stage-title-wrap {
  min-width: 0;
  flex: 1;
}

.stage-name {
  font-size: clamp(1.25rem, 2vw, 1.5rem);
  font-weight: 700;
  color: var(--site-ink);
  overflow-wrap: anywhere;
}

.stage-pkg {
  display: block;
  margin-top: 2px;
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  overflow-wrap: anywhere;
}

.stage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}

.mono-tag {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  max-width: 100%;
}

.stage-tagline {
  font-size: calc(var(--fs-body) + 0.04rem);
  font-weight: 500;
  color: var(--site-ink);
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.stage-desc {
  margin-top: calc(var(--sp-2) * -1);
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
  line-height: 1.68;
  overflow-wrap: anywhere;
}

.feature-matrix {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-3);
  min-width: 0;
}

.matrix-cell {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: color-mix(in srgb, var(--surface-secondary) 72%, transparent);
  border: 1px solid var(--site-border);
  min-width: 0;
}

.matrix-copy {
  min-width: 0;
  flex: 1;
}

.matrix-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--r-sm);
  flex: none;
}

.matrix-title {
  font-family: var(--font-sans);
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-ink);
  overflow-wrap: anywhere;
}

.matrix-desc {
  margin-top: 3px;
  font-size: var(--fs-xs);
  line-height: 1.55;
  color: var(--site-ink-2);
  overflow-wrap: anywhere;
}

.install-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 10px 12px 10px 14px;
  border-radius: var(--r-md);
  background: color-mix(in srgb, var(--site-bg-2) 86%, transparent);
  border: 1px solid var(--site-border);
  min-width: 0;
  max-width: 100%;
}

.install-cmd {
  flex: 1 1 auto;
  min-width: 0;
  overflow-x: auto;
  white-space: nowrap;
  font-size: var(--fs-xs);
  color: var(--site-ink);
}

.install-copy {
  flex: 0 0 auto;
}

.install-prompt {
  color: var(--site-cyan);
  margin-inline-end: 8px;
  user-select: none;
}

.stage-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  margin-top: auto;
  min-width: 0;
}

@media (max-width: 640px) {
  .stage-card :deep(.arco-card-body) {
    padding: var(--sp-5) var(--sp-4);
  }

  .feature-matrix {
    grid-template-columns: 1fr;
  }

  .install-cmd {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .stage-actions {
    gap: var(--sp-2);
  }
}
</style>
