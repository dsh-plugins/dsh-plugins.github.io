<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Alert,
  Button,
  Card,
  EmptyState,
  ScrollShadow,
  SearchField,
  Skeleton,
  SkeletonLine,
  SkeletonShape,
  Tag,
  Timeline,
  TimelineItem,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconArrowUp,
  IconCalendar,
  IconClose,
  IconDown,
  IconRefresh,
  IconSync,
  IconUp,
  IconUserGroup,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { fetchNewsFeed, type NewsFeed, type NewsRelease } from '../api/news'
import { useI18n } from '../i18n'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import Reveal from '../components/ui/Reveal.vue'

const { t, lang } = useI18n()
const isZh = computed(() => lang.value === 'zh')

const feed = ref<NewsFeed>({ noticeHtml: '', releases: [] })
const loading = ref(true)
const error = ref('')
const query = ref('')
const activeCategory = ref('all')
const activeContributor = ref('')
const activeReleaseId = ref('')
const expandedIds = ref<Set<string>>(new Set())

const COLLAPSE_HTML_THRESHOLD = 2200
const INITIAL_EXPANDED_COUNT = 2
const MAX_VISIBLE_CONTRIBUTORS = 14
const expandedContributorsIds = ref<Set<string>>(new Set())

let observer: IntersectionObserver | null = null
const articleRefs = new Map<string, HTMLElement>()

const plainTextCache = computed(() => {
  const map = new Map<string, string>()
  for (const r of feed.value.releases) {
    const stripped = r.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase()
    map.set(r.id, stripped)
  }
  return map
})

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const r of feed.value.releases) {
    for (const c of r.categories) {
      counts.set(c, (counts.get(c) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }))
})

const filteredReleases = computed(() => {
  const raw = query.value.trim().toLowerCase()
  const needle = raw.startsWith('@') ? raw.slice(1) : raw
  const cat = activeCategory.value
  const contrib = activeContributor.value.toLowerCase()

  return feed.value.releases.filter((r) => {
    if (cat !== 'all' && !r.categories.includes(cat)) {
      return false
    }
    if (contrib && !r.contributors.some((c) => c.toLowerCase() === contrib)) {
      return false
    }
    if (!needle) {
      return true
    }
    if (r.version.toLowerCase().includes(needle)) return true
    if (r.title.toLowerCase().includes(needle)) return true
    if (r.date.toLowerCase().includes(needle)) return true
    if (r.summary?.toLowerCase().includes(needle)) return true
    if (r.categories.some((c) => c.toLowerCase().includes(needle))) return true
    if (r.contributors.some((c) => c.toLowerCase().includes(needle))) return true
    return plainTextCache.value.get(r.id)?.includes(needle) ?? false
  })
})

const hasActiveFilters = computed(
  () => query.value.trim().length > 0 || activeCategory.value !== 'all' || activeContributor.value.length > 0,
)

const fallbackNotice = computed(() =>
  isZh.value
    ? '该发布动态由人工整理与每小时自动同步共同维护，数据来源于 /api/news.md。'
    : 'This release feed combines curated notes and hourly automated sync from /api/news.md.',
)

function isPrerelease(version: string): boolean {
  return /(alpha|beta|rc|dev|next|canary)/i.test(version)
}

function isCollapsible(release: NewsRelease, index: number): boolean {
  return index >= INITIAL_EXPANDED_COUNT && release.html.length > COLLAPSE_HTML_THRESHOLD
}

function isCollapsed(release: NewsRelease, index: number): boolean {
  return isCollapsible(release, index) && !expandedIds.value.has(release.id)
}

