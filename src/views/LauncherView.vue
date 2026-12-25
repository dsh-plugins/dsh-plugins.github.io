<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import {
  Alert,
  Button,
  Card,
  Image,
  Step,
  Steps,
  TabPane,
  Tabs,
  Tag,
  Tooltip,
} from '@dsh-plugin/dsh-ui-components-vue'
import {
  IconApps,
  IconArrowLeft,
  IconCheckCircle,
  IconCodeBlock,
  IconDesktop,
  IconDownload,
  IconEdit,
  IconFile,
  IconFilter,
  IconFolder,
  IconGithub,
  IconHome,
  IconInfoCircle,
  IconLaunch,
  IconSafe,
  IconSearch,
  IconStorage,
  IconSwap,
  IconThunderbolt,
} from '@dsh-plugin/dsh-ui-components-vue/icons'
import { useI18n } from '../i18n'
import { useTheme } from '../composables/useTheme'
import { onSpotlightLeave, onSpotlightMove } from '../composables/useSpotlight'
import CopyButton from '../components/ui/CopyButton.vue'
import Reveal from '../components/ui/Reveal.vue'

interface TreeNode {
  label: string
  meta?: string
  depth: number
  kind: 'root' | 'dir' | 'file' | 'instance'
  scope: 'shared' | 'adopted' | 'isolated' | 'env' | 'neutral'
}

interface HomeModeMeta {
  key: 'reuse' | 'adopt' | 'isolated'
  tone: 'emerald' | 'amber' | 'cyan'
  boundaryLabel: string
  pathPattern: string
  useCase: string
  sharedItems: string
  isolatedItems: string
  nodes: TreeNode[]
}

const { d, lang } = useI18n()
const { isDark } = useTheme()

const REPO = 'https://github.com/dsh-plugins/dsh-launcher'
const RELEASES = `${REPO}/releases`
const CMD_INSTALL = 'pnpm install'
const CMD_BUILD = 'pnpm tauri build'
const CMD_ALL = `${CMD_INSTALL} && ${CMD_BUILD}`

const lp = computed(() => d.value.launcher)
const isZh = computed(() => lang.value === 'zh')

const activeModeKey = ref<'reuse' | 'adopt' | 'isolated'>('reuse')
const activeStep = ref(1)

const iconMap: Record<string, Component> = {
  storage: IconStorage,
  apps: IconApps,
  thunder: IconThunderbolt,
  edit: IconEdit,
  search: IconSearch,
  filter: IconFilter,
  desktop: IconDesktop,
  check: IconCheckCircle,
  swap: IconSwap,
  safe: IconSafe,
}

function resolveIcon(name: string): Component {
  return iconMap[name] ?? IconApps
}

function channelTone(badge: string, fallbackTone: string): 'emerald' | 'amber' | 'danger' {
  if (badge === 'A') return 'danger'
  if (badge === 'B' || fallbackTone === 'amber') return 'amber'
  return 'emerald'
}

function channelTagLabel(badge: string): string {
  if (badge === 'R') return isZh.value ? '推荐日常' : 'Recommended'
  if (badge === 'B') return isZh.value ? '先行体验' : 'Early access'
  return isZh.value ? '前沿验证' : 'Bleeding edge'
}

