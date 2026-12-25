<script setup lang="ts">
import { computed, ref } from 'vue'
import { Tag } from '@dsh-plugin/dsh-ui-components-vue'
import { pickCatalogTitle, type CatalogPlugin } from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { useUiOverlays } from '../composables/useUiOverlays'
import { useI18n } from '../i18n'

const { lang, t } = useI18n()
const { plugins } = useCatalog()
const { openPluginDrawer } = useUiOverlays()

const failedIcons = ref<Set<string>>(new Set())

const rowA = computed<CatalogPlugin[]>(() => plugins.value.filter((_, i) => i % 2 === 0))
const rowB = computed<CatalogPlugin[]>(() => plugins.value.filter((_, i) => i % 2 === 1))

function onIconError(id: string): void {
  if (failedIcons.value.has(id)) return
  const next = new Set(failedIcons.value)
  next.add(id)
  failedIcons.value = next
}

function monogram(plugin: CatalogPlugin): string {
  const clean = plugin.shortName.replace(/^dsh-/, '')
  return (clean.slice(0, 2) || plugin.shortName.slice(0, 2)).toUpperCase()
}

function monogramTone(id: string): string {
  let sum = 0
  for (let i = 0; i < id.length; i += 1) {
    sum += id.charCodeAt(i)
  }
  const tones = ['cobalt', 'cyan', 'emerald', 'amber']
  return tones[sum % tones.length] ?? 'cobalt'
}

function shortVersion(plugin: CatalogPlugin): string {
  return plugin.latestVersion ? `v${plugin.latestVersion}` : '—'
}
</script>

<template>
  <section v-if="plugins.length" class="marquee-section" :aria-label="t('marquee.label')">
    <div class="container-wide marquee-head">
      <p class="eyebrow marquee-eyebrow">{{ t('marquee.label') }}</p>
      <span class="marquee-hint">{{ t('marquee.hint') }}</span>
    </div>

    <div class="marquee-viewport">
      <div class="marquee-track marquee-track--left">
        <div class="marquee-group">
          <button
            v-for="plugin in rowA"
            :key="`a1-${plugin.id}`"
            type="button"
            class="plugin-pill"
            @click="openPluginDrawer(plugin)"
          >
            <img
              v-if="plugin.icon && !failedIcons.has(plugin.id)"
              :src="plugin.icon"
              :alt="pickCatalogTitle(plugin, lang)"
              class="pill-icon"
              loading="lazy"
              @error="onIconError(plugin.id)"
            />
            <span v-else class="pill-monogram" :class="`tone--${monogramTone(plugin.id)}`" aria-hidden="true">
              {{ monogram(plugin) }}
            </span>
            <span class="pill-name">{{ pickCatalogTitle(plugin, lang) }}</span>
            <Tag size="small" class="pill-ver">{{ shortVersion(plugin) }}</Tag>
          </button>
        </div>

        <div class="marquee-group marquee-clone" aria-hidden="true">
          <button
            v-for="plugin in rowA"
            :key="`a2-${plugin.id}`"
            type="button"
            tabindex="-1"
            class="plugin-pill"
            @click="openPluginDrawer(plugin)"
          >
            <img
              v-if="plugin.icon && !failedIcons.has(plugin.id)"
              :src="plugin.icon"
              alt=""
              class="pill-icon"
              loading="lazy"
              @error="onIconError(plugin.id)"
            />
            <span v-else class="pill-monogram" :class="`tone--${monogramTone(plugin.id)}`">
              {{ monogram(plugin) }}
            </span>
            <span class="pill-name">{{ pickCatalogTitle(plugin, lang) }}</span>
            <Tag size="small" class="pill-ver">{{ shortVersion(plugin) }}</Tag>
          </button>
        </div>
      </div>

      <div class="marquee-track marquee-track--right">
        <div class="marquee-group">
          <button
            v-for="plugin in rowB"
            :key="`b1-${plugin.id}`"
            type="button"
            class="plugin-pill"
            @click="openPluginDrawer(plugin)"
          >
            <img
              v-if="plugin.icon && !failedIcons.has(plugin.id)"
              :src="plugin.icon"
              :alt="pickCatalogTitle(plugin, lang)"
              class="pill-icon"
              loading="lazy"
              @error="onIconError(plugin.id)"
            />
            <span v-else class="pill-monogram" :class="`tone--${monogramTone(plugin.id)}`" aria-hidden="true">
              {{ monogram(plugin) }}
            </span>
            <span class="pill-name">{{ pickCatalogTitle(plugin, lang) }}</span>
            <Tag size="small" class="pill-ver">{{ shortVersion(plugin) }}</Tag>
          </button>
        </div>

        <div class="marquee-group marquee-clone" aria-hidden="true">
          <button
            v-for="plugin in rowB"
            :key="`b2-${plugin.id}`"
            type="button"
            tabindex="-1"
            class="plugin-pill"
            @click="openPluginDrawer(plugin)"
          >
            <img
              v-if="plugin.icon && !failedIcons.has(plugin.id)"
              :src="plugin.icon"
              alt=""
              class="pill-icon"
              loading="lazy"
              @error="onIconError(plugin.id)"
            />
            <span v-else class="pill-monogram" :class="`tone--${monogramTone(plugin.id)}`">
              {{ monogram(plugin) }}
            </span>
            <span class="pill-name">{{ pickCatalogTitle(plugin, lang) }}</span>
            <Tag size="small" class="pill-ver">{{ shortVersion(plugin) }}</Tag>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.marquee-section {
  padding-block: var(--sp-7) var(--sp-6);
  overflow: hidden;
}

.marquee-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  margin-bottom: var(--sp-4);
}

.marquee-eyebrow {
  margin-bottom: 0;
}

.marquee-hint {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
}

.marquee-viewport {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to right, transparent, black 6%, black 94%, transparent);
  mask-image: linear-gradient(to right, transparent, black 6%, black 94%, transparent);
}

.marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.marquee-track--left {
  animation: marquee-left 58s linear infinite;
}

.marquee-track--right {
  animation: marquee-right 64s linear infinite;
}

.marquee-viewport:hover .marquee-track,
.marquee-viewport:focus-within .marquee-track {
  animation-play-state: paused;
}

.marquee-group {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  padding-inline-end: var(--sp-3);
}

.plugin-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px 8px 9px;
  border-radius: var(--r-md);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
  white-space: nowrap;
  flex: none;
  transition:
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.plugin-pill:hover {
  border-color: var(--spotlight-border);
  background: var(--surface-secondary);
  transform: translateY(-1px);
}

.pill-icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  object-fit: cover;
  flex: none;
  background: var(--surface-secondary);
}

.pill-monogram {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 700;
  flex: none;
}

.tone--cobalt {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
}

.tone--cyan {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 14%, transparent);
}

.tone--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
}

.tone--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
}

.pill-name {
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--site-ink);
}

.pill-ver {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

@keyframes marquee-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes marquee-right {
  from {
    transform: translateX(-50%);
  }
  to {
    transform: translateX(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-viewport {
    -webkit-mask-image: none;
    mask-image: none;
    padding-inline: var(--sp-5);
  }

  .marquee-track {
    width: 100%;
    animation: none;
  }

  .marquee-group {
    flex-wrap: wrap;
    padding-inline-end: 0;
  }

  .marquee-clone {
    display: none;
  }
}
</style>
