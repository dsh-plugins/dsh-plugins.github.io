<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import { Alert, Card, Radio, RadioGroup, Tag } from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconArrowRight,
  IconCheckCircleFill,
  IconCloseCircle,
  IconCode,
  IconExclamationCircle,
  IconLayers,
  IconSafe,
  IconSettings,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useI18n } from '../i18n'
import Reveal from './ui/Reveal.vue'

const { d, lang, t } = useI18n()

const selectedId = ref<string>(d.value.features.versions[1]?.id ?? '0.2.2')

const activeVersion = computed(() => {
  return (
    d.value.features.versions.find((v) => v.id === selectedId.value) ??
    d.value.features.versions[0]!
  )
})

const isWarn = computed(() => activeVersion.value.status === 'warn')

const principleIcons: Record<string, Component> = {
  layers: IconLayers,
  safe: IconSafe,
  code: IconCode,
  settings: IconSettings,
}

const stableEntries = [
  'ctx.dshLoader.web',
  'ctx.dshLoader.settings',
  'services.get()',
  'window.__dshLoader__',
]

function onVersionChange(val: string | number | boolean): void {
  selectedId.value = String(val)
}
</script>

<template>
  <section id="features" class="section features">
    <div class="container-wide">
      <Reveal>
        <div class="section-head">
          <p class="eyebrow">{{ t('features.eyebrow') }}</p>
          <h2 class="section-title">{{ t('features.title') }}</h2>
          <p class="section-lead">{{ t('features.lead') }}</p>
        </div>
      </Reveal>

      <Reveal :delay="80">
        <div class="sim-controls">
          <span class="sim-control-label">{{ t('features.modeLabel') }}</span>
          <RadioGroup
            :model-value="selectedId"
            type="button"
            size="small"
            class="sim-radio"
            @update:model-value="onVersionChange"
          >
            <Radio v-for="ver in d.features.versions" :key="ver.id" :value="ver.id">
              {{ ver.label }}
            </Radio>
          </RadioGroup>
        </div>
      </Reveal>

      <Reveal :delay="120">
        <Card
          variant="glass"
          tight
          class="spotlight-surface sim-stage"
          @mousemove="onSpotlightMove"
          @mouseleave="onSpotlightLeave"
        >
          <div class="sim-topbar">
            <div class="sim-meta">
              <span class="sim-meta-title">{{ t('features.mappingTitle') }}</span>
              <code class="sim-adapter-chip">{{ activeVersion.adapter }}</code>
            </div>
            <div class="sim-badges">
              <Tag size="small" :color="isWarn ? 'orange' : 'green'">
                <template #icon>
                  <IconExclamationCircle v-if="isWarn" :size="13" />
                  <IconCheckCircleFill v-else :size="13" />
                </template>
                {{ isWarn ? t('features.statusWarn') : t('features.statusOk') }}
              </Tag>
              <Tag size="small" color="green">
                {{ lang === 'zh' ? '零插件修改' : 'Zero plugin edits' }}
              </Tag>
            </div>
          </div>

          <div class="arch-flow">
            <div class="flow-col">
              <p class="flow-col-label">{{ lang === 'zh' ? '插件稳定调用' : 'Stable Plugin Calls' }}</p>
              <div class="flow-list">
                <code v-for="entry in stableEntries" :key="entry" class="flow-node">
                  {{ entry }}
                </code>
              </div>
            </div>

            <div class="flow-arrow" aria-hidden="true">
              <IconArrowRight :size="18" />
            </div>

            <div class="flow-center" :class="{ 'is-warn': isWarn }">
              <span class="flow-center-eyebrow">{{ t('features.loaderLabel') }}</span>
              <strong class="flow-center-name">dsh-loader</strong>
              <code class="flow-center-adapter">{{ activeVersion.adapter }}</code>
              <p class="flow-center-summary">{{ activeVersion.summary }}</p>
            </div>

            <div class="flow-arrow" aria-hidden="true">
              <IconArrowRight :size="18" />
            </div>

            <div class="flow-col">
              <p class="flow-col-label">{{ activeVersion.label }} · Internal Seams</p>
              <div class="flow-list">
                <div
                  v-for="item in activeVersion.mappings"
                  :key="`${activeVersion.id}-${item.from}`"
                  class="mapping-row"
                >
                  <code class="mapping-from">{{ item.from }}</code>
                  <span class="mapping-target">
                    <IconArrowRight :size="12" class="mapping-sep" aria-hidden="true" />
                    <code class="mapping-to">{{ item.to }}</code>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="direct-compare">
            <div class="direct-label">
              <IconCloseCircle :size="15" />
              <span>{{ t('features.directLabel') }} · {{ t('features.statusFail') }}</span>
            </div>
            <code class="direct-error">{{ activeVersion.directError }}</code>
          </div>
        </Card>
      </Reveal>

      <div class="principles-grid">
        <Reveal v-for="(item, idx) in d.plugins.loader.features" :key="item.title" :delay="idx * 70">
          <Card
            variant="glass"
            tight
            class="spotlight-surface principle-card"
            @mousemove="onSpotlightMove"
            @mouseleave="onSpotlightLeave"
          >
            <span class="principle-icon" aria-hidden="true">
              <component :is="principleIcons[item.icon] ?? IconLayers" :size="17" />
            </span>
            <h3 class="principle-title">{{ item.title }}</h3>
            <p class="principle-desc">{{ item.desc }}</p>
          </Card>
        </Reveal>
      </div>

      <Reveal :delay="180">
        <Alert type="info" class="how-bar">
          <template #title>{{ t('features.how') }}</template>
          {{ t('features.howText') }}
        </Alert>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.features {
  border-top: 1px solid var(--site-border);
}