const homeModes = computed<HomeModeMeta[]>(() => {
  if (isZh.value) {
    return [
      {
        key: 'reuse',
        tone: 'emerald',
        boundaryLabel: '共享目录',
        pathPattern: '~/workspace/dsh-shared',
        useCase: '同一套配置与会话在多个 DSH 版本间对照测试或并行使用。',
        sharedItems: 'config.yml · profiles/ · sessions/',
        isolatedItems: '各实例版本二进制与启动环境变量',
        nodes: [
          { label: 'dsh-shared/', meta: 'SHARED DSH_HOME', depth: 0, kind: 'root', scope: 'shared' },
          { label: 'config.yml', meta: '共享模型与系统配置', depth: 1, kind: 'file', scope: 'shared' },
          { label: 'profiles/default/', meta: '共享插件集合', depth: 1, kind: 'dir', scope: 'shared' },
          { label: 'sessions/', meta: '共享历史对话', depth: 1, kind: 'dir', scope: 'shared' },
          { label: 'Instance A (v0.2.3)', meta: 'DSH_HOME -> dsh-shared', depth: 0, kind: 'instance', scope: 'env' },
          { label: 'Instance B (v0.2.2)', meta: 'DSH_HOME -> dsh-shared', depth: 0, kind: 'instance', scope: 'env' },
        ],
      },
      {
        key: 'adopt',
        tone: 'amber',
        boundaryLabel: '接管默认',
        pathPattern: '~/.dsh',
        useCase: '本机已通过 CLI 配置好默认环境，希望零迁移成本直接纳入启动器。',
        sharedItems: '原地保留既有 ~/.dsh 数据与插件',
        isolatedItems: '仅在启动器侧记录实例元数据与 env 覆盖',
        nodes: [
          { label: '~/.dsh/', meta: 'ADOPTED DEFAULT', depth: 0, kind: 'root', scope: 'adopted' },
          { label: 'config.yml', meta: '原位置直接读取', depth: 1, kind: 'file', scope: 'adopted' },
          { label: 'profiles/', meta: '保留已有启用状态', depth: 1, kind: 'dir', scope: 'adopted' },
          { label: 'sessions/', meta: '历史记录零迁移', depth: 1, kind: 'dir', scope: 'adopted' },
          { label: 'Launcher Instance', meta: '托管启动与托盘控制', depth: 0, kind: 'instance', scope: 'env' },
        ],
      },
      {
        key: 'isolated',
        tone: 'cyan',
        boundaryLabel: '完全隔离',
        pathPattern: '%APPDATA%/.../homes/<id>',
        useCase: '测试 alpha/rc 预发布版本或排查插件冲突，彻底杜绝污染日常环境。',
        sharedItems: '仅共享只读的版本缓存目录',
        isolatedItems: '独立 config.yml · profiles/ · sessions/ · env',
        nodes: [
          { label: 'homes/prod/', meta: 'ISOLATED · A', depth: 0, kind: 'root', scope: 'isolated' },
          { label: 'config.yml', meta: '日常生产配置', depth: 1, kind: 'file', scope: 'isolated' },
          { label: 'profiles/main/', meta: '稳定版插件', depth: 1, kind: 'dir', scope: 'isolated' },
          { label: 'homes/rc-test/', meta: 'ISOLATED · B', depth: 0, kind: 'root', scope: 'env' },
          { label: 'config.yml', meta: '测试独立配置', depth: 1, kind: 'file', scope: 'env' },
          { label: 'profiles/canary/', meta: '实验插件互不污染', depth: 1, kind: 'dir', scope: 'env' },
        ],
      },
    ]
  }

  return [
    {
      key: 'reuse',
      tone: 'emerald',
      boundaryLabel: 'Shared home',
      pathPattern: '~/workspace/dsh-shared',
      useCase: 'Compare multiple DSH versions against the same workspace config and session history.',
      sharedItems: 'config.yml · profiles/ · sessions/',
      isolatedItems: 'Per-instance DSH binary version & env overrides',
      nodes: [
        { label: 'dsh-shared/', meta: 'SHARED DSH_HOME', depth: 0, kind: 'root', scope: 'shared' },
        { label: 'config.yml', meta: 'Shared model & host config', depth: 1, kind: 'file', scope: 'shared' },
        { label: 'profiles/default/', meta: 'Shared plugin set', depth: 1, kind: 'dir', scope: 'shared' },
        { label: 'sessions/', meta: 'Shared chat history', depth: 1, kind: 'dir', scope: 'shared' },
        { label: 'Instance A (v0.2.3)', meta: 'DSH_HOME -> dsh-shared', depth: 0, kind: 'instance', scope: 'env' },
        { label: 'Instance B (v0.2.2)', meta: 'DSH_HOME -> dsh-shared', depth: 0, kind: 'instance', scope: 'env' },
      ],
    },
    {
      key: 'adopt',
      tone: 'amber',
      boundaryLabel: 'Adopted default',
      pathPattern: '~/.dsh',
      useCase: 'Already configured DSH via CLI? Bring ~/.dsh under launcher control with zero migration.',
      sharedItems: 'Keeps existing ~/.dsh files & plugins in place',
      isolatedItems: 'Only instance metadata & env overrides stored separately',
      nodes: [
        { label: '~/.dsh/', meta: 'ADOPTED DEFAULT', depth: 0, kind: 'root', scope: 'adopted' },
        { label: 'config.yml', meta: 'Read in place', depth: 1, kind: 'file', scope: 'adopted' },
        { label: 'profiles/', meta: 'Existing enabled state', depth: 1, kind: 'dir', scope: 'adopted' },
        { label: 'sessions/', meta: 'No history move needed', depth: 1, kind: 'dir', scope: 'adopted' },
        { label: 'Launcher Instance', meta: 'Managed launch & tray', depth: 0, kind: 'instance', scope: 'env' },
      ],
    },
    {
      key: 'isolated',
      tone: 'cyan',
      boundaryLabel: 'Fully isolated',
      pathPattern: '%APPDATA%/.../homes/<id>',
      useCase: 'Test alpha/rc releases or debug plugin conflicts without touching your daily setup.',
      sharedItems: 'Only read-only version cache directory',
      isolatedItems: 'Separate config.yml · profiles/ · sessions/ · env',
      nodes: [
        { label: 'homes/prod/', meta: 'ISOLATED · A', depth: 0, kind: 'root', scope: 'isolated' },
        { label: 'config.yml', meta: 'Daily production config', depth: 1, kind: 'file', scope: 'isolated' },
        { label: 'profiles/main/', meta: 'Stable plugins', depth: 1, kind: 'dir', scope: 'isolated' },
        { label: 'homes/rc-test/', meta: 'ISOLATED · B', depth: 0, kind: 'root', scope: 'env' },
        { label: 'config.yml', meta: 'Sandbox config', depth: 1, kind: 'file', scope: 'env' },
        { label: 'profiles/canary/', meta: 'Zero cross-contamination', depth: 1, kind: 'dir', scope: 'env' },
      ],
    },
  ]
})

