/* ============================================================
   dsh-plugins · curated flagship plugin metadata
   ============================================================ */

export type PluginId =
  | 'loader'
  | 'auxiliary'
  | 'nexus'
  | 'claude'
  | 'buddy'
  | 'review'
  | 'approve'
  | 'monaco'

export type FlagshipAccent = 'cobalt' | 'cyan' | 'emerald' | 'amber'
export type FlagshipCategory = 'runtime' | 'routing' | 'ui' | 'workflow'

export interface FlagshipPlugin {
  id: PluginId
  pkgId: string
  name: string
  category: FlagshipCategory
  accent: FlagshipAccent
  repo: string
  npm: string
  installCmd: string
  license: string
  language: string
  fallbackVersion: string
  /** Compatibility fields for components migrated in Wave 2. */
  version: string
  i18n: string
  theme: 'brand' | 'cyan' | 'emerald' | 'amber'
}

export type PluginMeta = FlagshipPlugin

export const flagshipPlugins: FlagshipPlugin[] = [
  {
    id: 'loader',
    pkgId: '@dsh-plugin/dsh-loader',
    name: 'dsh-loader',
    category: 'runtime',
    accent: 'cobalt',
    repo: 'https://github.com/dsh-plugins/dsh-loader',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-loader',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-loader',
    license: 'LGPL-3.0',
    language: 'TypeScript',
    fallbackVersion: '2.0.0',
    version: '2.0.0',
    i18n: 'plugins.loader',
    theme: 'brand',
  },
  {
    id: 'auxiliary',
    pkgId: '@dsh-plugin/dsh-auxiliary',
    name: 'dsh-auxiliary',
    category: 'routing',
    accent: 'cobalt',
    repo: 'https://github.com/dsh-plugins/dsh-auxiliary',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-auxiliary',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-auxiliary',
    license: 'LGPL-3.0',
    language: 'TypeScript',
    fallbackVersion: '2.0.0',
    version: '2.0.0',
    i18n: 'plugins.auxiliary',
    theme: 'brand',
  },
  {
    id: 'nexus',
    pkgId: '@dsh-plugin/dsh-nexus',
    name: 'dsh-nexus',
    category: 'routing',
    accent: 'cyan',
    repo: 'https://github.com/dsh-plugins/dsh-nexus',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-nexus',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-nexus',
    license: 'MIT',
    language: 'TypeScript',
    fallbackVersion: '0.1.1',
    version: '0.1.1',
    i18n: 'plugins.nexus',
    theme: 'cyan',
  },
  {
    id: 'claude',
    pkgId: '@dsh-plugin/dsh-claude-provider',
    name: 'dsh-claude-provider',
    category: 'routing',
    accent: 'amber',
    repo: 'https://github.com/dsh-plugins/dsh-claude-provider',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-claude-provider',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-claude-provider',
    license: 'MIT',
    language: 'TypeScript',
    fallbackVersion: '0.9.1',
    version: '0.9.1',
    i18n: 'plugins.claude',
    theme: 'amber',
  },
  {
    id: 'buddy',
    pkgId: '@dsh-plugin/dsh-thought-buddy',
    name: 'dsh-thought-buddy',
    category: 'ui',
    accent: 'cyan',
    repo: 'https://github.com/dsh-plugins/dsh-thought-buddy',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-thought-buddy',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-thought-buddy',
    license: 'BSD-3-Clause',
    language: 'TypeScript',
    fallbackVersion: '2.0.0',
    version: '2.0.0',
    i18n: 'plugins.buddy',
    theme: 'cyan',
  },
  {
    id: 'review',
    pkgId: '@dsh-plugin/dsh-code-review',
    name: 'dsh-code-review',
    category: 'workflow',
    accent: 'emerald',
    repo: 'https://github.com/dsh-plugins/dsh-code-review',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-code-review',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-code-review',
    license: 'GPL-3.0',
    language: 'JavaScript',
    fallbackVersion: '0.3.2',
    version: '0.3.2',
    i18n: 'plugins.review',
    theme: 'emerald',
  },
  {
    id: 'approve',
    pkgId: '@dsh-plugin/dsh-approve-for-me',
    name: 'dsh-approve-for-me',
    category: 'workflow',
    accent: 'amber',
    repo: 'https://github.com/dsh-plugins/dsh-approve-for-me',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-approve-for-me',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-approve-for-me',
    license: 'MIT',
    language: 'JavaScript',
    fallbackVersion: '0.4.1',
    version: '0.4.1',
    i18n: 'plugins.approve',
    theme: 'amber',
  },
  {
    id: 'monaco',
    pkgId: '@dsh-plugin/dsh-monaco',
    name: 'dsh-monaco',
    category: 'ui',
    accent: 'emerald',
    repo: 'https://github.com/dsh-plugins/dsh-monaco',
    npm: 'https://www.npmjs.com/package/@dsh-plugin/dsh-monaco',
    installCmd: 'dsh plugin add @dsh-plugin/dsh-monaco',
    license: 'LGPL-3.0',
    language: 'TypeScript',
    fallbackVersion: '0.3.0',
    version: '0.3.0',
    i18n: 'plugins.monaco',
    theme: 'emerald',
  },
]

export const plugins: FlagshipPlugin[] = flagshipPlugins
