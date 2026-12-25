<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import {
  Avatar,
  Collapse,
  CollapseItem,
  Descriptions,
  DescriptionsItem,
  Tooltip,
} from '@dsh-plugin/dsh-ui-components-vue'
import { IconBook, IconCheckCircle, IconLayers, IconSafe } from '@dsh-plugin/dsh-ui-components-vue/icons'
import { formatRelativeDate } from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { useI18n } from '../i18n'
import Reveal from './ui/Reveal.vue'

const { d, lang, t } = useI18n()
const { stats } = useCatalog()

const members = [
  { login: 'CooStack' },
  { login: 'Gu-ZT' },
  { login: 'Gugle2308' },
  { login: 'mmyddd' },
  { login: 'qincaizheng' },
  { login: 'WhereisFff' },
  { login: 'ZhuRuoLing' },
] as const

const failedAvatars = ref<Set<string>>(new Set())

const pointIcons: Record<string, Component> = {
  layers: IconLayers,
  safe: IconSafe,
  book: IconBook,
  check: IconCheckCircle,
}

const licenses = ['MIT', 'BSD-3-Clause', 'LGPL-3.0', 'GPL-3.0'] as const

const orgFacts = computed(() => {
  const s = stats.value
  return [
    { key: 'created', label: 'created', value: '2026-08-15' },
    { key: 'catalog', label: 'catalog plugins', value: s.totalPlugins > 0 ? String(s.totalPlugins) : '—' },
    {
      key: 'scopes',
      label: 'scopes',
      value: `@dsh-plugin (${s.dshPluginCount}) · @dsh-prism (${s.prismCount})`,
    },
    { key: 'members', label: 'members', value: String(members.length) },
    {
      key: 'updated',
      label: t('stats.updated'),
      value: s.latestUpdatedTs > 0 ? formatRelativeDate(s.latestUpdatedTs, lang.value) : '—',
    },
    { key: 'licenses', label: 'licenses', value: '' },
  ]
})

function onAvatarError(login: string): void {
  if (failedAvatars.value.has(login)) return
  const next = new Set(failedAvatars.value)
  next.add(login)
  failedAvatars.value = next
}

function initials(login: string): string {
  return login.slice(0, 2).toUpperCase()
}
</script>

<template>
  <section id="about" class="section about">
    <div class="container">
      <div class="about-grid">
        <Reveal>
          <div class="about-left">
            <p class="eyebrow">{{ t('about.eyebrow') }}</p>
            <h2 class="section-title">{{ t('about.title') }}</h2>
            <p class="section-lead">{{ t('about.lead') }}</p>

            <div class="maintainer-block">
              <span class="maintainer-label">{{ t('about.maintainer') }}</span>
              <div class="maintainer-list">
                <Tooltip v-for="m in members" :key="m.login" :content="`github.com/${m.login}`">
                  <a
                    class="maintainer-chip"
                    :href="`https://github.com/${m.login}`"
                    target="_blank"
                    rel="noopener"
                  >
                    <Avatar :size="28" class="maintainer-avatar">
                      <img
                        v-if="!failedAvatars.has(m.login)"
                        :src="`https://github.com/${m.login}.png?size=96`"
                        :alt="m.login"
                        loading="lazy"
                        @error="onAvatarError(m.login)"
                      />
                      <span v-else class="avatar-fallback">{{ initials(m.login) }}</span>
                    </Avatar>
                    <span>{{ m.login }}</span>
                  </a>
                </Tooltip>
              </div>
            </div>

            <div class="org-desc-wrap">
              <Descriptions :column="1" bordered size="small">
                <DescriptionsItem v-for="fact in orgFacts" :key="fact.key" :label="fact.label">
                  <span v-if="fact.key === 'licenses'" class="license-list">
                    <span v-for="(lic, idx) in licenses" :key="lic" class="license-token">
                      <span v-if="idx > 0" class="license-sep" aria-hidden="true">· </span>{{ lic }}
                    </span>
                  </span>
                  <span v-else class="fact-val">{{ fact.value }}</span>
                </DescriptionsItem>
              </Descriptions>
            </div>
          </div>
        </Reveal>

        <div class="about-right">
          <div class="points-list">
            <Reveal v-for="(p, i) in d.about.points" :key="p.title" :delay="i * 65">
              <div class="point-row">
                <span class="point-icon" aria-hidden="true">
                  <component :is="pointIcons[p.icon] ?? IconLayers" :size="17" />
                </span>
                <div>
                  <h3 class="point-title">{{ p.title }}</h3>
                  <p class="point-desc">{{ p.desc }}</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal :delay="240">
            <div class="faq-block">
              <h3 class="faq-heading">{{ t('about.faqTitle') }}</h3>
              <Collapse :default-active-key="['0']" accordion class="faq-collapse">
                <CollapseItem
                  v-for="(item, idx) in d.about.faq"
                  :key="item.q"
                  :header="item.q"
                  :name="String(idx)"
                >
                  <p class="faq-answer">{{ item.a }}</p>
                </CollapseItem>
              </Collapse>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  border-top: 1px solid var(--site-border);
}

.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: var(--sp-7);
  align-items: start;
}

.maintainer-block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  margin-top: var(--sp-6);
}

.maintainer-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--site-ink-3);
}

.maintainer-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.maintainer-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 6px;
  border-radius: var(--r-full);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--site-ink);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.maintainer-chip:hover {
  border-color: var(--spotlight-border);
  transform: translateY(-1px);
}

.maintainer-avatar {
  background: var(--accent-soft);
  color: var(--accent-soft-foreground);
  flex: none;
}

.avatar-fallback {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
}

.org-desc-wrap {
  margin-top: var(--sp-6);
  border-radius: var(--r-lg);
  overflow: hidden;
  background: var(--site-glass);
}

.fact-val,
.license-list {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-variant-numeric: tabular-nums;
  color: var(--site-ink);
}

.license-list {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 4px;
  row-gap: 2px;
}

.license-token {
  white-space: nowrap;
}

.license-sep {
  color: var(--site-ink-3);
}

.about-right {
  display: flex;
  flex-direction: column;
  gap: var(--sp-6);
}

.points-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}

.point-row {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-4);
  padding: var(--sp-4) var(--sp-5);
  border-radius: var(--r-lg);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.point-row:hover {
  border-color: var(--spotlight-border);
  transform: translateY(-1px);
}

.point-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: var(--r-sm);
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--site-cobalt) 26%, transparent);
}

.point-title {
  font-size: var(--fs-body);
  font-weight: 600;
  color: var(--site-ink);
}

.point-desc {
  margin-top: 4px;
  font-size: var(--fs-sm);
  line-height: 1.6;
  color: var(--site-ink-2);
}

.faq-block {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}

.faq-heading {
  font-size: var(--fs-h3);
  font-weight: 600;
  color: var(--site-ink);
}

.faq-collapse {
  border-radius: var(--r-lg);
  overflow: hidden;
  border-color: var(--site-border);
  background: var(--site-glass);
}

.faq-answer {
  font-size: var(--fs-sm);
  line-height: 1.68;
  color: var(--site-ink-2);
}

@media (max-width: 920px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: var(--sp-6);
  }
}
</style>