const stepDetails = computed<string[]>(() =>
  isZh.value
    ? [
        '浏览内置市场或搜索包名、能力描述',
        '按 R / B / A 渠道锁定稳定或测试版本',
        '指定目标实例与对应 Profile 目录',
        '自动写入依赖与 cordis.patch.yml',
      ]
    : [
        'Search catalog entries inside the built-in market',
        'Pick R / B / A release channel and version',
        'Select target instance and destination Profile',
        'Writes dependencies and cordis.patch.yml',
      ],
)

const stepSummaries = computed<string[]>(() =>
  isZh.value
    ? [
        '直接读取 dsh-plug.in 聚合索引，按作用域、版本状态与关键词筛选目标插件。',
        '支持在 GitHub Releases、npm next 预发布或最新 commit 间按需切换并确认变更。',
        '选定需要安装的启动器实例与 Profile，支持同一插件跨多环境独立安装。',
        '后台任务队列自动放行 buildScripts、更新 package.json，并在非 bundle 插件中写入补丁行。',
      ]
    : [
        'Consumes the live dsh-plug.in index with scope, status, and keyword filtering.',
        'Switch cleanly between GitHub Releases, npm next prereleases, or the latest commit.',
        'Target a specific launcher instance and Profile so environments stay decoupled.',
        'Task queue permits buildScripts, updates package.json, and patches cordis.patch.yml.',
      ],
)

function onModeChange(key: string | number) {
  if (key === 'reuse' || key === 'adopt' || key === 'isolated') {
    activeModeKey.value = key
  }
}

function onStepChange(step: number) {
  activeStep.value = step
}

function nodeIcon(kind: TreeNode['kind']): Component {
  if (kind === 'root') return IconHome
  if (kind === 'dir') return IconFolder
  if (kind === 'instance') return IconDesktop
  return IconFile
}

function modeIconComponent(index: number): Component {
  const raw = lp.value.homes.modes[index]?.icon ?? 'apps'
  return resolveIcon(raw)
}

function copyLabel(): string {
  return isZh.value ? '复制命令' : 'Copy'
}

function copiedLabel(): string {
  return isZh.value ? '已复制' : 'Copied'
}

function shotPreviewTip(): string {
  return isZh.value ? '点击截图放大预览' : 'Click screenshot to zoom'
}
</script>

