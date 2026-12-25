<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Alert,
  Card,
  Option,
  Radio,
  RadioGroup,
  Select,
  Step,
  Steps,
  TabPane,
  Tabs,
} from '@dsh-plugin/dsh-ui-components-vue'
import { IconCodeSquare, IconRobot } from '@dsh-plugin/dsh-ui-components-vue/icons'
import { buildAgentPrompt, buildInstallCmd, pickCatalogTitle } from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { flagshipPlugins } from '../data/plugins'
import { useI18n } from '../i18n'
import CopyButton from './ui/CopyButton.vue'
import Reveal from './ui/Reveal.vue'

const { d, lang, t } = useI18n()
const { plugins } = useCatalog()

const selectedId = ref<string>(flagshipPlugins[0]?.pkgId ?? '@dsh-plugin/dsh-loader')
const activeTab = ref<'cli' | 'agent'>('cli')
const profileMode = ref<'none' | 'default' | 'web'>('default')
const activeStep = ref(1)

const selectOptions = computed(() => {
  const seen = new Set<string>()
  const list: { value: string; label: string }[] = []

  for (const item of plugins.value) {
    seen.add(item.id)
    const title = pickCatalogTitle(item, lang.value)
    list.push({
      value: item.id,
      label: title === item.shortName ? item.id : `${title} (${item.id})`,
    })
  }

  for (const fp of flagshipPlugins) {
    if (!seen.has(fp.pkgId)) {
      list.unshift({
        value: fp.pkgId,
        label: `${fp.name} (${fp.pkgId})`,
      })
    }
  }

  return list
})

const selectedTitle = computed(() => {
  const fromCatalog = plugins.value.find((p) => p.id === selectedId.value)
  if (fromCatalog) return pickCatalogTitle(fromCatalog, lang.value)
  const fromFlagship = flagshipPlugins.find((p) => p.pkgId === selectedId.value)
  return fromFlagship?.name ?? selectedId.value
})

const effectiveProfile = computed(() => (profileMode.value === 'none' ? '' : profileMode.value))
const cliCommand = computed(() => buildInstallCmd(selectedId.value, effectiveProfile.value))
const agentPrompt = computed(() => buildAgentPrompt(selectedId.value, selectedTitle.value))

function selectPlugin(id: string): void {
  selectedId.value = id
  activeStep.value = 2
}

function onSelectChange(val: unknown): void {
  if (typeof val === 'string' && val) {
    selectPlugin(val)
  }
}

function onProfileChange(val: string | number | boolean): void {
  profileMode.value = val as 'none' | 'default' | 'web'
}

function onTabChange(key: string | number): void {
  activeTab.value = key === 'agent' ? 'agent' : 'cli'
}

function markCopied(): void {
  activeStep.value = 3
}
</script>

