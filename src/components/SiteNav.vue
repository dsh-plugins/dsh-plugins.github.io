<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Badge,
  Button,
  Divider,
  Doption,
  Drawer,
  Dropdown,
  Kbd,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconDown,
  IconGithub,
  IconLaunch,
  IconMenu,
  IconMoonFill,
  IconSearch,
  IconSunFill,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { useI18n } from '../i18n'
import { useTheme } from '../composables/useTheme'
import { useCatalog } from '../composables/useCatalog'
import { useUiOverlays } from '../composables/useUiOverlays'
import LogoMark from './ui/LogoMark.vue'

const GITHUB_URL = 'https://github.com/dsh-plugins'
const JOIN_URL =
  'https://github.com/dsh-plugins/.github/issues/new?template=%E5%8A%A0%E5%85%A5%E6%88%91%E4%BB%AC.yml'

const homeSections = [
  { key: 'plugins', target: 'plugins' },
  { key: 'features', target: 'features' },
  { key: 'install', target: 'install' },
  { key: 'ecosystem', target: 'ecosystem' },
  { key: 'about', target: 'about' },
] as const

const { d, lang, toggle: toggleLang } = useI18n()
const { isDark, toggleTheme } = useTheme()
const { stats } = useCatalog()
const { openPalette } = useUiOverlays()
const route = useRoute()
const router = useRouter()

const scrolled = ref(false)
const menuOpen = ref(false)

const isMac = computed(() => (
  typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)
))
const shortcutKeys = computed(() => (isMac.value ? ['⌘', 'K'] : ['Ctrl', 'K']))
const homeLabel = computed(() => (lang.value === 'zh' ? '首页' : 'Home'))
const sectionsLabel = computed(() => (lang.value === 'zh' ? '导览' : 'Sections'))
const searchBtnLabel = computed(() => (lang.value === 'zh' ? '搜索' : 'Search'))
const themeTooltip = computed(() => (
  isDark.value ? d.value.theme.switchToLight : d.value.theme.switchToDark
))

function onScroll() {
  scrolled.value = window.scrollY > 12
}