function toggleExpand(id: string): void {
  const next = new Set(expandedIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  expandedIds.value = next
}

function visibleContributors(release: NewsRelease): string[] {
  if (expandedContributorsIds.value.has(release.id)) {
    return release.contributors
  }
  return release.contributors.slice(0, MAX_VISIBLE_CONTRIBUTORS)
}

function hiddenContributorsCount(release: NewsRelease): number {
  if (expandedContributorsIds.value.has(release.id)) return 0
  return Math.max(0, release.contributors.length - MAX_VISIBLE_CONTRIBUTORS)
}

function toggleContributors(id: string): void {
  const next = new Set(expandedContributorsIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  expandedContributorsIds.value = next
}

function toggleCategory(name: string): void {
  activeCategory.value = activeCategory.value === name ? 'all' : name
}

function toggleContributor(handle: string): void {
  activeContributor.value = activeContributor.value === handle ? '' : handle
}

function resetFilters(): void {
  query.value = ''
  activeCategory.value = 'all'
  activeContributor.value = ''
}

function setArticleRef(id: string, el: unknown): void {
  if (el instanceof HTMLElement) {
    articleRefs.set(id, el)
  } else {
    articleRefs.delete(id)
  }
}

function scrollToRelease(id: string): void {
  activeReleaseId.value = id
  const target = document.getElementById(`release-${id}`)
  if (!target) return
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function disconnectObserver(): void {
  if (observer) {
    observer.disconnect()
    observer = null
  }
}

function setupObserver(): void {
  disconnectObserver()
  if (typeof IntersectionObserver === 'undefined') return
  const list = filteredReleases.value
  if (list.length === 0) return

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      const firstId = visible[0]?.target.getAttribute('data-release-id')
      if (firstId) {
        activeReleaseId.value = firstId
      }
    },
    { rootMargin: '-96px 0px -65% 0px', threshold: 0.05 },
  )

  for (const r of list) {
    const el = articleRefs.get(r.id)
    if (el) observer.observe(el)
  }
}

async function loadFeed(): Promise<void> {
  loading.value = true
  error.value = ''
  try {
    const data = await fetchNewsFeed()
    feed.value = data
    activeReleaseId.value = data.releases[0]?.id ?? ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    loading.value = false
    await nextTick()
    setupObserver()
  }
}

watch(filteredReleases, async (nextList) => {
  if (!nextList.some((r) => r.id === activeReleaseId.value)) {
    activeReleaseId.value = nextList[0]?.id ?? ''
  }
  await nextTick()
  setupObserver()
})

function indexLabel(release: NewsRelease): string {
  return release.version ? `v${release.version.replace(/^v/i, '')}` : release.title
}

function indexDate(release: NewsRelease): string {
  return release.date || (isZh.value ? '未注明日期' : 'Undated')
}

onMounted(() => {
  void loadFeed()
})

onBeforeUnmount(() => {
  disconnectObserver()
})
</script>

<template>
  <main class="news-page">
    <div class="container-wide">
      <!-- ================= header ================= -->
      <Reveal>
        <header class="news-head">
          <div class="news-eyebrow-row">
            <p class="eyebrow">{{ t('news.eyebrow') }}</p>
            <div class="news-head-tags">
              <Tag v-if="!loading && !error" color="arcoblue" bordered size="medium" class="news-mono">
                {{ filteredReleases.length }}
                <template v-if="hasActiveFilters"> / {{ feed.releases.length }}</template>
                {{ t('news.releasesCount') }}
              </Tag>
              <Tag bordered size="medium" class="news-mono">
                <IconSync :size="12" class="news-tag-icon" />
                {{ t('news.sourceNote') }}
              </Tag>
            </div>
          </div>

          <h1 class="news-title">{{ t('news.title') }}</h1>
          <p class="news-lead">{{ t('news.lead') }}</p>

          <Alert type="warning" show-icon class="news-notice-alert">
            <div
              v-if="feed.noticeHtml"
              class="dsh-markdown news-notice"
              v-html="feed.noticeHtml"
            />
            <span v-else>{{ fallbackNotice }}</span>
          </Alert>
        </header>
      </Reveal>

      <!-- ================= search & filter bar ================= -->
      <Reveal :delay="70">
        <section class="news-controls" :aria-label="isZh ? '筛选发布记录' : 'Filter releases'">
          <div class="news-search-wrap">
            <SearchField
              v-model="query"
              :placeholder="t('news.searchPlaceholder')"
              :aria-label="t('news.searchPlaceholder')"
            />
          </div>

          <div class="news-filter-row">
            <div class="news-chips">
              <Tag
                checkable
                :checked="activeCategory === 'all'"
                :color="activeCategory === 'all' ? 'arcoblue' : undefined"
                bordered
                size="medium"
                class="news-cat-tag"
                @check="activeCategory = 'all'"
              >
                {{ t('news.allCategories') }}
              </Tag>
              <Tag
                v-for="cat in categories"
                :key="cat.name"
                checkable
                :checked="activeCategory === cat.name"
                :color="activeCategory === cat.name ? 'arcoblue' : undefined"
                bordered
                size="medium"
                class="news-cat-tag"
                @check="toggleCategory(cat.name)"
              >
                {{ cat.name }}
                <span class="news-cat-count">{{ cat.count }}</span>
              </Tag>
            </div>

            <div v-if="hasActiveFilters" class="news-active-actions">
              <Tag
                v-if="activeContributor"
                color="cyan"
                bordered
                closable
                size="medium"
                class="news-mono"
                @close="activeContributor = ''"
              >
                @{{ activeContributor }}
              </Tag>
              <Button variant="ghost" size="sm" @click="resetFilters">
                <IconClose :size="13" />
                <span>{{ t('market.resetFilters') }}</span>
              </Button>
            </div>
          </div>
        </section>
      </Reveal>

      <!-- ================= loading state ================= -->
      <div v-if="loading" class="news-layout news-skeleton-wrap" :aria-label="t('news.loading')">
        <aside class="news-sidebar">
          <div class="news-index-card">
            <Skeleton :loading="true" :animation="true">
              <SkeletonLine :rows="8" :line-height="18" :line-spacing="14" />
            </Skeleton>
          </div>
        </aside>
        <section class="news-feed">
          <Card v-for="n in 3" :key="n" variant="glass" :glass-opacity="0.72" class="news-card">
            <Skeleton :loading="true" :animation="true">
              <div class="news-skel-head">
                <SkeletonShape shape="square" size="small" />
                <SkeletonLine :rows="1" :widths="['42%']" :line-height="22" />
              </div>
              <SkeletonLine :rows="5" :line-height="14" :line-spacing="12" />
            </Skeleton>
          </Card>
        </section>
      </div>

      <!-- ================= error state ================= -->
      <Alert
        v-else-if="error"
        type="error"
        show-icon
        :title="t('news.error')"
        class="news-error-alert"
      >
        <p class="news-error-msg">{{ error }}</p>
        <div class="news-error-actions">
          <Button variant="primary" size="sm" @click="loadFeed">
            <IconRefresh :size="14" />
            <span>{{ t('news.retry') }}</span>
          </Button>
        </div>
      </Alert>

      <!-- ================= empty state ================= -->
      <div v-else-if="filteredReleases.length === 0" class="news-empty-wrap">
        <EmptyState :description="t('news.empty')" />
        <Button variant="outline" size="sm" @click="resetFilters">
          <IconClose :size="14" />
          <span>{{ t('market.resetFilters') }}</span>
        </Button>
      </div>

      <!-- ================= two-column release layout ================= -->
      <div v-else class="news-layout">
        <aside class="news-sidebar" :aria-label="isZh ? '版本索引目录' : 'Release index'">
          <div class="news-index-card">
            <div class="news-index-head">
              <span class="news-index-title">
                {{ isZh ? '版本索引' : 'Timeline' }}
              </span>
              <span class="news-index-count">{{ filteredReleases.length }}</span>
            </div>

            <ScrollShadow max-height="calc(100vh - 180px)">
              <Timeline class="news-timeline">
                <TimelineItem
                  v-for="release in filteredReleases"
                  :key="release.id"
                  :dot-color="
                    activeReleaseId === release.id
                      ? 'var(--site-cyan)'
                      : isPrerelease(release.version)
                        ? 'var(--site-amber)'
                        : 'var(--site-emerald)'
                  "
                >
                  <button
                    type="button"
                    class="news-index-btn"
                    :class="{ 'is-active': activeReleaseId === release.id }"
                    :aria-current="activeReleaseId === release.id ? 'true' : undefined"
                    @click="scrollToRelease(release.id)"
                  >
                    <span class="news-index-ver">{{ indexLabel(release) }}</span>
                    <span class="news-index-date">{{ indexDate(release) }}</span>
                  </button>
                </TimelineItem>
              </Timeline>
            </ScrollShadow>

            <div class="news-index-foot">
              <Button variant="ghost" size="sm" block @click="scrollToTop">
                <IconArrowUp :size="14" />
                <span>{{ isZh ? '回到顶部' : 'Back to top' }}</span>
              </Button>
            </div>
          </div>
        </aside>

        <section class="news-feed">
          <article
            v-for="(release, idx) in filteredReleases"
            :id="`release-${release.id}`"
            :key="release.id"
            :ref="(el) => setArticleRef(release.id, el)"
            :data-release-id="release.id"
            class="news-article"
          >
            <Card
              variant="glass"
              :glass-opacity="0.74"
              class="news-card spotlight-surface"
              @mousemove="onSpotlightMove($event)"
              @mouseleave="onSpotlightLeave"
            >
              <header class="news-card-head">
                <div class="news-card-meta">
                  <Tag
                    v-if="release.version"
                    :color="isPrerelease(release.version) ? 'orange' : 'green'"
                    bordered
                    size="small"
                    class="news-mono"
                  >
                    v{{ release.version.replace(/^v/i, '') }}
                  </Tag>
                  <span class="news-date">
                    <IconCalendar :size="13" />
                    <span>{{ indexDate(release) }}</span>
                  </span>
                </div>

                <h2 class="news-card-title">{{ release.title }}</h2>

                <div v-if="release.categories.length > 0" class="news-card-cats">
                  <Tag
                    v-for="cat in release.categories"
                    :key="cat"
                    size="small"
                    bordered
                    :color="activeCategory === cat ? 'arcoblue' : undefined"
                    class="news-mini-cat"
                    @click="toggleCategory(cat)"
                  >
                    {{ cat }}
                  </Tag>
                </div>
              </header>

              <div class="news-body-wrap" :class="{ 'is-collapsed': isCollapsed(release, idx) }">
                <div class="dsh-markdown news-body" v-html="release.html" />
                <div v-if="isCollapsed(release, idx)" class="news-fade-mask" aria-hidden="true"></div>
              </div>

              <div v-if="isCollapsible(release, idx)" class="news-expand-row">
                <Button
                  variant="ghost"
                  size="sm"
                  :aria-expanded="!isCollapsed(release, idx)"
                  @click="toggleExpand(release.id)"
                >
                  <IconUp v-if="!isCollapsed(release, idx)" :size="13" />
                  <IconDown v-else :size="13" />
                  <span>{{ isCollapsed(release, idx) ? t('news.expand') : t('news.collapse') }}</span>
                </Button>
              </div>

              <footer v-if="release.contributors.length > 0" class="news-card-foot">
                <span class="news-contrib-label">
                  <IconUserGroup :size="14" />
                  <span>{{ t('news.contributors') }}</span>
                </span>
                <div class="news-contrib-list">
                  <button
                    v-for="handle in visibleContributors(release)"
                    :key="handle"
                    type="button"
                    class="news-contrib-chip"
                    :class="{ 'is-active': activeContributor === handle }"
                    :aria-pressed="activeContributor === handle"
                    @click="toggleContributor(handle)"
                  >
                    @{{ handle }}
                  </button>
                  <button
                    v-if="hiddenContributorsCount(release) > 0"
                    type="button"
                    class="news-contrib-more"
                    @click="toggleContributors(release.id)"
                  >
                    +{{ hiddenContributorsCount(release) }}
                  </button>
                  <button
                    v-else-if="expandedContributorsIds.has(release.id) && release.contributors.length > MAX_VISIBLE_CONTRIBUTORS"
                    type="button"
                    class="news-contrib-more"
                    @click="toggleContributors(release.id)"
                  >
                    {{ t('news.collapse') }}
                  </button>
                </div>
              </footer>
            </Card>
          </article>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
.news-page {
  padding-top: calc(var(--nav-h) + var(--sp-7));
  padding-bottom: var(--sp-9);
}

/* ---------- header ---------- */

.news-head {
  margin-bottom: var(--sp-6);
}

.news-eyebrow-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-bottom: var(--sp-2);
}

