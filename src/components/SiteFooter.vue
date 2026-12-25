<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Tag } from '@dsh-plugin/dsh-ui-components-vue'
import { IconLaunch } from '@dsh-plugin/dsh-ui-components-vue/icons'
import { useI18n } from '../i18n'
import { flagshipPlugins } from '../data/plugins'
import LogoMark from './ui/LogoMark.vue'

const { d, lang } = useI18n()
const route = useRoute()
const router = useRouter()

const homeSections = [
  { key: 'plugins', target: 'plugins' },
  { key: 'features', target: 'features' },
  { key: 'install', target: 'install' },
  { key: 'about', target: 'about' },
] as const

const externalLinks = [
  { key: 'github', href: 'https://github.com/dsh-plugins' },
  { key: 'docs', href: 'https://deepseek-harness.github.io/deepseek-harness/' },
  { key: 'awesome', href: 'https://github.com/awesome-dsh-plugin/awesome-dsh-plugin' },
  { key: 'npm', href: 'https://www.npmjs.com/org/dsh-plugin' },
] as const

const homeLabel = computed(() => (lang.value === 'zh' ? '首页' : 'Home'))

const licenseSummary = computed(() => {
  const counts = new Map<string, number>()
  for (const item of flagshipPlugins) {
    counts.set(item.license, (counts.get(item.license) ?? 0) + 1)
  }
  const colorMap: Record<string, string> = {
    MIT: 'arcoblue',
    'LGPL-3.0': 'cyan',
    'BSD-3-Clause': 'green',
    'GPL-3.0': 'orange',
  }
  return [...counts.entries()].map(([license, count]) => ({
    license,
    count,
    color: colorMap[license] ?? 'gray',
  }))
})

function goToSection(target: string) {
  const scroll = () => {
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
  }
  if (route.path === '/') {
    scroll()
  } else {
    void router.push('/').then(() => {
      requestAnimationFrame(() => requestAnimationFrame(scroll))
    })
  }
}

function goTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner container-wide">
      <div class="site-footer__brand">
        <button type="button" class="site-footer__logo" @click="goTop">
          <LogoMark :size="30" />
          <span class="site-footer__name">dsh-plugins</span>
        </button>
        <p class="site-footer__tagline">{{ d.footer.tagline }}</p>
        <div class="site-footer__legal">
          <span class="site-footer__legal-label">{{ d.footer.colLegal }}</span>
          <div class="site-footer__licenses">
            <Tag
              v-for="item in licenseSummary"
              :key="item.license"
              class="site-footer__license-tag"
              :color="item.color"
              size="small"
              bordered
            >
              {{ item.license }} · {{ item.count }}
            </Tag>
          </div>
        </div>
      </div>

      <nav class="site-footer__col" :aria-label="d.footer.colNav">
        <h4 class="site-footer__heading">{{ d.footer.colNav }}</h4>
        <RouterLink to="/" class="site-footer__link">{{ homeLabel }}</RouterLink>
        <RouterLink to="/plugins" class="site-footer__link">{{ d.nav.market }}</RouterLink>
        <RouterLink to="/launcher" class="site-footer__link">{{ d.nav.launcher }}</RouterLink>
        <RouterLink to="/news" class="site-footer__link">{{ d.nav.news }}</RouterLink>
        <div class="site-footer__sublinks">
          <button
            v-for="item in homeSections"
            :key="item.key"
            type="button"
            class="site-footer__sublink"
            @click="goToSection(item.target)"
          >
            {{ d.nav[item.key] }}
          </button>
        </div>
      </nav>

      <nav class="site-footer__col" :aria-label="d.footer.colLinks">
        <h4 class="site-footer__heading">{{ d.footer.colLinks }}</h4>
        <a
          v-for="item in externalLinks"
          :key="item.key"
          class="site-footer__link site-footer__link--ext"
          :href="item.href"
          target="_blank"
          rel="noopener"
        >
          <span>{{ d.footer[item.key] }}</span>
          <IconLaunch class="site-footer__ext-icon" />
        </a>
      </nav>
    </div>

    <div class="site-footer__bottom container-wide">
      <span class="site-footer__rights">{{ d.footer.rights }}</span>
      <span class="site-footer__disclaimer">{{ d.footer.disclaimer }}</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: auto;
  border-top: 1px solid var(--site-border);
  background: var(--site-glass);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
}

.site-footer__inner {
  display: grid;
  grid-template-columns: 1.45fr 1fr 1fr;
  gap: var(--sp-8);
  padding-block: var(--sp-8) var(--sp-7);
}

.site-footer__logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.site-footer__name {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: -0.02em;
  color: var(--site-ink);
}

.site-footer__tagline {
  margin-top: var(--sp-3);
  color: var(--site-ink-2);
  font-size: var(--fs-sm);
}

.site-footer__legal {
  margin-top: var(--sp-5);
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.site-footer__legal-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--site-ink-3);
}

.site-footer__licenses {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.site-footer__license-tag {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.site-footer__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 2px;
}

.site-footer__heading {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--site-ink-3);
  margin-bottom: var(--sp-1);
}

.site-footer__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
  width: fit-content;
  transition:
    color var(--dur-fast) var(--ease-out),
    transform var(--dur-fast) var(--ease-out);
}

.site-footer__link:hover {
  color: var(--site-ink);
  transform: translateX(2px);
}

.site-footer__ext-icon {
  font-size: 12px;
  color: var(--site-ink-3);
}

.site-footer__sublinks {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px dashed var(--site-border);
}

.site-footer__sublink {
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  transition: color var(--dur-fast) var(--ease-out);
}

.site-footer__sublink:hover {
  color: var(--site-cyan);
}

.site-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding-block: var(--sp-4);
  border-top: 1px solid var(--site-border);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
}

.site-footer__rights {
  font-family: var(--font-mono);
}

@media (max-width: 780px) {
  .site-footer__inner {
    grid-template-columns: 1fr;
    gap: var(--sp-6);
    padding-block: var(--sp-7) var(--sp-6);
  }

  .site-footer__bottom {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