function goToSection(target: string) {
  menuOpen.value = false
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

function onSelectSection(value: string | number | Record<string, unknown> | undefined) {
  if (typeof value === 'string') {
    goToSection(value)
  }
}

function navigate(path: string) {
  menuOpen.value = false
  void router.push(path)
}

function openSearchFromDrawer() {
  menuOpen.value = false
  openPalette()
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header class="site-nav" :class="{ 'site-nav--scrolled': scrolled }">
    <div class="site-nav__inner container-wide">
      <RouterLink class="site-nav__brand" to="/" aria-label="dsh-plugins home">
        <LogoMark :size="28" />
        <span class="site-nav__brand-name">dsh-plugins</span>
      </RouterLink>

      <nav class="site-nav__links" aria-label="Primary">
        <RouterLink
          to="/"
          class="site-nav__link"
          :class="{ 'site-nav__link--active': route.path === '/' }"
        >
          {{ homeLabel }}
        </RouterLink>

        <RouterLink
          to="/plugins"
          class="site-nav__link site-nav__link--badge"
          :class="{ 'site-nav__link--active': route.path === '/plugins' }"
        >
          <span>{{ d.nav.market }}</span>
          <Badge
            v-if="stats.totalPlugins > 0"
            class="site-nav__badge"
            :count="stats.totalPlugins"
            :max="999"
          />
        </RouterLink>

        <RouterLink
          to="/launcher"
          class="site-nav__link"
          :class="{ 'site-nav__link--active': route.path === '/launcher' }"
        >
          {{ d.nav.launcher }}
        </RouterLink>

        <RouterLink
          to="/news"
          class="site-nav__link"
          :class="{ 'site-nav__link--active': route.path === '/news' }"
        >
          {{ d.nav.news }}
        </RouterLink>

        <Dropdown trigger="click" position="bottom" @select="onSelectSection">
          <button type="button" class="site-nav__link site-nav__dropdown-btn">
            <span>{{ sectionsLabel }}</span>
            <IconDown class="site-nav__caret" />
          </button>
          <template #content>
            <Doption
              v-for="item in homeSections"
              :key="item.key"
              :value="item.target"
            >
              {{ d.nav[item.key] }}
            </Doption>
          </template>
        </Dropdown>
      </nav>

      <div class="site-nav__actions">
        <Button
          class="site-nav__search-btn"
          variant="outline"
          size="sm"
          :aria-label="d.nav.search"
          @click="openPalette"
        >
          <IconSearch class="site-nav__action-icon" />
          <span class="site-nav__search-label">{{ searchBtnLabel }}</span>
          <Kbd class="site-nav__kbd" :keys="shortcutKeys" />
        </Button>

        <Button
          class="site-nav__icon-btn"
          variant="ghost"
          size="sm"
          :icon-only="true"
          :title="themeTooltip"
          :aria-label="themeTooltip"
          @click="toggleTheme"
        >
          <IconSunFill v-if="isDark" class="site-nav__action-icon" />
          <IconMoonFill v-else class="site-nav__action-icon" />
        </Button>

        <Button
          class="site-nav__lang-btn"
          variant="ghost"
          size="sm"
          :title="d.nav.langTitle"
          :aria-label="d.nav.langTitle"
          @click="toggleLang"
        >
          {{ d.nav.lang }}
        </Button>

        <Button
          class="site-nav__icon-btn site-nav__github-btn"
          variant="ghost"
          size="sm"
          :icon-only="true"
          :href="GITHUB_URL"
          target="_blank"
          rel="noopener"
          :title="d.nav.github"
          :aria-label="d.nav.github"
        >
          <IconGithub class="site-nav__action-icon" />
        </Button>

        <Button
          class="site-nav__join-btn"
          variant="secondary"
          size="sm"
          :href="JOIN_URL"
          target="_blank"
          rel="noopener"
        >
          <span>{{ d.nav.join }}</span>
          <IconLaunch class="site-nav__launch-icon" />
        </Button>

        <Button
          class="site-nav__menu-btn"
          variant="ghost"
          size="sm"
          :icon-only="true"
          :aria-expanded="menuOpen"
          aria-label="Menu"
          @click="menuOpen = true"
        >
          <IconMenu class="site-nav__menu-icon" />
        </Button>
      </div>
    </div>

    <Drawer
      v-model:visible="menuOpen"
      placement="right"
      :width="300"
      :footer="false"
      :scroll-gutter="true"
      title="dsh-plugins"
      label="Navigation"
    >
      <div class="mobile-nav">
        <div class="mobile-nav__group">
          <button
            type="button"
            class="mobile-nav__item"
            :class="{ 'mobile-nav__item--active': route.path === '/' }"
            @click="navigate('/')"
          >
            <span>{{ homeLabel }}</span>
          </button>
          <button
            type="button"
            class="mobile-nav__item"
            :class="{ 'mobile-nav__item--active': route.path === '/plugins' }"
            @click="navigate('/plugins')"
          >
            <span>{{ d.nav.market }}</span>
            <Badge
              v-if="stats.totalPlugins > 0"
              class="site-nav__badge"
              :count="stats.totalPlugins"
              :max="999"
            />
          </button>
          <button
            type="button"
            class="mobile-nav__item"
            :class="{ 'mobile-nav__item--active': route.path === '/launcher' }"
            @click="navigate('/launcher')"
          >
            <span>{{ d.nav.launcher }}</span>
          </button>
          <button
            type="button"
            class="mobile-nav__item"
            :class="{ 'mobile-nav__item--active': route.path === '/news' }"
            @click="navigate('/news')"
          >
            <span>{{ d.nav.news }}</span>
          </button>
        </div>

        <Divider />

        <div class="mobile-nav__label">{{ sectionsLabel }}</div>
        <div class="mobile-nav__group">
          <button
            v-for="item in homeSections"
            :key="item.key"
            type="button"
            class="mobile-nav__item mobile-nav__item--sub"
            @click="goToSection(item.target)"
          >
            <span>{{ d.nav[item.key] }}</span>
          </button>
        </div>

        <Divider />

        <div class="mobile-nav__controls">
          <Button variant="outline" size="sm" block @click="openSearchFromDrawer">
            <IconSearch class="site-nav__action-icon" />
            <span>{{ d.nav.search }}</span>
          </Button>
          <div class="mobile-nav__toggles">
            <Button variant="secondary" size="sm" block @click="toggleTheme">
              <IconSunFill v-if="isDark" class="site-nav__action-icon" />
              <IconMoonFill v-else class="site-nav__action-icon" />
              <span>{{ isDark ? d.theme.light : d.theme.dark }}</span>
            </Button>
            <Button variant="secondary" size="sm" @click="toggleLang">
              {{ d.nav.lang }}
            </Button>
          </div>
          <Button
            variant="primary"
            size="sm"
            block
            :href="JOIN_URL"
            target="_blank"
            rel="noopener"
          >
            <span>{{ d.nav.join }}</span>
            <IconLaunch class="site-nav__launch-icon" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            block
            :href="GITHUB_URL"
            target="_blank"
            rel="noopener"
          >
            <IconGithub class="site-nav__action-icon" />
            <span>{{ d.nav.github }}</span>
          </Button>
        </div>
      </div>
    </Drawer>
  </header>
</template>

<style scoped>
.site-nav {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 60;
  height: var(--nav-h);
  border-bottom: 1px solid transparent;
  background: transparent;
  transition:
    background-color var(--dur-med) var(--ease-out),
    border-color var(--dur-med) var(--ease-out),
    box-shadow var(--dur-med) var(--ease-out),
    backdrop-filter var(--dur-med) var(--ease-out);
}

.site-nav--scrolled {
  background: var(--site-glass-strong);
  border-bottom-color: var(--site-border);
  box-shadow: 0 10px 30px -22px rgb(0 0 0 / 0.55);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  backdrop-filter: blur(20px) saturate(140%);
}

.site-nav__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
}

.site-nav__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
  border-radius: var(--r-sm);
  padding: 2px 4px 2px 0;
}