<template>
  <main class="lp" :class="{ 'lp--light': !isDark }">
    <!-- ================= hero ================= -->
    <section class="lp-hero">
      <div class="lp-hero-bg" aria-hidden="true">
        <img class="lp-hero-banner" src="/images/launcher/banner.jpg" alt="" />
        <div class="lp-hero-fade"></div>
      </div>

      <div class="lp-hero-inner container">
        <Reveal>
          <RouterLink class="lp-back" to="/">
            <IconArrowLeft :size="14" />
            <span>{{ lp.back }}</span>
          </RouterLink>
        </Reveal>

        <Reveal :delay="70">
          <p class="eyebrow">{{ lp.eyebrow }}</p>
          <h1 class="lp-title">
            <span>{{ lp.titleA }}</span>{{ ' ' }}<span class="lp-title-accent">{{ lp.titleB }}</span>
          </h1>
          <p class="lp-sub">{{ lp.sub }}</p>
          <p class="lp-lead">{{ lp.lead }}</p>
        </Reveal>

        <Reveal :delay="140">
          <div class="lp-tags">
            <Tag color="arcoblue" bordered size="medium" class="lp-tag-mono">
              <span class="lp-tag-dot" aria-hidden="true"></span>
              {{ lp.version }}
            </Tag>
            <Tag bordered size="medium" class="lp-tag-mono">{{ lp.license }}</Tag>
            <Tag color="cyan" bordered size="medium" class="lp-tag-mono">{{ lp.platforms }}</Tag>
            <Tag bordered size="medium" class="lp-tag-stack lp-tag-mono">{{ lp.stack }}</Tag>
          </div>
        </Reveal>

        <Reveal :delay="210">
          <div class="lp-actions">
            <Button
              variant="primary"
              size="lg"
              :href="RELEASES"
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconDownload :size="16" />
              <span>{{ lp.ctaDownload }}</span>
              <IconLaunch :size="14" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              :href="REPO"
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconGithub :size="16" />
              <span>{{ lp.ctaRepo }}</span>
            </Button>
          </div>
        </Reveal>

        <Reveal :delay="280">
          <figure class="lp-shot">
            <div class="lp-shot-bar">
              <div class="lp-shot-dots" aria-hidden="true">
                <span class="dot dot--red"></span>
                <span class="dot dot--amber"></span>
                <span class="dot dot--green"></span>
              </div>
              <span class="lp-shot-title">dsh-launcher — {{ lp.version }}</span>
              <Tooltip :content="shotPreviewTip()">
                <span class="lp-shot-hint">
                  <IconInfoCircle :size="14" />
                  <span>{{ isZh ? '支持灯箱放大' : 'Lightbox' }}</span>
                </span>
              </Tooltip>
            </div>
            <div class="lp-shot-frame">
              <Image
                src="/images/launcher/screenshot.png"
                :alt="lp.shotAlt"
                :preview="true"
                width="100%"
                class="lp-shot-image"
              />
            </div>
          </figure>
        </Reveal>
      </div>
    </section>

    <!-- ================= features ================= -->
    <section class="section">
      <div class="container">
        <Reveal>
          <header class="section-head">
            <p class="eyebrow">{{ lp.feat.eyebrow }}</p>
            <h2 class="section-title">{{ lp.feat.title }}</h2>
            <p class="section-lead">{{ lp.feat.lead }}</p>
          </header>
        </Reveal>

        <div class="lp-grid">
          <Reveal v-for="(item, idx) in lp.feat.items" :key="item.title" :delay="(idx % 4) * 60">
            <Card
              variant="glass"
              :glass-opacity="0.72"
              class="lp-card spotlight-surface"
              @mousemove="onSpotlightMove($event, { tilt: true, maxTilt: 3 })"
              @mouseleave="onSpotlightLeave"
            >
              <div class="lp-card-icon">
                <component :is="resolveIcon(item.icon)" :size="20" />
              </div>
              <h3 class="lp-card-title">{{ item.title }}</h3>
              <p class="lp-card-desc">{{ item.desc }}</p>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>

    <!-- ================= interactive DSH_HOME explorer ================= -->
    <section class="section lp-section--alt">
      <div class="container">
        <Reveal>
          <header class="section-head">
            <p class="eyebrow">{{ lp.homes.eyebrow }}</p>
            <h2 class="section-title">{{ lp.homes.title }}</h2>
            <p class="section-lead">{{ lp.homes.lead }}</p>
          </header>
        </Reveal>

        <Reveal :delay="80">
          <div class="lp-explorer-tabs">
            <Tabs
              :active-key="activeModeKey"
              type="capsule"
              size="large"
              @change="onModeChange"
            >
              <TabPane
                v-for="(mode, idx) in homeModes"
                :key="mode.key"
                :title="`${String(idx + 1).padStart(2, '0')} · ${lp.homes.modes[idx]?.title ?? mode.key}`"
              />
            </Tabs>
          </div>

          <Card
            v-for="(mode, idx) in homeModes"
            v-show="mode.key === activeModeKey"
            :key="mode.key"
            variant="glass"
            :glass-opacity="0.76"
            class="lp-explorer-shell spotlight-surface"
            @mousemove="onSpotlightMove($event)"
            @mouseleave="onSpotlightLeave"
          >
            <div class="lp-explorer-grid">
              <div class="lp-explorer-info">
                <div class="lp-explorer-head">
                  <div class="lp-card-icon" :class="`lp-icon--${mode.tone}`">
                    <component :is="modeIconComponent(idx)" :size="20" />
                  </div>
                  <div class="lp-explorer-title-wrap">
                    <span class="lp-mode-index">MODE {{ String(idx + 1).padStart(2, '0') }}</span>
                    <h3 class="lp-explorer-title">{{ lp.homes.modes[idx]?.title ?? mode.boundaryLabel }}</h3>
                  </div>
                  <Tag
                    :color="mode.tone === 'emerald' ? 'green' : mode.tone === 'amber' ? 'orange' : 'cyan'"
                    bordered
                    size="small"
                  >
                    {{ mode.boundaryLabel }}
                  </Tag>
                </div>

                <p class="lp-explorer-desc">{{ lp.homes.modes[idx]?.desc }}</p>

                <dl class="lp-meta-list">
                  <div class="lp-meta-row">
                    <dt>{{ isZh ? '目录策略' : 'Path strategy' }}</dt>
                    <dd><code>{{ mode.pathPattern }}</code></dd>
                  </div>
                  <div class="lp-meta-row">
                    <dt>{{ isZh ? '共享范围' : 'Shared' }}</dt>
                    <dd>{{ mode.sharedItems }}</dd>
                  </div>
                  <div class="lp-meta-row">
                    <dt>{{ isZh ? '隔离边界' : 'Isolated' }}</dt>
                    <dd>{{ mode.isolatedItems }}</dd>
                  </div>
                  <div class="lp-meta-row">
                    <dt>{{ isZh ? '适用场景' : 'Best for' }}</dt>
                    <dd>{{ mode.useCase }}</dd>
                  </div>
                </dl>
              </div>

              <div class="lp-tree-panel" role="region" :aria-label="isZh ? 'DSH_HOME 目录边界示意图' : 'DSH_HOME directory layout'">
                <div class="lp-tree-header">
                  <span class="lp-tree-label">DSH_HOME</span>
                  <span class="lp-tree-legend">
                    <span class="legend-dot legend-dot--shared"></span>
                    {{ isZh ? '共享 / 接管' : 'Shared / Adopted' }}
                    <span class="legend-dot legend-dot--isolated"></span>
                    {{ isZh ? '独立 / 覆盖' : 'Isolated / Override' }}
                  </span>
                </div>
                <ul class="lp-tree-list">
                  <li
                    v-for="node in mode.nodes"
                    :key="`${mode.key}-${node.label}-${node.meta ?? ''}`"
                    class="lp-tree-item"
                    :class="[
                      `lp-tree-item--${node.scope}`,
                      { 'lp-tree-item--nested': node.depth > 0, 'lp-tree-item--instance': node.kind === 'instance' },
                    ]"
                  >
                    <span class="lp-tree-node">
                      <component :is="nodeIcon(node.kind)" :size="15" />
                      <span class="lp-tree-name">{{ node.label }}</span>
                    </span>
                    <span v-if="node.meta" class="lp-tree-meta">{{ node.meta }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </Reveal>
      </div>
    </section>

    <!-- ================= plugin market ================= -->
    <section class="section">
      <div class="container">
        <Reveal>
          <header class="section-head">
            <p class="eyebrow">{{ lp.market.eyebrow }}</p>
            <h2 class="section-title">{{ lp.market.title }}</h2>
            <p class="section-lead">{{ lp.market.lead }}</p>
          </header>
        </Reveal>

        <div class="lp-channels">
          <Reveal v-for="(channel, idx) in lp.market.channels" :key="channel.badge" :delay="idx * 70">
            <Card
              variant="glass"
              :glass-opacity="0.72"
              class="lp-channel spotlight-surface"
              @mousemove="onSpotlightMove($event)"
              @mouseleave="onSpotlightLeave"
            >
              <div class="lp-channel-row">
                <span
                  class="lp-channel-badge"
                  :class="`lp-channel-badge--${channelTone(channel.badge, channel.tone)}`"
                >
                  {{ channel.badge }}
                </span>
                <div class="lp-channel-body">
                  <div class="lp-channel-head">
                    <h3 class="lp-card-title">{{ channel.name }}</h3>
                    <Tag
                      size="small"
                      bordered
                      :color="
                        channelTone(channel.badge, channel.tone) === 'emerald'
                          ? 'green'
                          : channelTone(channel.badge, channel.tone) === 'amber'
                            ? 'orange'
                            : 'red'
                      "
                    >
                      {{ channelTagLabel(channel.badge) }}
                    </Tag>
                  </div>
                  <p class="lp-channel-desc">{{ channel.desc }}</p>
                </div>
              </div>
            </Card>
          </Reveal>
        </div>

        <Reveal :delay="120">
          <div class="lp-wizard">
            <Steps :current="activeStep" changeable @change="onStepChange">
              <Step
                v-for="(stepLabel, idx) in lp.market.steps"
                :key="stepLabel"
                :title="stepLabel"
                :description="stepDetails[idx]"
              />
            </Steps>
            <p class="lp-wizard-detail">
              <span class="lp-wizard-badge">{{ String(activeStep).padStart(2, '0') }}</span>
              <span>{{ stepSummaries[activeStep - 1] }}</span>
            </p>
          </div>
        </Reveal>

        <Reveal :delay="180">
          <Alert type="info" show-icon class="lp-alert">
            {{ lp.market.note }}
          </Alert>
        </Reveal>
      </div>
    </section>

    <!-- ================= download & build ================= -->
    <section class="section lp-section--alt">
      <div class="container">
        <Reveal>
          <header class="section-head">
            <p class="eyebrow">{{ lp.download.eyebrow }}</p>
            <h2 class="section-title">{{ lp.download.title }}</h2>
            <p class="section-lead">{{ lp.download.lead }}</p>
          </header>
        </Reveal>

        <div class="lp-dl">
          <Reveal>
            <Card
              variant="glass"
              :glass-opacity="0.72"
              class="lp-dl-card spotlight-surface"
              @mousemove="onSpotlightMove($event)"
              @mouseleave="onSpotlightLeave"
            >
              <div class="lp-card-icon">
                <IconDownload :size="20" />
              </div>
              <h3 class="lp-card-title">{{ lp.download.ctaReleases }}</h3>
              <p class="lp-card-desc">{{ lp.platforms }}</p>
              <div class="lp-dl-targets">
                <Tag size="small" bordered class="lp-tag-mono">NSIS / MSI</Tag>
                <Tag size="small" bordered class="lp-tag-mono">DMG</Tag>
                <Tag size="small" bordered class="lp-tag-mono">AppImage / deb</Tag>
              </div>
              <div class="lp-dl-actions">
                <Button
                  variant="primary"
                  size="md"
                  :href="RELEASES"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconDownload :size="15" />
                  <span>{{ lp.ctaDownload }}</span>
                  <IconLaunch :size="13" />
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  :href="REPO"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconGithub :size="15" />
                  <span>{{ lp.download.ctaSource }}</span>
                </Button>
              </div>
            </Card>
          </Reveal>

          <Reveal :delay="90">
            <Card
              variant="glass"
              :glass-opacity="0.72"
              class="lp-dl-card spotlight-surface"
              @mousemove="onSpotlightMove($event)"
              @mouseleave="onSpotlightLeave"
            >
              <div class="lp-card-icon">
                <IconCodeBlock :size="20" />
              </div>
              <h3 class="lp-card-title">{{ lp.download.buildTitle }}</h3>
              <p class="lp-card-desc">{{ lp.download.buildNote }}</p>

              <div class="lp-term">
                <div class="lp-term-head">
                  <span class="lp-term-label">shell</span>
                  <CopyButton
                    :text="CMD_ALL"
                    :label="copyLabel()"
                    :copied-label="copiedLabel()"
                    variant="ghost"
                    size="sm"
                    :toast-message="isZh ? '已复制完整构建命令' : 'Copied full build command'"
                  />
                </div>
                <div class="lp-term-row">
                  <code class="lp-term-code"><span class="lp-term-prompt">$</span>{{ CMD_INSTALL }}</code>
                  <CopyButton
                    :text="CMD_INSTALL"
                    :label="copyLabel()"
                    :copied-label="copiedLabel()"
                    variant="ghost"
                    size="sm"
                    :icon-only="true"
                    :toast-message="isZh ? '已复制 pnpm install' : 'Copied pnpm install'"
                  />
                </div>
                <div class="lp-term-row">
                  <code class="lp-term-code"><span class="lp-term-prompt">$</span>{{ CMD_BUILD }}</code>
                  <CopyButton
                    :text="CMD_BUILD"
                    :label="copyLabel()"
                    :copied-label="copiedLabel()"
                    variant="ghost"
                    size="sm"
                    :icon-only="true"
                    :toast-message="isZh ? '已复制 pnpm tauri build' : 'Copied pnpm tauri build'"
                  />
                </div>
              </div>
            </Card>
          </Reveal>
        </div>

        <Reveal :delay="150">
          <Alert type="normal" show-icon class="lp-alert">
            <template #icon>
              <IconFile :size="16" />
            </template>
            {{ lp.download.dataNote }}
          </Alert>
        </Reveal>
      </div>
    </section>
  </main>
</template>

<style scoped>
/* ---------- hero ---------- */

.lp-hero {
  position: relative;
  padding-top: calc(var(--nav-h) + var(--sp-7));
  padding-bottom: var(--sp-8);
  overflow: clip;
}

.lp-hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.lp-hero-banner {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  width: 52%;
  max-width: 740px;
  height: 580px;
  object-fit: cover;
  object-position: right center;
  opacity: 0.48;
  -webkit-mask-image:
    linear-gradient(90deg, transparent 0%, rgb(0 0 0 / 0.45) 26%, #000 58%),
    linear-gradient(180deg, #000 48%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(90deg, transparent 0%, rgb(0 0 0 / 0.45) 26%, #000 58%),
    linear-gradient(180deg, #000 48%, transparent 100%);
  mask-composite: intersect;
  transition: opacity var(--dur-med) var(--ease-out);
}

.lp--light .lp-hero-banner {
  opacity: 0.32;
  filter: saturate(0.8) brightness(1.08);
}

.lp-hero-fade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      90deg,
      var(--site-bg) 0%,
      var(--site-bg) 44%,
      rgb(6 9 15 / 0.36) 72%,
      rgb(6 9 15 / 0.14) 100%
    ),
    linear-gradient(
      180deg,
      rgb(6 9 15 / 0.24) 0%,
      transparent 28%,
      rgb(6 9 15 / 0.78) 76%,
      var(--site-bg) 100%
    );
}

.lp--light .lp-hero-fade {
  background:
    linear-gradient(
      90deg,
      var(--site-bg) 0%,
      var(--site-bg) 46%,
      rgb(244 246 250 / 0.56) 72%,
      rgb(244 246 250 / 0.24) 100%
    ),
    linear-gradient(
      180deg,
      rgb(244 246 250 / 0.3) 0%,
      transparent 28%,
      rgb(244 246 250 / 0.84) 74%,
      var(--site-bg) 100%
    );
}

.lp-hero-inner {
  position: relative;
}

.lp-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: var(--sp-6);
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--site-ink-2);
  transition: color var(--dur-fast) var(--ease-out);
}