.news-eyebrow-row .eyebrow {
  margin-bottom: 0;
}

.news-head-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}

.news-tag-icon {
  margin-inline-end: 5px;
  vertical-align: -1px;
}

.news-mono {
  font-family: var(--font-mono);
}

.news-title {
  font-family: var(--font-display);
  font-size: var(--fs-h1);
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--site-ink);
  margin-bottom: var(--sp-3);
}

.news-lead {
  max-width: 68ch;
  color: var(--site-ink-2);
  font-size: calc(var(--fs-body) + 1px);
  margin-bottom: var(--sp-5);
}

.news-notice-alert {
  border-radius: var(--r-md);
}

.news-notice {
  font-size: var(--fs-sm);
  color: var(--site-ink);
}

.news-notice :deep(.markdown-alert) {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
}

.news-notice :deep(.markdown-alert-title) {
  display: none;
}

.news-notice :deep(p) {
  margin-block: 4px;
}

.news-notice :deep(blockquote) {
  margin: 6px 0 0;
  padding: 0 0 0 12px;
  border-inline-start: 2px solid color-mix(in srgb, var(--site-amber) 48%, transparent);
  color: var(--site-ink-2);
  font-size: var(--fs-xs);
}

/* ---------- search & filter controls ---------- */

.news-controls {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  margin-bottom: var(--sp-6);
  padding: var(--sp-4) var(--sp-5);
  border-radius: var(--r-lg);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
}

