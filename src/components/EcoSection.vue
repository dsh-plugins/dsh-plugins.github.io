<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink } from 'vue-router'
import { Card } from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconArrowRight,
  IconBook,
  IconCompass,
  IconGithub,
  IconLayers,
  IconNotification,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useI18n } from '../i18n'
import Reveal from './ui/Reveal.vue'

const { t, d } = useI18n()

const cardIcons: Component[] = [IconBook, IconGithub, IconLayers, IconCompass]
const tones = ['cobalt', 'cyan', 'emerald', 'amber'] as const
</script>

<template>
  <section id="ecosystem" class="section eco">
    <div class="container">
      <Reveal>
        <div class="section-head section-head--center">
          <p class="eyebrow">{{ t('ecosystem.eyebrow') }}</p>
          <h2 class="section-title">{{ t('ecosystem.title') }}</h2>
          <p class="section-lead">{{ t('ecosystem.lead') }}</p>
        </div>
      </Reveal>

      <div class="eco-grid">
        <Reveal v-for="(c, i) in d.ecosystem.cards" :key="c.title" :delay="i * 75">
          <a
            :href="c.href"
            target="_blank"
            rel="noopener"
            class="eco-link-wrap"
          >
            <Card
              variant="glass"
              tight
              class="spotlight-surface eco-card"
              @mousemove="onSpotlightMove"
              @mouseleave="onSpotlightLeave"
            >
              <div class="eco-body">
                <span class="eco-icon" :class="`eco-icon--${tones[i % tones.length]}`" aria-hidden="true">
                  <component :is="cardIcons[i % cardIcons.length]" :size="18" />
                </span>
                <h3 class="eco-title">{{ c.title }}</h3>
                <p class="eco-desc">{{ c.desc }}</p>
                <span class="eco-cta">
                  {{ c.link }}
                  <IconArrowRight :size="13" />
                </span>
              </div>
            </Card>
          </a>
        </Reveal>
      </div>

      <Reveal :delay="240">
        <div class="eco-news-bar">
          <span class="eco-news-copy">
            <IconNotification :size="16" class="eco-news-icon" />
            <span>{{ t('news.lead') }}</span>
          </span>
          <RouterLink to="/news" class="eco-news-link">
            <span>{{ t('nav.news') }} · {{ t('news.title') }}</span>
            <IconArrowRight :size="14" />
          </RouterLink>
        </div>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.eco {
  border-top: 1px solid var(--site-border);
}

.eco-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-5);
}

.eco-link-wrap {
  display: block;
  height: 100%;
}

.eco-card {
  height: 100%;
  border-radius: var(--r-lg);
}

.eco-card :deep(.arco-card-body) {
  height: 100%;
  padding: var(--sp-6);
}

.eco-body {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.eco-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: var(--r-md);
  margin-bottom: var(--sp-4);
  border: 1px solid transparent;
}

.eco-icon--cobalt {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 28%, transparent);
}

.eco-icon--cyan {
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border-color: color-mix(in srgb, var(--site-cyan) 28%, transparent);
}

.eco-icon--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--site-emerald) 28%, transparent);
}

.eco-icon--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
  border-color: color-mix(in srgb, var(--site-amber) 30%, transparent);
}

.eco-title {
  font-size: var(--fs-h3);
  font-weight: 600;
  color: var(--site-ink);
}

.eco-desc {
  margin-top: var(--sp-2);
  font-size: var(--fs-sm);
  line-height: 1.65;
  color: var(--site-ink-2);
  flex: 1;
}

.eco-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: var(--sp-5);
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--site-cyan);
  transition: gap var(--dur-fast) var(--ease-out);
}

.eco-link-wrap:hover .eco-cta {
  gap: 10px;
}

.eco-news-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  margin-top: var(--sp-5);
  padding: var(--sp-4) var(--sp-5);
  border-radius: var(--r-md);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
}

.eco-news-copy {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
}

.eco-news-icon {
  color: var(--site-cyan);
  flex: none;
}

.eco-news-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--site-cobalt);
  white-space: nowrap;
}

.eco-news-link:hover {
  color: var(--site-cyan);
}

@media (max-width: 760px) {
  .eco-grid {
    grid-template-columns: 1fr;
  }
}
</style>
