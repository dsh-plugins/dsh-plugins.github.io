<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Button, Card } from '@dsh-plugin/dsh-ui-components-vue'
import { IconApps, IconBug, IconGithub } from '@dsh-plugin/dsh-ui-components-vue/icons'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import { useI18n } from '../i18n'
import DivingBuddy from './ui/DivingBuddy.vue'
import Reveal from './ui/Reveal.vue'

const { t } = useI18n()
const router = useRouter()
</script>

<template>
  <section class="section cta">
    <div class="container">
      <Reveal>
        <Card
          variant="glass"
          tight
          class="spotlight-surface cta-card"
          @mousemove="(e: MouseEvent) => onSpotlightMove(e, { tilt: true, maxTilt: 2 })"
          @mouseleave="onSpotlightLeave"
        >
          <div class="cta-scrim" aria-hidden="true"></div>
          <div class="cta-inner">
            <div class="cta-buddy">
              <DivingBuddy :size="72" interactive />
            </div>
            <h2 class="cta-title">{{ t('cta.title') }}</h2>
            <p class="cta-sub">{{ t('cta.sub') }}</p>
            <div class="cta-actions">
              <Button variant="primary" size="lg" @click="router.push('/plugins')">
                <template #icon>
                  <IconApps :size="16" />
                </template>
                {{ t('cta.btnMarket') }}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                href="https://github.com/dsh-plugins"
                target="_blank"
                rel="noopener"
              >
                <template #icon>
                  <IconGithub :size="16" />
                </template>
                {{ t('cta.btnGithub') }}
              </Button>
              <Button
                variant="outline"
                size="lg"
                class="cta-outline-btn"
                href="https://github.com/dsh-plugins/dsh-plugins.github.io/issues/new"
                target="_blank"
                rel="noopener"
              >
                <template #icon>
                  <IconBug :size="16" />
                </template>
                {{ t('cta.btnIssue') }}
              </Button>
            </div>
          </div>
        </Card>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.cta {
  padding-top: var(--sp-4);
}

.cta-card {
  position: relative;
  border-radius: var(--r-xl);
  overflow: hidden;
  border: 1px solid var(--site-border-strong);
  background: url('/images/cta-bg.jpg') center / cover no-repeat;
}

.cta-card :deep(.arco-card-body) {
  padding: 0;
}

.cta-scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(40rem 18rem at 50% 0%, rgb(47 116 255 / 0.24), transparent 72%),
    radial-gradient(36rem 16rem at 80% 100%, rgb(20 210 224 / 0.14), transparent 70%),
    linear-gradient(145deg, rgb(6 9 15 / 0.88), rgb(10 16 27 / 0.84));
  pointer-events: none;
}

.cta-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--sp-9) var(--sp-6);
}

.cta-buddy {
  display: grid;
  place-items: center;
  margin-bottom: var(--sp-5);
  padding: 12px;
  border-radius: var(--r-full);
  background: rgb(13 19 31 / 0.72);
  border: 1px solid rgb(148 163 184 / 0.24);
}

.cta-title {
  font-size: var(--fs-h1);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #f0f4fa;
  max-width: 24ch;
}

.cta-sub {
  max-width: 54ch;
  margin-top: var(--sp-4);
  font-size: var(--fs-body);
  color: #cbd5e1;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--sp-3);
  margin-top: var(--sp-7);
}

.cta-actions :deep(.cta-outline-btn[data-variant='outline']) {
  --button-fg: #f0f4fa;
  --button-bg: rgb(13 19 31 / 0.54);
  --button-bg-hover: rgb(19 27 43 / 0.8);
  color: #f0f4fa;
  border-color: rgb(240 244 250 / 0.34);
  background: rgb(13 19 31 / 0.54);
}

.cta-actions :deep(.cta-outline-btn[data-variant='outline']:hover) {
  border-color: rgb(20 210 224 / 0.62);
  background: rgb(19 27 43 / 0.8);
}

@media (max-width: 640px) {
  .cta-inner {
    padding: var(--sp-8) var(--sp-4);
  }
}
</style>