.news-search-wrap {
  max-width: 520px;
  width: 100%;
}

.news-search-wrap :deep(input[type='search']::-webkit-search-decoration),
.news-search-wrap :deep(input[type='search']::-webkit-search-cancel-button),
.news-search-wrap :deep(input[type='search']::-webkit-search-results-button),
.news-search-wrap :deep(input[type='search']::-webkit-search-results-decoration) {
  display: none;
  -webkit-appearance: none;
  appearance: none;
}

.news-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
}

.news-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}

.news-cat-tag {
  cursor: pointer;
  user-select: none;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.news-cat-count {
  margin-inline-start: 6px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  opacity: 0.72;
}

.news-active-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}

/* ---------- states ---------- */

.news-error-alert {
  border-radius: var(--r-md);
}

.news-error-msg {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-2);
  margin-top: 4px;
}

.news-error-actions {
  margin-top: var(--sp-3);
}

.news-empty-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: var(--sp-4);
  padding-block: var(--sp-8);
  padding-inline: var(--sp-4);
  border-radius: var(--r-lg);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
}

.news-empty-wrap :deep(.arco-empty) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.news-empty-wrap :deep(.arco-empty-description) {
  text-align: center;
}

.news-skel-head {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  margin-bottom: var(--sp-4);
}

/* ---------- two-column layout ---------- */