.sim-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
  margin-bottom: var(--sp-5);
}

.sim-control-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.sim-radio {
  flex-wrap: wrap;
}

.sim-stage {
  border-radius: var(--r-xl);
}

.sim-stage :deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  padding: var(--sp-6);
}

.sim-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding-bottom: var(--sp-4);
  border-bottom: 1px solid var(--site-border);
}

.sim-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}

.sim-meta-title {
  font-weight: 600;
  color: var(--site-ink);
}

.sim-adapter-chip {
  padding: 2px 8px;
  border-radius: var(--r-xs);
  font-size: var(--fs-xs);
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--site-cyan) 28%, transparent);
}

.sim-badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
}

.arch-flow {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) auto minmax(0, 0.95fr) auto minmax(0, 1.33fr);
  gap: var(--sp-4);
  align-items: center;
}

.flow-col {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
}

.flow-col-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--site-ink-3);
}

.flow-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.flow-node {
  display: block;
  padding: 9px 12px;
  border-radius: var(--r-sm);
  font-size: var(--fs-xs);
  color: var(--site-ink);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  white-space: normal;
  overflow-wrap: anywhere;
}

.flow-arrow {
  display: grid;
  place-items: center;
  color: var(--site-cyan);
}

.flow-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: var(--sp-5) var(--sp-4);
  border-radius: var(--r-lg);
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--site-cobalt) 35%, transparent);
}

.flow-center.is-warn {
  background: var(--warning-soft);
  border-color: color-mix(in srgb, var(--site-amber) 38%, transparent);
}

.flow-center-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--site-ink-2);
}

.flow-center-name {
  font-family: var(--font-display);
  font-size: 1.25rem;
  color: var(--site-ink);
}

.flow-center-adapter {
  padding: 3px 10px;
  border-radius: var(--r-full);
  font-size: var(--fs-xs);
  color: var(--site-ink);
  background: var(--surface);
  border: 1px solid var(--site-border);
}

.flow-center-summary {
  font-size: var(--fs-xs);
  line-height: 1.55;
  color: var(--site-ink-2);
}

.mapping-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 9px 12px;
  border-radius: var(--r-sm);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  min-width: 0;
}

.mapping-from {
  font-size: 0.72rem;
  color: var(--site-ink-3);
  white-space: normal;
  overflow-wrap: anywhere;
}

.mapping-target {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}

.mapping-sep {
  color: var(--site-cyan);
  flex: none;
  margin-top: 3px;
}

.mapping-to {
  font-size: 0.74rem;
  color: var(--success-soft-foreground);
  font-weight: 600;
  white-space: normal;
  overflow-wrap: anywhere;
}

.direct-compare {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--danger-soft);
  border: 1px solid color-mix(in srgb, var(--site-danger) 28%, transparent);
}

.direct-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--danger-soft-foreground);
}

.direct-error {
  font-size: var(--fs-xs);
  color: var(--site-ink);
  overflow-wrap: anywhere;
}

.principles-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--sp-4);
  margin-top: var(--sp-5);
}

.principle-card {
  height: 100%;
  border-radius: var(--r-lg);
}

.principle-card :deep(.arco-card-body) {
  padding: var(--sp-5);
}

.principle-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--r-sm);
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--site-cyan) 24%, transparent);
  margin-bottom: var(--sp-3);
}

.principle-title {
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-ink);
}

.principle-desc {
  margin-top: 6px;
  font-size: var(--fs-xs);
  line-height: 1.6;
  color: var(--site-ink-2);
}

.how-bar {
  margin-top: var(--sp-5);
  border-radius: var(--r-md);
}

@media (max-width: 980px) {
  .arch-flow {
    grid-template-columns: 1fr;
  }

  .flow-arrow {
    transform: rotate(90deg);
  }

  .principles-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .sim-stage :deep(.arco-card-body) {
    padding: var(--sp-4);
  }

  .principles-grid {
    grid-template-columns: 1fr;
  }
}
</style>