.lp-back:hover {
  color: var(--site-ink);
}

.lp-title {
  display: flex;
  flex-wrap: wrap;
  column-gap: 0.26em;
  font-family: var(--font-display);
  font-size: var(--fs-display);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--site-ink);
}

.lp-title-accent {
  color: var(--site-cyan);
}

.lp-sub {
  margin-top: var(--sp-3);
  font-size: var(--fs-h3);
  font-weight: 600;
  color: var(--site-ink);
}

.lp-lead {
  margin-top: var(--sp-4);
  max-width: 64ch;
  color: var(--site-ink-2);
}

.lp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin-top: var(--sp-5);
}

.lp-tag-mono {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
}

.lp-tag-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-inline-end: 6px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: middle;
}

.lp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  margin-top: var(--sp-6);
}

/* ---------- desktop screenshot frame ---------- */

.lp-shot {
  margin: var(--sp-8) 0 0;
  border-radius: var(--r-lg);
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--site-border-strong);
  box-shadow: var(--site-shadow-float);
}

.lp-shot-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  height: 42px;
  padding-inline: var(--sp-4);
  background: var(--surface-secondary);
  border-bottom: 1px solid var(--site-border);
}

.lp-shot-dots {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
}

.dot--red {
  background: #ef4444;
  opacity: 0.85;
}