.news-layout {
  display: grid;
  grid-template-columns: 268px minmax(0, 1fr);
  gap: var(--sp-6);
  align-items: start;
}

.news-sidebar {
  position: sticky;
  top: calc(var(--nav-h) + 20px);
}

.news-index-card {
  border-radius: var(--r-lg);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
  padding: var(--sp-4);
}

.news-index-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--sp-3);
  margin-bottom: var(--sp-3);
  border-bottom: 1px solid var(--separator);
}

.news-index-title {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--site-ink-2);
}

.news-index-count {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--site-ink-3);
}

.news-timeline {
  padding-inline-end: 8px;
}

.news-timeline :deep(.arco-timeline-item) {
  padding-bottom: 10px;
}

.news-timeline :deep(.arco-timeline-item-content) {
  margin-top: -3px;
}

.news-index-btn {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 5px 8px;
  border-radius: var(--r-xs);
  text-align: start;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.news-index-btn:hover {
  background: var(--surface-secondary);
}

.news-index-btn.is-active {
  background: var(--accent-soft);
}

.news-index-ver {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--site-ink);
  line-height: 1.3;
  word-break: break-word;
}

.news-index-btn.is-active .news-index-ver {
  color: var(--accent-soft-foreground);
}

.news-index-date {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--site-ink-3);
}

