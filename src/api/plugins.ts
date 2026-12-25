/* ============================================================
   dsh-plugins · unified plugin catalog API & helpers
   ============================================================ */

export type PluginScope = '@dsh-plugin' | '@dsh-prism' | 'other'
export type CatalogLang = 'zh' | 'en'

export interface PluginDescription {
  language: string
  content: string
}

export interface PluginRelationship {
  type: 'dependency' | 'incompatibility'
  id: string
  versions: string
}

export interface PluginUrls {
  homepage?: string
  repository?: string
  issues?: string
}

export interface MarketPlugin {
  id: string
  name: string | Record<string, string>
  description?: string | PluginDescription[]
  support_versions?: string | string[]
  urls?: PluginUrls
  relationship?: PluginRelationship[]
}

export interface MarketPluginResult {
  link: string
  plugin: MarketPlugin
}

interface RawFeedVersion {
  version: string
  publishTimestamp?: number
  source?: {
    type?: 'npm' | 'git'
    url?: string
    commit?: string
  }
  engines?: {
    dsh?: string
  }
}

interface RawFeedPlugin {
  name: string
  title?: string | Record<string, string>
  description?: string | Record<string, string>
  icon?: string
  homepage?: string
  repository?: string | { url?: string }
  versions?: RawFeedVersion[]
}

interface RawFeedDocument {
  format?: number
  title?: string | Record<string, string>
  plugins?: RawFeedPlugin[]
}

export interface CatalogVersion {
  version: string
  publishTimestamp: number
  dshEngine?: string
  isPrerelease: boolean
  sourceType: 'npm' | 'git'
}

export interface CatalogPlugin {
  id: string
  shortName: string
  scope: PluginScope
  title: string | Record<string, string>
  description: string | Record<string, string>
  icon?: string
  homepage?: string
  repository?: string
  issues?: string
  npmUrl: string
  versions: CatalogVersion[]
  latestVersion: string
  latestStable?: string
  latestTimestamp: number
  dshEngine: string
  hasStable: boolean
  relationships: PluginRelationship[]
}

const FEED_API_URL = '/api/dsh-plugins.json'
const MARKET_API_URL = '/api/plugins.json'

function detectScope(id: string): PluginScope {
  if (id.startsWith('@dsh-plugin/')) return '@dsh-plugin'
  if (id.startsWith('@dsh-prism/')) return '@dsh-prism'
  return 'other'
}

function extractShortName(id: string): string {
  const slash = id.indexOf('/')
  return slash >= 0 ? id.slice(slash + 1) : id
}

function normalizeRepoUrl(repo?: string | { url?: string }): string | undefined {
  const raw = typeof repo === 'string' ? repo : repo?.url
  if (!raw) return undefined
  return raw.replace(/^git\+/, '').replace(/\.git$/, '')
}

function normalizeDescriptions(desc?: string | PluginDescription[]): string | Record<string, string> {
  if (!desc) return ''
  if (typeof desc === 'string') return desc
  const map: Record<string, string> = {}
  for (const item of desc) {
    const key = item.language.toLowerCase()
    map[key] = item.content
    const base = key.split('-')[0]
    if (base && !(base in map)) map[base] = item.content
  }
  return map
}

function normalizeSupportVersions(value?: string | string[]): string {
  if (!value) return ''
  return Array.isArray(value) ? value.join(' ') : value
}

function isPrereleaseVersion(version: string): boolean {
  return version.includes('-')
}

function compareSemverDesc(a: string, b: string): number {
  const parse = (v: string) => {
    const clean = v.replace(/^v/, '')
    const [core, pre] = clean.split('-', 2)
    const parts = (core ?? '').split('.').map((n) => Number.parseInt(n, 10) || 0)
    return { parts, pre }
  }
  const pa = parse(a)
  const pb = parse(b)
  const maxLen = Math.max(pa.parts.length, pb.parts.length)
  for (let i = 0; i < maxLen; i += 1) {
    const diff = (pb.parts[i] ?? 0) - (pa.parts[i] ?? 0)
    if (diff !== 0) return diff
  }
  if (!pa.pre && pb.pre) return -1
  if (pa.pre && !pb.pre) return 1
  if (pa.pre && pb.pre) return pb.pre.localeCompare(pa.pre)
  return 0
}