.dot--amber {
  background: #f59e0b;
  opacity: 0.85;
}

.dot--green {
  background: #10b981;
  opacity: 0.85;
}

.lp-shot-title {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-2);
}

.lp-shot-hint {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
  cursor: help;
}

.lp-shot-frame {
  line-height: 0;
  background: var(--site-bg-2);
}

.lp-shot-image {
  display: block;
  width: 100%;
}

.lp-shot-image :deep(.arco-image-img) {
  display: block;
  width: 100%;
  height: auto;
  cursor: zoom-in;
}

/* ---------- alternating section band ---------- */

.lp-section--alt {
  background: linear-gradient(
    180deg,
    transparent,
    color-mix(in srgb, var(--site-bg-2) 72%, transparent) 16%,
    color-mix(in srgb, var(--site-bg-2) 72%, transparent) 84%,
    transparent
  );
}

/* ---------- features grid ---------- */

.lp-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--sp-4);
}

.lp-grid > .reveal {
  height: 100%;
}

.lp-card,
.lp-channel,
.lp-dl-card {
  height: 100%;
  border-radius: var(--r-md);
}

.lp-card :deep(.arco-card-body),
.lp-channel :deep(.arco-card-body),
.lp-dl-card :deep(.arco-card-body) {
  padding: var(--sp-5);
  height: 100%;
  display: flex;
  flex-direction: column;
}