.news-index-foot {
  margin-top: var(--sp-3);
  padding-top: var(--sp-3);
  border-top: 1px solid var(--separator);
}

/* ---------- release cards ---------- */

.news-feed {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  min-width: 0;
}

.news-article {
  scroll-margin-top: calc(var(--nav-h) + 24px);
}

.news-card {
  border-radius: var(--r-lg);
}

.news-card :deep(.arco-card-body) {
  padding: var(--sp-5) var(--sp-6);
}

.news-card-head {
  padding-bottom: var(--sp-4);
  margin-bottom: var(--sp-4);
  border-bottom: 1px solid var(--separator);
}

.news-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
  margin-bottom: var(--sp-2);
}

.news-date {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
}

.news-card-title {
  font-family: var(--font-display);
  font-size: calc(var(--fs-h3) + 0.08rem);
  font-weight: 700;
  color: var(--site-ink);
  line-height: 1.3;
}

.news-card-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: var(--sp-3);
}

.news-mini-cat {
  cursor: pointer;
}

/* ---------- markdown body & collapse ---------- */

.news-body-wrap {
  position: relative;
}

.news-body-wrap.is-collapsed {
  max-height: 360px;
  overflow: hidden;
}

.news-fade-mask {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  height: 92px;
  pointer-events: none;
  background: linear-gradient(180deg, transparent, var(--surface) 92%);
}

.news-body {
  font-size: var(--fs-sm);
  line-height: 1.72;
}

.news-body :deep(h4:first-child) {
  margin-top: 0;
}

.news-body :deep(mark) {
  display: inline-block;
  padding: 4px 10px;
  border-radius: var(--r-xs);
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
  border: 1px solid color-mix(in srgb, var(--site-amber) 28%, transparent);
  font-weight: 500;
}

.news-expand-row {
  display: flex;
  justify-content: center;
  margin-top: var(--sp-3);
  padding-top: var(--sp-2);
}

/* ---------- contributors footer ---------- */

.news-card-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
  margin-top: var(--sp-5);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--separator);
}

.news-contrib-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--site-ink-3);
  flex: none;
}

.news-contrib-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.news-contrib-chip,
.news-contrib-more {
  padding: 2px 8px;
  border-radius: var(--r-xs);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--site-ink-2);
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  transition:
    color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.news-contrib-chip:hover,
.news-contrib-more:hover {
  color: var(--site-ink);
  border-color: var(--spotlight-border);
}

.news-contrib-chip.is-active {
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
  border-color: color-mix(in srgb, var(--site-cobalt) 40%, transparent);
}

/* ---------- responsive ---------- */

@media (max-width: 960px) {
  .news-layout {
    grid-template-columns: 1fr;
  }

  .news-sidebar {
    position: static;
  }

  .news-index-card :deep(.arco-scrollbar-container) {
    max-height: 240px !important;
  }
}

@media (max-width: 640px) {
  .news-controls {
    padding: var(--sp-4);
  }

  .news-card :deep(.arco-card-body) {
    padding: var(--sp-4);
  }
}
</style>