function sortVersionsDesc(versions: CatalogVersion[]): CatalogVersion[] {
  return [...versions].sort((a, b) => {
    if (b.publishTimestamp !== a.publishTimestamp) {
      return b.publishTimestamp - a.publishTimestamp
    }
    return compareSemverDesc(a.version, b.version)
  })
}

function pickLocalized(value: string | Record<string, string>, lang: CatalogLang): string {
  if (typeof value === 'string') return value
  const normalized: Record<string, string> = {}
  for (const [key, text] of Object.entries(value)) {
    if (text) normalized[key.toLowerCase()] = text
  }
  const candidates =
    lang === 'zh'
      ? ['zh-cn', 'zh', 'en-us', 'en']
      : ['en-us', 'en', 'zh-cn', 'zh']
  for (const key of candidates) {
    if (normalized[key]) return normalized[key]
  }
  return Object.values(normalized)[0] ?? ''
}

export function pickCatalogTitle(plugin: CatalogPlugin, lang: CatalogLang): string {
  return pickLocalized(plugin.title, lang) || plugin.shortName
}

export function pickCatalogDesc(plugin: CatalogPlugin, lang: CatalogLang): string {
  return pickLocalized(plugin.description, lang)
}

export function buildInstallCmd(id: string, profile?: string): string {
  const trimmedProfile = profile?.trim()
  if (trimmedProfile) {
    return `dsh plugin --profile ${trimmedProfile} add ${id}`
  }
  return `dsh plugin add ${id}`
}

export function buildAgentPrompt(id: string, title?: string): string {
  const label = title ? `${title} (${id})` : id
  const shortName = extractShortName(id)
  return [
    `Install the ${label} plugin into the profile I specify (or ask me if I didn't name one).`,
    `Package ID: \`${id}\` (fallback GitHub source: \`github:dsh-plugins/${shortName}\`).`,
    '',
    'Steps:',
    `1. Add the plugin: \`dsh plugin --profile <PROFILE> add ${id}\`.`,
    '2. Verify the package resolves and includes built output (`lib/index.js` or declared entry).',
    '3. Do not start the profile; report what changed after installation and verification.',
  ].join('\n')
}

export function formatRelativeDate(ts: number, lang: CatalogLang): string {
  if (!ts || !Number.isFinite(ts)) return lang === 'zh' ? '未知' : 'Unknown'
  const ms = ts > 1e12 ? ts : ts * 1000
  const diffSec = Math.round((Date.now() - ms) / 1000)
  const absSec = Math.abs(diffSec)
  const rtf = new Intl.RelativeTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    numeric: 'auto',
  })

  if (absSec < 60) return lang === 'zh' ? '刚刚' : 'just now'
  if (absSec < 3600) return rtf.format(-Math.round(diffSec / 60), 'minute')
  if (absSec < 86400) return rtf.format(-Math.round(diffSec / 3600), 'hour')
  if (absSec < 2592000) return rtf.format(-Math.round(diffSec / 86400), 'day')
  if (absSec < 31536000) return rtf.format(-Math.round(diffSec / 2592000), 'month')
  return rtf.format(-Math.round(diffSec / 31536000), 'year')
}

