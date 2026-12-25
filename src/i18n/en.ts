/* ============================================================
   dsh-plugins · English copy
   ============================================================ */

import type { Dict } from './zh'

export const en: Dict = {
  nav: {
    plugins: 'Flagship',
    market: 'Market',
    features: 'Architecture',
    install: 'Install',
    ecosystem: 'Ecosystem',
    about: 'About',
    launcher: 'Launcher',
    news: 'News',
    join: 'Join Us',
    github: 'GitHub Org',
    search: 'Search commands or plugins',
    searchHint: 'Ctrl K',
    lang: '中文',
    langTitle: '切换到中文',
  },

  theme: {
    dark: 'Obsidian Dark',
    light: 'Porcelain Light',
    toggle: 'Toggle theme',
    switchToLight: 'Switch to light theme',
    switchToDark: 'Switch to dark theme',
  },

  palette: {
    title: 'Command Palette',
    placeholder: 'Search plugins, routes, or quick actions…',
    empty: 'No matching results',
    close: 'Close',
    hintNavigate: 'Navigate',
    hintOpen: 'Open',
    hintClose: 'Close',
    groups: {
      pages: 'Navigation',
      actions: 'Actions',
      plugins: 'Plugin Catalog',
    },
    actions: {
      toggleTheme: 'Toggle dark / light theme',
      toggleLang: 'Switch language (中文 / EN)',
      copyOrgUrl: 'Copy organization URL',
      openGithub: 'Open GitHub organization',
      openNpm: 'Open npm @dsh-plugin',
    },
    copied: 'Copied to clipboard',
  },

  drawer: {
    close: 'Close details',
    latest: 'Latest',
    stable: 'Stable',
    prerelease: 'Prerelease',
    engine: 'DSH Engine',
    updated: 'Updated',
    scope: 'Scope',
    source: 'Source',
    installTitle: 'Install Command',
    profilePlaceholder: 'Optional profile (e.g. default)',
    copyCmd: 'Copy command',
    copyPrompt: 'Copy agent prompt',
    copiedCmd: 'Command copied',
    copiedPrompt: 'Agent prompt copied',
    relationships: 'Dependencies & Conflicts',
    depends: 'Depends on',
    conflicts: 'Conflicts with',
    noRelationships: 'No explicit dependencies or conflicts declared.',
    versionsTitle: 'Version History',
    noVersions: 'No version records available.',
    links: {
      repo: 'GitHub Repo',
      homepage: 'Homepage',
      issues: 'Issues',
      npm: 'npm Package',
    },
  },

  hero: {
    eyebrow: 'OPEN SOURCE · DEEPSEEK HARNESS',
    titleA: 'Modular plugins for',
    titleB: 'that keep pace with every release',
    sub:
      'dsh-plugins builds small, sharp open-source packages around DeepSeek Harness model seams, workspace tools, ' +
      'and the Web UI — from version-aware adapters and CLI model bridges to an in-place Monaco editor, with zero core edits.',
    ctaMarket: 'Explore Market',
    ctaPlugins: 'View Flagship',
    ctaGithub: 'GitHub Org',
    ctaLauncher: 'Desktop Launcher',
    telemetryTitle: 'Catalog Telemetry',
    telemetryLive: 'Synced from static feed',
    terminal: {
      tabLoader: 'dsh-loader',
      tabAux: 'dsh-auxiliary',
      tabNexus: 'dsh-nexus',
      tabMonaco: 'dsh-monaco',
      prompt: '$',
      lineOk: 'Extension hooks registered · core untouched',
      lineReady: 'Restart host or refresh Web GUI to activate',
    },
  },

  stats: {
    plugins: 'Total plugins',
    dshPlugin: '@dsh-plugin',
    prism: '@dsh-prism',
    withIcons: 'Custom icons',
    updated: 'Last updated',
  },

  marquee: {
    label: 'Core & community plugin index',
    hint: 'Hover to pause, click any plugin to inspect',
  },

  plugins: {
    eyebrow: 'flagship plugins',
    title: 'Eight flagship packages from runtime to UI',
    lead: 'Each package solves one focused engineering problem: compatibility, routing, CLI bridging, review, or editing.',
    viewRepo: 'Repository',
    viewNpm: 'npm',
    inspect: 'Inspect',
    version: 'v',
    categories: {
      all: 'All',
      runtime: 'Runtime',
      routing: 'Model Routing',
      ui: 'UI Extensions',
      workflow: 'Workflow',
    },
    loader: {
      name: 'dsh-loader',
      tag: 'TypeScript · LGPL-3.0',
      tagline: 'Version-aware runtime compatibility layer isolating internal DSH API changes per patch.',
      desc:
        'Ships dedicated adapters for DSH 0.1.5 through 0.2.3 (including prereleases), providing stable host entrypoints, ' +
        'a client UI facade, and unified config-api so upgrades only bump the loader.',
      features: [
        { icon: 'layers', title: 'Per-patch adapters', desc: 'Covers 0.1.5–0.2.3 with same-major downward fallback and warnings' },
        { icon: 'safe', title: 'Stable surface', desc: 'Host via ctx.dshLoader, browser via stable facade and subpaths' },
        { icon: 'code', title: 'Decoupled internals', desc: 'Absorbs service renames and path moves behind adapter contracts' },
        { icon: 'settings', title: 'Unified config API', desc: 'Pairs with config-api for consistent forms and lifecycle cleanup' },
      ],
    },
    auxiliary: {
      name: 'dsh-auxiliary',
      tag: 'TypeScript · LGPL-3.0',
      tagline: 'Optional auxiliary model routes on ctx.llm for vision, compaction, and image generation.',
      desc:
        'Never replaces the primary conversation model. Targets DSH ^0.4.0-alpha.1 while deferring title, translation, ' +
        'timeline, and auto-review routing to the official auxiliary plugin.',
      features: [
        { icon: 'eye', title: 'Vision analysis', desc: 'inspect_image reads local images and forwards them to a vision model' },
        { icon: 'swap', title: 'Image handoff', desc: 'Lets text-only main models pass chat images through references' },
        { icon: 'storage', title: 'Context compaction', desc: 'Routes summaries to a cheaper, faster model for long sessions' },
        { icon: 'palette', title: 'Image generation', desc: 'Connects directly to OpenAI-compatible images endpoints' },
      ],
    },
    nexus: {
      name: 'dsh-nexus',
      tag: 'TypeScript · MIT',
      tagline: 'Registers local Codex, Claude Code, and Antigravity CLIs as native DSH providers.',
      desc:
        'Discovers live models and reasoning levels over native CLI protocols, bridges DSH tools via a loopback MCP server, ' +
        'and works in standard and PTC modes with zero dsh-loader dependency.',
      features: [
        { icon: 'link', title: 'Three native CLIs', desc: 'Exposes codex-cli, claude-cli, and agy-cli in the model selector' },
        { icon: 'tool', title: 'BridgeToolServer', desc: 'Disables CLI built-in tools and hands execution back to DSH approval' },
        { icon: 'dashboard', title: 'Context telemetry', desc: 'Forwards agy ACP usage_update occupancy for host meters' },
        { icon: 'check', title: 'Local-only reuse', desc: 'Bundles no binaries; missing or disabled CLIs stay hidden' },
      ],
    },
    claude: {
      name: 'dsh-claude-provider',
      tag: 'TypeScript · MIT',
      tagline: 'Dedicated Claude provider form, model presets, and per-model adaptive thinking.',
      desc:
        'Adds an Anthropic Messages provider form inside DSH model settings, auto-fetches model lists, ' +
        'and populates capacity and reasoning presets saved directly through native config.',
      features: [
        { icon: 'plus', title: 'Dedicated entry', desc: 'Manage multiple Claude providers with tailored connection fields' },
        { icon: 'bulb', title: 'Adaptive thinking', desc: 'Toggle adaptive effort per model with budget fallback when needed' },
        { icon: 'sync', title: 'Smart presets', desc: 'Infers effort modes and token budgets (low / medium / high) by model' },
        { icon: 'safe', title: 'Native persistence', desc: 'Writes clean settings consumed directly by DeepSeek Harness' },
      ],
    },
    buddy: {
      name: 'dsh-thought-buddy',
      tag: 'TypeScript · BSD-3-Clause',
      tagline: 'Client-side animated status avatar and synced typewriter bar for the Web GUI.',
      desc:
        'Pure SVG + requestAnimationFrame companion that blinks, morphs across 25 expressions, tracks theme polarity, ' +
        'and respects reduced-motion preferences with zero runtime dependencies.',
      features: [
        { icon: 'robot', title: 'Morphing avatar', desc: '25 expressions interpolated smoothly via spring motion' },
        { icon: 'code', title: 'Synced typewriter', desc: 'Rewrites status text character by character as state shifts' },
        { icon: 'sun', title: 'Theme & a11y', desc: 'Adapts to light/dark themes and prefers-reduced-motion' },
        { icon: 'thunder', title: 'Zero runtime deps', desc: 'Lightweight mount with preferences stored in localStorage' },
      ],
    },
    review: {
      name: 'dsh-code-review',
      tag: 'JavaScript · GPL-3.0',
      tagline: 'Turn-by-turn change review with a resizable diff sidebar and guarded undo.',
      desc:
        'Adds a structured changes view to completed turns: unified diff alongside a searchable file tree, ' +
        'syntax-aware highlighting, and snapshot-verified undo for shared workspaces.',
      features: [
        { icon: 'branch', title: 'Turn-level summary', desc: 'Inspect line counts and jump across changed files from chat' },
        { icon: 'layout', title: 'Resizable split pane', desc: 'Unified diff and file tree with persisted divider width' },
        { icon: 'code', title: 'Syntax highlighting', desc: 'Tokenization keeps multiline comments and strings accurate' },
        { icon: 'safe', title: 'Guarded undo', desc: 'Rejects stale or ambiguous rollbacks using content chains' },
      ],
    },
    approve: {
      name: 'dsh-approve-for-me',
      tag: 'JavaScript · MIT',
      tagline: 'Rule-based command auto-approval and lightweight model review, fail-closed by default.',
      desc:
        'Offers auto, full-auto, and never modes alongside approve-for-me and strict-review presets; ' +
        'timeouts or parse errors deny safely and hand control back after repeated denials.',
      features: [
        { icon: 'safe', title: 'Approval modes', desc: 'Switch between rule-based auto, full-auto, and deny-never' },
        { icon: 'eye', title: 'Model review', desc: 'Lightweight review model evaluates permission escalations' },
        { icon: 'warning', title: 'Fail-closed safety', desc: 'Timeouts and failures deny by default instead of approving' },
        { icon: 'thunder', title: 'Circuit breaker', desc: 'Returns control to a human after consecutive denials' },
      ],
    },
    monaco: {
      name: 'dsh-monaco',
      tag: 'TypeScript · LGPL-3.0',
      tagline: 'Brings Monaco editor to the right sidebar with in-place saving and 409 version guards.',
      desc:
        'Overrides code and text preview at extension priority while keeping per-tab undo stacks, cursors, and scroll positions. ' +
        'Disk saves carry the observed version and prompt explicitly on 409 conflicts.',
      features: [
        { icon: 'edit', title: 'In-place editing', desc: 'Ctrl/Cmd+S writes back to disk with unsaved indicators' },
        { icon: 'lock', title: '409 version guard', desc: 'Offers Reload or Overwrite explicitly on external edits' },
        { icon: 'palette', title: 'Theme tracking', desc: 'Derives editor, popup, and scrollbar colors from host tokens' },
        { icon: 'settings', title: 'Font & extensibility', desc: 'Follows host code font and opens language/theme hooks' },
      ],
    },
  },

  features: {
    eyebrow: 'architecture simulator',
    title: 'Write once, stay compatible across patches',
    lead:
      'Switch target DeepSeek Harness releases to compare how dsh-loader adapters map internal seams versus ' +
      'what breaks when a plugin binds directly to internal APIs.',
    modeLabel: 'Target host version',
    directLabel: 'Direct internal API',
    loaderLabel: 'Via dsh-loader adapter',
    statusOk: 'Compatible',
    statusWarn: 'Fallback (warn)',
    statusFail: 'Broken contract',
    mappingTitle: 'Adapter mapping trace',
    versions: [
      {
        id: '0.1.7',
        label: 'DSH 0.1.7',
        adapter: 'adapter-0.1.7',
        status: 'ok',
        summary: 'Exact 0.1.7 adapter match bridging HTTP and legacy settings slots.',
        directError: 'Hardcoded legacy service names break as soon as 0.2.x lands.',
        mappings: [
          { from: 'ctx.dshLoader.http', to: 'httpServer (0.1.7)' },
          { from: 'ctx.dshLoader.settings', to: 'settings.panel.legacy' },
          { from: 'ctx.dshLoader.llm', to: 'ctx.llm.register' },
        ],
      },
      {
        id: '0.2.2',
        label: 'DSH 0.2.2',
        adapter: 'adapter-0.2.2',
        status: 'ok',
        summary: 'Exact 0.2.2 adapter absorbing webServer rename and new provider-card slots.',
        directError: 'TypeError: ctx.httpServer is undefined (renamed to webServer)',
        mappings: [
          { from: 'ctx.dshLoader.http', to: 'webServer (0.2.2)' },
          { from: 'ctx.dshLoader.settings', to: 'settings.models.provider-card' },
          { from: 'ctx.dshLoader.llm', to: 'ctx.llm.registerAdapter' },
        ],
      },
      {
        id: '0.2.3',
        label: 'DSH 0.2.3',
        adapter: 'adapter-0.2.3',
        status: 'ok',
        summary: 'Exact 0.2.3 adapter enabling unified config-api forms.',
        directError: 'Missing export: legacy provider schema helper removed',
        mappings: [
          { from: 'ctx.dshLoader.http', to: 'webServer (0.2.3)' },
          { from: 'ctx.dshLoader.config', to: '@dsh-plugin/dsh-config-api' },
          { from: 'ctx.dshLoader.llm', to: 'ctx.llm.registerAdapter' },
        ],
      },
      {
        id: '0.2.4',
        label: 'DSH 0.2.4 (next)',
        adapter: 'fallback -> 0.2.3',
        status: 'warn',
        summary: 'No exact patch match; falls back to closest lower 0.2.3 adapter with a warning.',
        directError: 'Unhandled internal shift may fail host startup preflight.',
        mappings: [
          { from: 'ctx.dshLoader.http', to: 'webServer (via 0.2.3)' },
          { from: 'ctx.dshLoader.config', to: 'config-api (compat warn)' },
          { from: 'ctx.dshLoader.llm', to: 'ctx.llm.registerAdapter' },
        ],
      },
    ],
    how: 'Design principle',
    howText:
      'As official DSH extension seams stabilize (such as 0.4.0-alpha.1), plugins can rely on dsh-loader for cross-patch ' +
      'stability or bind directly to official APIs like dsh-nexus and dsh-monaco do to keep dependencies minimal.',
  },

  install: {
    eyebrow: 'quick install',
    title: 'Pick a plugin, copy the command or prompt',
    lead: 'Use standard dsh plugin add commands or hand a ready-to-verify prompt to your DSH agent.',
    tabCli: 'CLI Command',
    tabAgent: 'Agent Prompt',
    profileLabel: 'Target profile',
    profileDefault: 'default',
    steps: [
      { title: 'Choose a package', desc: 'Switch flagship tabs on the left or inspect any package in the market.' },
      { title: 'Run or delegate', desc: 'Run dsh plugin add in your terminal or paste the prompt to your DSH agent.' },
      { title: 'Restart or refresh', desc: 'Restart the host for server plugins; refresh the Web GUI for client-only ones.' },
    ],
    copy: 'Copy',
    copied: 'Copied',
    note: 'Tip: check each plugin engines.dsh range in the detail drawer to confirm host compatibility before installing.',
  },

  ecosystem: {
    eyebrow: 'ecosystem',
    title: 'Built with the DeepSeek Harness ecosystem',
    lead: 'From official documentation to the npm scope and community indexes, everything stays open and inspectable.',
    cards: [
      {
        title: 'DeepSeek Harness Docs',
        desc: 'Official extension points, Cordis plugin model, ctx.llm seams, and settings slots.',
        link: 'Read docs',
        href: 'https://deepseek-harness.github.io/deepseek-harness/',
      },
      {
        title: 'dsh-plugins GitHub Org',
        desc: 'Browse 40+ open-source repositories, CI release workflows, and issue trackers.',
        link: 'Visit org',
        href: 'https://github.com/dsh-plugins',
      },
      {
        title: 'npm · @dsh-plugin',
        desc: 'Published under the npm org scope with stable, dev prerelease, and Git sources.',
        link: 'View packages',
        href: 'https://www.npmjs.com/org/dsh-plugin',
      },
      {
        title: 'awesome-dsh-plugin',
        desc: 'Community-curated directory highlighting quality DeepSeek Harness plugins.',
        link: 'Open list',
        href: 'https://github.com/awesome-dsh-plugin/awesome-dsh-plugin',
      },
    ],
  },

  about: {
    eyebrow: 'about & faq',
    title: 'A focused, restrained open-source org',
    lead: 'Zero core edits, bilingual documentation, explicit engine ranges, and auditable open licenses.',
    points: [
      { icon: 'layers', title: 'Clear boundaries', desc: 'Each package owns a focused concern without hidden global patches.' },
      { icon: 'safe', title: 'Safety first', desc: 'Approvals, disk writes, and rendering default to fail-closed guards.' },
      { icon: 'book', title: 'Bilingual docs', desc: 'Core repositories maintain English and Chinese READMEs and guides.' },
      { icon: 'check', title: 'Open licenses', desc: 'MIT, BSD-3-Clause, LGPL-3.0, and GPL-3.0 for straightforward reuse.' },
    ],
    faqTitle: 'FAQ',
    faq: [
      {
        q: 'Do all plugins require dsh-loader?',
        a:
          'No. Packages spanning older patch releases use dsh-loader, ' +
          'while newer ones like dsh-nexus and dsh-monaco target official seams directly.',
      },
      {
        q: 'How do I check DSH version compatibility?',
        a: 'Open the Plugin Market or detail drawer to inspect the declared engines.dsh range and full version history.',
      },
      {
        q: 'What is the difference between @dsh-plugin and @dsh-prism?',
        a:
          '@dsh-plugin hosts standalone utilities; @dsh-prism focuses on ' +
          'coordinated multi-node workflows, memory, triggers, and orchestration.',
      },
      {
        q: 'Is dsh-plugins affiliated with DeepSeek?',
        a: 'No. It is an independent community open-source organization with no official affiliation or endorsement.',
      },
    ],
    maintainer: 'Maintainer',
  },

  market: {
    eyebrow: 'plugin market',
    title: 'Plugin Market',
    lead: 'Merges static metadata and version feeds with scope filters, stability toggles, search, and a detail drawer.',
    searchPlaceholder: 'Search by name, package ID, description, or DSH engine…',
    loading: 'Syncing plugin catalog…',
    error: 'Failed to load plugin catalog',
    retry: 'Retry',
    empty: 'No plugins match the current filters',
    resetFilters: 'Reset filters',
    resultCount: 'plugins',
    filters: {
      allScopes: 'All scopes',
      allStatus: 'All status',
      stableOnly: 'Has stable',
      prereleaseOnly: 'Prerelease only',
      withIcon: 'With icon',
      sortUpdated: 'Recently updated',
      sortName: 'Name A-Z',
      sortVersions: 'Most versions',
    },
    supports: 'DSH engine',
    depends: 'Depends on',
    conflicts: 'Conflicts with',
    repo: 'Repo',
    issues: 'Issues',
    npm: 'npm',
    stable: 'Stable',
    dev: 'Prerelease',
    latest: 'Latest',
    inspect: 'Details',
    copyInstall: 'Copy install command',
    copied: 'Command copied',
    supportTitle: 'Declared DSH engine range',
  },

  launcher: {
    eyebrow: 'desktop app · tauri 2 + rust',
    titleA: 'DSH',
    titleB: 'Launcher',
    sub: 'A multi-version, multi-instance desktop launcher for DeepSeek Harness',
    lead:
      'Install multiple @deepseek-ai/dsh releases into isolated directories, assign dedicated DSH_HOME paths, ' +
      'Profiles, and env overrides, and manage everything from one window with tray and autostart support.',
    version: 'v0.2.0',
    license: 'MIT',
    platforms: 'Windows · macOS · Linux',
    stack: 'Tauri 2 · Vue 3 · TypeScript · Rust · Arco Design Vue',
    ctaDownload: 'Download',
    ctaRepo: 'GitHub Repo',
    shotAlt: 'DSH Launcher main window screenshot',
    back: 'Back home',
    feat: {
      eyebrow: 'features',
      title: 'Multi-version ops in a single desktop window',
      lead: 'From installing releases to isolating instances and managing plugins, all tasks live under one roof.',
      items: [
        { icon: 'storage', title: 'Isolated installs', desc: 'Install multiple @deepseek-ai/dsh versions from npm without clashes.' },
        { icon: 'apps', title: 'Multi-instance', desc: 'Run several instances per version with independent Profiles and env vars.' },
        { icon: 'thunder', title: 'One-click launch', desc: 'Parses the dsh web URL and opens the GUI in its own webview window.' },
        { icon: 'edit', title: 'Env overrides', desc: 'Configure runtime variables per instance and inject on spawn.' },
        { icon: 'search', title: 'Built-in market', desc: 'Browse dsh-plug.in directly and install via a guided wizard.' },
        { icon: 'filter', title: 'Per-Profile control', desc: 'Toggle plugins individually or in bulk while hiding core packages.' },
        { icon: 'desktop', title: 'System tray', desc: 'Double-click running instances, manage Profiles, clean up on exit.' },
        { icon: 'check', title: 'Autostart', desc: 'Native Tauri autostart registration with close-to-tray behavior.' },
      ],
    },
    homes: {
      eyebrow: 'dsh_home',
      title: 'Three DSH_HOME isolation modes',
      lead: 'Choose full sharing, adopting your default setup, or clean per-instance isolation.',
      modes: [
        { icon: 'swap', title: 'Reuse existing', desc: 'Point multiple instances at a single existing DSH_HOME directory.' },
        { icon: 'apps', title: 'Adopt default', desc: 'Manage the existing ~/.dsh directory seamlessly inside the launcher.' },
        { icon: 'safe', title: 'Dedicated isolation', desc: 'Create clean isolated directories for testing new releases safely.' },
      ],
    },
    market: {
      eyebrow: 'plugin market',
      title: 'Three release channels, guided install',
      lead: 'Consumes the dsh-plug.in catalog directly and wires Profile configuration automatically.',
      channels: [
        { badge: 'R', name: 'Stable', desc: 'GitHub Releases / npm latest', tone: 'emerald' },
        { badge: 'B', name: 'Beta', desc: 'Pre-releases / npm next', tone: 'amber' },
        { badge: 'A', name: 'Latest commit', desc: 'Newest GitHub commit', tone: 'cobalt' },
      ],
      steps: ['Pick plugin', 'Pick channel & version', 'Pick instance & Profile', 'Queue & install'],
      note: 'Automatically permits buildScripts and registers package.json; non-bundle plugins add a cordis.patch.yml row.',
    },
    download: {
      eyebrow: 'download',
      title: 'Download prebuilt installers or build locally',
      lead: 'Releases ship cross-platform binaries; source builds run with a single command.',
      ctaReleases: 'Open Releases',
      ctaSource: 'View source',
      buildTitle: 'Build from source',
      buildNote: 'Requires: Node >= 20, pnpm, Rust stable, WebView2.',
      dataNote: 'Default Windows runtime data resides in %APPDATA%\\in.dsh-plug.dsh-launcher\\.',
    },
  },

  news: {
    eyebrow: 'release feed',
    title: 'DSH Release Feed',
    lead: 'Structured timeline of DeepSeek Harness releases, UX refinements, bug fixes, and migration notes.',
    searchPlaceholder: 'Filter by version, keyword, or @contributor…',
    loading: 'Loading release feed…',
    error: 'Failed to load release feed',
    retry: 'Retry',
    empty: 'No releases match your filter',
    allCategories: 'All categories',
    releasesCount: 'releases',
    contributors: 'Contributors',
    sourceNote: 'Source: /api/news.md',
    expand: 'Expand',
    collapse: 'Collapse',
  },

  cta: {
    title: 'Build with the DeepSeek Harness ecosystem',
    sub: 'Open an issue, send a PR, or start a new repository inside the dsh-plugins organization.',
    btnGithub: 'Visit GitHub Org',
    btnMarket: 'Open Market',
    btnIssue: 'File an Issue',
  },

  footer: {
    tagline: 'Plug into DeepSeek Harness.',
    colNav: 'Site',
    colLinks: 'Ecosystem',
    colLegal: 'License & Notice',
    github: 'GitHub Org',
    docs: 'DSH Official Docs',
    awesome: 'awesome-dsh-plugin',
    npm: 'npm @dsh-plugin',
    disclaimer: 'Independent community open-source org. Not an official DeepSeek product or affiliation.',
    rights: '© 2026 dsh-plugins organization. All rights reserved.',
  },
}