.lp-card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: var(--r-sm);
  color: var(--site-cyan);
  background: color-mix(in srgb, var(--site-cyan) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--site-cyan) 24%, transparent);
  margin-bottom: var(--sp-4);
}

.lp-icon--emerald {
  color: var(--site-emerald);
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--site-emerald) 28%, transparent);
}

.lp-icon--amber {
  color: var(--site-amber);
  background: var(--warning-soft);
  border-color: color-mix(in srgb, var(--site-amber) 30%, transparent);
}

.lp-card-title {
  font-size: calc(var(--fs-body) + 1px);
  font-weight: 650;
  color: var(--site-ink);
  margin-bottom: var(--sp-2);
}

.lp-card-desc {
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
  line-height: 1.58;
}

/* ---------- interactive DSH_HOME explorer ---------- */

.lp-explorer-tabs {
  margin-bottom: var(--sp-4);
}

.lp-explorer-tabs :deep(.arco-tabs-content) {
  display: none;
}

.lp-explorer-tabs :deep(.arco-tabs-nav-type-capsule .arco-tabs-nav-tab) {
  background: var(--surface-secondary);
  border: 1px solid var(--site-border);
  border-radius: var(--r-md);
  padding: 4px;
}

.lp-explorer-shell {
  border-radius: var(--r-lg);
}

.lp-explorer-shell :deep(.arco-card-body) {
  padding: var(--sp-6);
}

.lp-explorer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: var(--sp-6);
  align-items: start;
}

.lp-explorer-head {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  margin-bottom: var(--sp-3);
}

.lp-explorer-head .lp-card-icon {
  margin-bottom: 0;
}

.lp-explorer-title-wrap {
  flex: 1;
  min-width: 0;
}

.lp-mode-index {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--site-ink-3);
}

.lp-explorer-title {
  font-size: var(--fs-h3);
  font-weight: 700;
  color: var(--site-ink);
}

.lp-explorer-desc {
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
  line-height: 1.65;
  margin-bottom: var(--sp-5);
}

.lp-meta-list {
  margin: 0;
  border-top: 1px solid var(--separator);
}

.lp-meta-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: var(--sp-3);
  padding-block: var(--sp-3);
  border-bottom: 1px solid var(--separator);
  font-size: var(--fs-sm);
}

.lp-meta-row dt {
  color: var(--site-ink-3);
  font-weight: 500;
}

.lp-meta-row dd {
  margin: 0;
  color: var(--site-ink);
  word-break: break-word;
}

.lp-meta-row code {
  font-size: var(--fs-xs);
  color: var(--site-cyan);
}

.lp-tree-panel {
  border-radius: var(--r-md);
  padding: var(--sp-4);
  background: var(--site-bg-2);
  border: 1px solid var(--site-border);
}

.lp-tree-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding-bottom: var(--sp-3);
  margin-bottom: var(--sp-3);
  border-bottom: 1px solid var(--separator);
}

.lp-tree-label {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--site-ink);
}

.lp-tree-legend {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.72rem;
  color: var(--site-ink-3);
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot--shared {
  background: var(--site-emerald);
}

.legend-dot--isolated {
  background: var(--site-cobalt);
}

.lp-tree-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.lp-tree-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 8px 12px;
  border-radius: var(--r-xs);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  border-inline-start: 3px solid transparent;
  background: color-mix(in srgb, var(--surface) 64%, transparent);
}