export async function fetchCatalog(): Promise<CatalogPlugin[]> {
  const [feedRes, marketRes] = await Promise.all([
    fetch(FEED_API_URL),
    fetch(MARKET_API_URL),
  ])

  if (!feedRes.ok) {
    throw new Error(`Failed to fetch ${FEED_API_URL}: ${feedRes.status}`)
  }
  if (!marketRes.ok) {
    throw new Error(`Failed to fetch ${MARKET_API_URL}: ${marketRes.status}`)
  }

  const feedDoc = (await feedRes.json()) as RawFeedDocument
  const marketList = (await marketRes.json()) as MarketPlugin[]
  const marketById = new Map<string, MarketPlugin>()
  for (const item of marketList) {
    marketById.set(item.id, item)
  }

  const merged: CatalogPlugin[] = []
  const seen = new Set<string>()

  for (const raw of feedDoc.plugins ?? []) {
    const id = raw.name
    seen.add(id)
    const desc = marketById.get(id)
    const versions = sortVersionsDesc(
      (raw.versions ?? []).map((v) => ({
        version: v.version,
        publishTimestamp: v.publishTimestamp ?? 0,
        dshEngine: v.engines?.dsh,
        isPrerelease: isPrereleaseVersion(v.version),
        sourceType: v.source?.type === 'git' ? 'git' : 'npm',
      })),
    )
    const latest = versions[0]
    const stable = versions.find((v) => !v.isPrerelease)
    const repo = normalizeRepoUrl(raw.repository) ?? normalizeRepoUrl(desc?.urls?.repository)
    const homepage = raw.homepage ?? desc?.urls?.homepage
    const fallbackTitle = desc?.name ?? extractShortName(id)
    const fallbackDesc = normalizeDescriptions(desc?.description)

    merged.push({
      id,
      shortName: extractShortName(id),
      scope: detectScope(id),
      title: raw.title ?? fallbackTitle,
      description: raw.description ?? fallbackDesc,
      icon: raw.icon,
      homepage,
      repository: repo,
      issues: desc?.urls?.issues,
      npmUrl: `https://www.npmjs.com/package/${id}`,
      versions,
      latestVersion: latest?.version ?? '',
      latestStable: stable?.version,
      latestTimestamp: latest?.publishTimestamp ?? 0,
      dshEngine: latest?.dshEngine ?? normalizeSupportVersions(desc?.support_versions),
      hasStable: Boolean(stable),
      relationships: desc?.relationship ?? [],
    })
  }

  for (const desc of marketList) {
    if (seen.has(desc.id)) continue
    merged.push({
      id: desc.id,
      shortName: extractShortName(desc.id),
      scope: detectScope(desc.id),
      title: desc.name,
      description: normalizeDescriptions(desc.description),
      homepage: desc.urls?.homepage,
      repository: normalizeRepoUrl(desc.urls?.repository),
      issues: desc.urls?.issues,
      npmUrl: `https://www.npmjs.com/package/${desc.id}`,
      versions: [],
      latestVersion: '',
      latestStable: undefined,
      latestTimestamp: 0,
      dshEngine: normalizeSupportVersions(desc.support_versions),
      hasStable: false,
      relationships: desc.relationship ?? [],
    })
  }

  return merged.sort((a, b) => {
    if (b.latestTimestamp !== a.latestTimestamp) {
      return b.latestTimestamp - a.latestTimestamp
    }
    return a.shortName.localeCompare(b.shortName)
  })
}

/* ---------- compatibility exports for pre-Wave-2 views ---------- */

export function pickDescription(plugin: MarketPlugin): string {
  const desc = plugin.description
  if (!desc) return ''
  if (typeof desc === 'string') return desc
  const lang = document.documentElement.lang === 'zh-CN' ? 'zh-CN' : 'en-US'
  const match = desc.find((item) => item.language === lang)
  return (match ?? desc[0])?.content ?? ''
}

export function pickName(plugin: MarketPlugin): string {
  const name = plugin.name
  if (typeof name === 'string') return name
  const lang = document.documentElement.lang === 'zh-CN' ? 'zh-cn' : 'en'
  const base = lang.split('-')[0] ?? 'en'
  return name[lang] ?? name[base] ?? name.en ?? Object.values(name)[0] ?? ''
}

export function nameTexts(plugin: MarketPlugin): string[] {
  return typeof plugin.name === 'string' ? [plugin.name] : Object.values(plugin.name)
}

export async function fetchPlugins(): Promise<MarketPluginResult[]> {
  const res = await fetch(MARKET_API_URL)
  if (!res.ok) throw new Error(`Failed to fetch ${MARKET_API_URL}: ${res.status}`)
  const list: MarketPlugin[] = await res.json()
  return list.map((plugin) => ({
    link: plugin.urls?.homepage ?? plugin.urls?.repository ?? '',
    plugin,
  }))
}
