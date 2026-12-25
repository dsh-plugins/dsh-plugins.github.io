<script setup lang="ts">
import { computed } from 'vue'
import { formatRelativeDate } from '../api/plugins'
import { useCatalog } from '../composables/useCatalog'
import { useI18n } from '../i18n'
import Reveal from './ui/Reveal.vue'

const { lang, t } = useI18n()
const { stats, loading } = useCatalog()

const items = computed(() => {
  const s = stats.value
  const pending = loading.value && s.totalPlugins === 0
  return [
    {
      label: t('stats.plugins'),
      value: pending ? '—' : String(s.totalPlugins),
      accent: 'cobalt',
    },
    {
      label: t('stats.dshPlugin'),
      value: pending ? '—' : String(s.dshPluginCount),
      accent: 'default',
    },
    {
      label: t('stats.prism'),
      value: pending ? '—' : String(s.prismCount),
      accent: 'cyan',
    },
    {
      label: t('stats.withIcons'),
      value: pending ? '—' : String(s.withIconsCount),
      accent: 'emerald',
    },
    {
      label: t('stats.updated'),
      value: s.latestUpdatedTs > 0 ? formatRelativeDate(s.latestUpdatedTs, lang.value) : '—',
      accent: 'default',
      compact: true,
    },
  ]
})
</script>

<template>
  <section class="stats-section" :aria-label="t('hero.telemetryTitle')">
    <div class="container-wide">
      <Reveal>
        <dl class="stats-strip">
          <div
            v-for="item in items"
            :key="item.label"
            class="stat-cell"
            :class="`stat-cell--${item.accent}`"
          >
            <dt class="stat-label">{{ item.label }}</dt>
            <dd class="stat-value" :class="{ 'stat-value--compact': item.compact }">
              {{ item.value }}
            </dd>
          </div>
        </dl>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.stats-section {
  padding-block: var(--sp-4);
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin: 0;
  border-block: 1px solid var(--site-border);
  background: color-mix(in srgb, var(--site-glass) 65%, transparent);
}

.stat-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--sp-5) var(--sp-5);
  border-inline-end: 1px solid var(--site-border);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.stat-cell:last-child {
  border-inline-end: none;
}

.stat-cell:hover {
  background: color-mix(in srgb, var(--surface-secondary) 55%, transparent);
}

.stat-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--site-ink-3);
}

.stat-value {
  margin: 0;
  font-family: var(--font-mono);
  font-size: clamp(1.45rem, 2.2vw, 1.95rem);
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--site-ink);
}

.stat-value--compact {
  font-size: clamp(1.05rem, 1.5vw, 1.25rem);
  padding-top: 6px;
}

.stat-cell--cobalt .stat-value {
  color: var(--site-cobalt);
}

.stat-cell--cyan .stat-value {
  color: var(--site-cyan);
}

.stat-cell--emerald .stat-value {
  color: var(--site-emerald);
}

@media (max-width: 960px) {
  .stats-strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .stat-cell:nth-child(3) {
    border-inline-end: none;
  }

  .stat-cell:nth-child(n + 4) {
    border-top: 1px solid var(--site-border);
  }
}

@media (max-width: 600px) {
  .stats-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-cell {
    padding: var(--sp-4);
    border-inline-end: 1px solid var(--site-border);
    border-top: 1px solid var(--site-border);
  }

  .stat-cell:nth-child(-n + 2) {
    border-top: none;
  }

  .stat-cell:nth-child(even) {
    border-inline-end: none;
  }

  .stat-cell:last-child {
    grid-column: span 2;
    border-inline-end: none;
  }
}
</style>