.site-nav__brand-name {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 0.96rem;
  letter-spacing: -0.02em;
  color: var(--site-ink);
  white-space: nowrap;
}

.site-nav__links {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: var(--r-full);
  border: 1px solid var(--site-border);
  background: var(--site-glass);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.site-nav__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding-inline: 12px;
  border-radius: var(--r-full);
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--site-ink-2);
  white-space: nowrap;
  transition:
    color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.site-nav__link:hover {
  color: var(--site-ink);
  background: var(--surface-secondary);
}

.site-nav__link--active {
  color: var(--site-ink);
  background: var(--accent-soft);
}

.site-nav__link--badge {
  padding-inline-end: 8px;
}

.site-nav__badge :deep(.arco-badge-number) {
  position: static;
  transform: none;
  height: 18px;
  min-width: 24px;
  padding-inline: 6px;
  line-height: 18px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  border-radius: var(--r-full);
  box-shadow: none;
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border: 1px solid color-mix(in srgb, var(--site-cobalt) 28%, transparent);
}

.site-nav__dropdown-btn {
  cursor: pointer;
}

.site-nav__caret {
  font-size: 12px;
  opacity: 0.72;
}

.site-nav__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.site-nav__search-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  flex: none;
  padding-inline: 12px 8px;
  border-radius: var(--r-full);
  background: var(--site-glass);
  border-color: var(--site-border);
  color: var(--site-ink-2);
}

.site-nav__search-btn:hover {
  color: var(--site-ink);
  border-color: var(--site-border-strong);
}

.site-nav__search-label {
  font-size: var(--fs-xs);
  white-space: nowrap;
}

.site-nav__kbd {
  font-size: 11px;
}

.site-nav__action-icon {
  font-size: 15px;
  flex: none;
}

.site-nav__launch-icon {
  font-size: 12px;
  flex: none;
}

.site-nav__lang-btn {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  min-width: 42px;
}

.site-nav__join-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.site-nav__menu-btn {
  display: none;
}

.site-nav__menu-icon {
  font-size: 18px;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.mobile-nav__label {
  padding-inline: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--site-ink-3);
}

.mobile-nav__group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mobile-nav__item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--r-sm);
  text-align: left;
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--site-ink);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.mobile-nav__item:hover {
  background: var(--surface-secondary);
}

.mobile-nav__item--active {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
}

.mobile-nav__item--sub {
  color: var(--site-ink-2);
}

.mobile-nav__controls {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.mobile-nav__toggles {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--sp-2);
}

@media (max-width: 1220px) {
  .site-nav__search-label {
    display: none;
  }

  .site-nav__join-btn {
    display: none;
  }
}

@media (max-width: 960px) {
  .site-nav__links {
    display: none;
  }

  .site-nav__github-btn {
    display: none;
  }

  .site-nav__menu-btn {
    display: inline-flex;
  }
}

@media (max-width: 520px) {
  .site-nav__kbd {
    display: none;
  }
}
</style>