.lp-tree-item--nested {
  margin-inline-start: 20px;
}

.lp-tree-item--instance {
  margin-top: 4px;
}

.lp-tree-item--shared {
  border-inline-start-color: var(--site-emerald);
}

.lp-tree-item--adopted {
  border-inline-start-color: var(--site-amber);
}

.lp-tree-item--isolated {
  border-inline-start-color: var(--site-cyan);
}

.lp-tree-item--env {
  border-inline-start-color: var(--site-cobalt);
}

.lp-tree-node {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--site-ink);
  min-width: 0;
}

.lp-tree-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lp-tree-meta {
  font-size: 0.72rem;
  color: var(--site-ink-3);
  text-align: end;
  flex-shrink: 0;
}

/* ---------- plugin market channels & steps ---------- */

.lp-channels {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--sp-4);
}

.lp-channels > .reveal {
  height: 100%;
}

.lp-channel-row {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-4);
}

.lp-channel-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  font-family: var(--font-mono);
  font-size: 1.15rem;
  font-weight: 700;
}

.lp-channel-badge--emerald {
  color: var(--success-soft-foreground);
  background: var(--success-soft);
  border: 1px solid color-mix(in srgb, var(--site-emerald) 34%, transparent);
}

.lp-channel-badge--amber {
  color: var(--warning-soft-foreground);
  background: var(--warning-soft);
  border: 1px solid color-mix(in srgb, var(--site-amber) 34%, transparent);
}

.lp-channel-badge--danger {
  color: var(--danger-soft-foreground);
  background: var(--danger-soft);
  border: 1px solid color-mix(in srgb, var(--site-danger) 34%, transparent);
}

.lp-channel-body {
  flex: 1;
  min-width: 0;
}

.lp-channel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  margin-bottom: 6px;
}

.lp-channel-head .lp-card-title {
  margin-bottom: 0;
}

.lp-channel-desc {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--site-ink-3);
}

.lp-wizard {
  margin-top: var(--sp-7);
  padding: var(--sp-5) var(--sp-6);
  border-radius: var(--r-lg);
  background: var(--site-glass);
  border: 1px solid var(--site-border);
}

.lp-wizard-detail {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  margin-top: var(--sp-5);
  padding-top: var(--sp-4);
  border-top: 1px solid var(--separator);
  font-size: var(--fs-sm);
  color: var(--site-ink-2);
}

.lp-wizard-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: var(--r-full);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-weight: 700;
  color: var(--accent-soft-foreground);
  background: var(--accent-soft);
}

.lp-alert {
  margin-top: var(--sp-5);
  border-radius: var(--r-md);
}

/* ---------- download & source build ---------- */

.lp-dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--sp-4);
}

.lp-dl > .reveal {
  height: 100%;
}

.lp-dl-targets {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin-top: var(--sp-4);
}

.lp-dl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
  margin-top: auto;
  padding-top: var(--sp-5);
}

.lp-term {
  margin-top: var(--sp-4);
  border-radius: var(--r-sm);
  background: var(--site-bg-2);
  border: 1px solid var(--site-border);
  overflow: hidden;
}

.lp-term-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding: 6px var(--sp-3);
  border-bottom: 1px solid var(--separator);
  background: color-mix(in srgb, var(--surface-secondary) 60%, transparent);
}

.lp-term-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--site-ink-3);
}

.lp-term-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-3);
  padding: 10px var(--sp-3);
}

.lp-term-row + .lp-term-row {
  border-top: 1px solid var(--separator);
}

.lp-term-code {
  font-family: var(--font-mono);
  font-size: var(--fs-code);
  color: var(--site-ink);
  overflow-wrap: anywhere;
}

.lp-term-prompt {
  color: var(--site-cyan);
  margin-inline-end: var(--sp-2);
  user-select: none;
}

/* ---------- responsive ---------- */

@media (max-width: 1040px) {
  .lp-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lp-explorer-grid {
    grid-template-columns: 1fr;
  }

  .lp-channels {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .lp-grid,
  .lp-dl {
    grid-template-columns: 1fr;
  }

  .lp-meta-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }

  .lp-tree-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .lp-tree-meta {
    text-align: start;
  }

  .lp-wizard {
    padding: var(--sp-4);
  }

  .lp-wizard :deep(.arco-steps) {
    flex-direction: column;
    gap: var(--sp-3);
  }

  .lp-tag-stack {
    display: none;
  }

  .lp-hero-banner {
    width: 100%;
    max-width: none;
    height: 360px;
    object-position: 86% center;
    opacity: 0.16;
    -webkit-mask-image: linear-gradient(180deg, #000 32%, transparent 94%);
    mask-image: linear-gradient(180deg, #000 32%, transparent 94%);
  }

  .lp--light .lp-hero-banner {
    opacity: 0.12;
  }

  .lp-hero-fade,
  .lp--light .lp-hero-fade {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--site-bg) 72%, transparent) 0%,
      color-mix(in srgb, var(--site-bg) 90%, transparent) 60%,
      var(--site-bg) 100%
    );
  }
}
</style>