<template>
  <section id="install" class="section install">
    <div class="container">
      <Reveal>
        <div class="section-head">
          <p class="eyebrow">{{ t('install.eyebrow') }}</p>
          <h2 class="section-title">{{ t('install.title') }}</h2>
          <p class="section-lead">{{ t('install.lead') }}</p>
        </div>
      </Reveal>

      <div class="install-grid">
        <Reveal :delay="80">
          <Card
            variant="glass"
            tight
            class="spotlight-surface workbench-card"
            @mousemove="onSpotlightMove"
            @mouseleave="onSpotlightLeave"
          >
            <div class="field-group">
              <label class="field-label" for="install-plugin-select">
                {{ lang === 'zh' ? '选择插件（支持搜索全部目录）' : 'Select plugin (search full catalog)' }}
              </label>
              <Select
                id="install-plugin-select"
                :model-value="selectedId"
                allow-search
                class="plugin-select"
                @change="onSelectChange"
              >
                <Option
                  v-for="opt in selectOptions"
                  :key="opt.value"
                  :value="opt.value"
                  :label="opt.label"
                />
              </Select>
            </div>

            <div class="quick-chips">
              <button
                v-for="fp in flagshipPlugins"
                :key="fp.id"
                type="button"
                class="quick-chip"
                :class="{ 'is-active': selectedId === fp.pkgId }"
                @click="selectPlugin(fp.pkgId)"
              >
                {{ fp.name }}
              </button>
            </div>

            <div class="profile-row">
              <span class="field-label">{{ t('install.profileLabel') }}</span>
              <RadioGroup
                :model-value="profileMode"
                type="button"
                size="small"
                @update:model-value="onProfileChange"
              >
                <Radio value="default">default</Radio>
                <Radio value="web">web</Radio>
                <Radio value="none">{{ lang === 'zh' ? '不指定' : 'omit' }}</Radio>
              </RadioGroup>
            </div>

            <Tabs :active-key="activeTab" size="small" class="output-tabs" @change="onTabChange">
              <TabPane key="cli">
                <template #title>
                  <span class="tab-label">
                    <IconCodeSquare :size="14" />
                    {{ t('install.tabCli') }}
                  </span>
                </template>
                <div class="output-box">
                  <pre class="output-code"><code><span class="prompt">$</span> {{ cliCommand }}</code></pre>
                  <div class="output-actions">
                    <CopyButton :text="cliCommand" variant="primary" size="sm" @click="markCopied" />
                  </div>
                </div>
              </TabPane>

              <TabPane key="agent">
                <template #title>
                  <span class="tab-label">
                    <IconRobot :size="14" />
                    {{ t('install.tabAgent') }}
                  </span>
                </template>
                <div class="output-box output-box--prompt">
                  <pre class="output-code output-code--wrap"><code>{{ agentPrompt }}</code></pre>
                  <div class="output-actions">
                    <CopyButton :text="agentPrompt" variant="primary" size="sm" @click="markCopied" />
                  </div>
                </div>
              </TabPane>
            </Tabs>

            <Alert type="info" class="install-note">
              {{ t('install.note') }}
            </Alert>
          </Card>
        </Reveal>

        <Reveal :delay="140">
          <div class="steps-panel">
            <Steps :current="activeStep" direction="vertical" class="install-steps">
              <Step
                v-for="(step, idx) in d.install.steps"
                :key="step.title"
                :title="step.title"
                :description="step.desc"
                @click="activeStep = idx + 1"
              />
            </Steps>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
</template>

<style scoped>
.install {
  border-top: 1px solid var(--site-border);
}

.install-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
  gap: var(--sp-6);
  align-items: start;
}

.workbench-card {
  border-radius: var(--r-xl);
}

.workbench-card :deep(.arco-card-body) {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding: var(--sp-6);
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  letter-spacing: 0.04em;
}

.plugin-select {
  width: 100%;
}

.quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.quick-chip {
  padding: 5px 10px;
  border-radius: var(--r-sm);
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

.quick-chip:hover {
  color: var(--site-ink);
  border-color: var(--site-border-strong);
}

.quick-chip.is-active {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 42%, transparent);
}

.profile-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}

.tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.output-box {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-md);
  background: color-mix(in srgb, var(--site-bg-2) 90%, transparent);
  border: 1px solid var(--site-border);
}

.output-code {
  margin: 0;
  overflow-x: auto;
  font-size: var(--fs-xs);
  line-height: 1.65;
  color: var(--site-ink);
}

.output-code--wrap {
  white-space: pre-wrap;
  word-break: break-word;
}

.prompt {
  color: var(--site-cyan);
  user-select: none;
}

.output-actions {
  display: flex;
  justify-content: flex-end;
}

.install-note {
  border-radius: var(--r-md);
}

.steps-panel {
  padding: var(--sp-6);
  border-radius: var(--r-xl);
  background: color-mix(in srgb, var(--site-glass) 72%, transparent);
  border: 1px solid var(--site-border);
}

.install-steps :deep(.arco-steps-item) {
  cursor: pointer;
}

.install-steps :deep(.arco-steps-item-title) {
  color: var(--site-ink);
  font-weight: 600;
}

.install-steps :deep(.arco-steps-item-description) {
  color: var(--site-ink-2);
  margin-top: 4px;
  line-height: 1.6;
}

@media (max-width: 920px) {
  .install-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .workbench-card :deep(.arco-card-body),
  .steps-panel {
    padding: var(--sp-4);
  }
}
</style>
