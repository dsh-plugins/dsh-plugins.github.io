/* ============================================================
   dsh-plugins · 简体中文文案
   ============================================================ */

export const zh = {
  nav: {
    plugins: '核心插件',
    market: '插件市场',
    features: '兼容架构',
    install: '快速安装',
    ecosystem: '生态',
    about: '关于',
    launcher: '启动器',
    news: '动态',
    join: '加入我们',
    github: 'GitHub 组织',
    search: '搜索命令或插件',
    searchHint: 'Ctrl K',
    lang: 'EN',
    langTitle: 'Switch to English',
  },

  theme: {
    dark: '深海暗色',
    light: '瓷白浅色',
    toggle: '切换主题',
    switchToLight: '切换到浅色模式',
    switchToDark: '切换到深色模式',
  },

  palette: {
    title: '命令面板',
    placeholder: '搜索插件、页面或快捷操作…',
    empty: '未找到匹配项',
    close: '关闭',
    hintNavigate: '选择',
    hintOpen: '打开',
    hintClose: '关闭',
    groups: {
      pages: '页面导航',
      actions: '快捷操作',
      plugins: '插件目录',
    },
    actions: {
      toggleTheme: '切换深色 / 浅色主题',
      toggleLang: '切换界面语言 (中文 / EN)',
      copyOrgUrl: '复制组织地址',
      openGithub: '打开 GitHub 组织',
      openNpm: '打开 npm @dsh-plugin',
    },
    copied: '已复制到剪贴板',
  },

  drawer: {
    close: '关闭详情',
    latest: '最新版本',
    stable: '稳定版',
    prerelease: '预发布',
    engine: 'DSH 引擎',
    updated: '最近更新',
    scope: '作用域',
    source: '发布渠道',
    installTitle: '安装命令',
    profilePlaceholder: '可选：指定 profile（如 default）',
    copyCmd: '复制命令',
    copyPrompt: '复制 Agent 提示词',
    copiedCmd: '命令已复制',
    copiedPrompt: 'Agent 提示词已复制',
    relationships: '依赖与冲突',
    depends: '依赖',
    conflicts: '冲突',
    noRelationships: '无显式依赖或冲突声明。',
    versionsTitle: '版本历史',
    noVersions: '暂无版本记录。',
    links: {
      repo: 'GitHub 仓库',
      homepage: '项目主页',
      issues: 'Issues',
      npm: 'npm 包',
    },
  },

  hero: {
    eyebrow: '开源 · 面向 DeepSeek Harness',
    titleA: '为',
    titleB: '打造可演进的开源插件栈',
    sub:
      'dsh-plugins 围绕 DeepSeek Harness 的模型接缝、工作区工具与 Web 界面提供模块化插件：' +
      '从版本感知兼容层、CLI 原生模型桥接到 Monaco 编辑器，即插即用，无须修改宿主核心。',
    ctaMarket: '浏览插件市场',
    ctaPlugins: '查看核心插件',
    ctaGithub: 'GitHub 组织',
    ctaLauncher: '桌面启动器',
    telemetryTitle: '实时目录状态',
    telemetryLive: '已同步本地静态目录',
    terminal: {
      tabLoader: 'dsh-loader',
      tabAux: 'dsh-auxiliary',
      tabNexus: 'dsh-nexus',
      tabMonaco: 'dsh-monaco',
      prompt: '$',
      lineOk: '已注册扩展点，未改动宿主核心',
      lineReady: '重启或刷新 Web GUI 即可生效',
    },
  },

  stats: {
    plugins: '插件总数',
    dshPlugin: '@dsh-plugin 包',
    prism: '@dsh-prism 包',
    withIcons: '含专属图标',
    updated: '最近同步',
  },

  marquee: {
    label: '核心与社区插件索引',
    hint: '悬停暂停，点击任意插件查看详情',
  },

  plugins: {
    eyebrow: '核心插件',
    title: '八款核心插件，覆盖运行时到界面',
    lead: '每款插件聚焦单一工程问题：稳定兼容、模型路由、CLI 协议桥接、代码审查与就地编辑。',
    viewRepo: '查看仓库',
    viewNpm: 'npm',
    inspect: '查看详情',
    version: 'v',
    categories: {
      all: '全部',
      runtime: '运行时',
      routing: '模型路由',
      ui: '界面扩展',
      workflow: '研发流程',
    },
    loader: {
      name: 'dsh-loader',
      tag: 'TypeScript · LGPL-3.0',
      tagline: '版本感知的运行时兼容层，按 patch 适配宿主并隔离内部 API 变更。',
      desc:
        '为 0.1.5 至 0.2.3（含预发布）提供独立适配器，暴露稳定的宿主能力入口与客户端 UI facade，' +
        '并配套统一 config-api；宿主升级导致内部改名时，只需升级 loader。',
      features: [
        { icon: 'layers', title: '分 patch 适配器', desc: '覆盖 0.1.5–0.2.3 各分支，缺省时按同主版本向下回退并记录警告' },
        { icon: 'safe', title: '稳定能力入口', desc: '宿主侧经 ctx.dshLoader，客户端经稳定 facade 与子路径导入' },
        { icon: 'code', title: '解耦内部依赖', desc: '屏蔽服务改名与路径调整，插件无须直接耦合内部实现' },
        { icon: 'settings', title: '统一配置接口', desc: '配套 config-api 与统一配置表单，规范资源生命周期' },
      ],
    },
    auxiliary: {
      name: 'dsh-auxiliary',
      tag: 'TypeScript · LGPL-3.0',
      tagline: '在 ctx.llm 之上叠加辅助模型路由，把视觉、压缩与生图交给最合适的模型。',
      desc:
        '不替换主对话模型，每项能力均为独立可选路由。适配 DSH ^0.4.0-alpha.1；' +
        '标题、翻译、时间线与自动审查等已由官方插件接管的能力不再重复注册。',
      features: [
        { icon: 'eye', title: '视觉理解', desc: 'inspect_image 读取本地图片并转交视觉模型分析' },
        { icon: 'swap', title: '图像交接', desc: '纯文本主模型也能经文本引用处理会话图片' },
        { icon: 'storage', title: '上下文压缩', desc: '摘要调用走低成本高速模型，降低长会话开销' },
        { icon: 'palette', title: '图像生成', desc: '直连 OpenAI 兼容 images API 按需生成图片' },
      ],
    },
    nexus: {
      name: 'dsh-nexus',
      tag: 'TypeScript · MIT',
      tagline: '将本机 Codex、Claude Code 与 Antigravity CLI 注册为 DSH 原生模型提供方。',
      desc:
        '通过原生控制协议动态读取可用模型与推理强度，经临时回环 MCP 桥接服务透传 DSH 工具，' +
        '完整保留标准模式、PTC 模式、审批流与上下文压缩，零 dsh-loader 依赖。',
      features: [
        { icon: 'link', title: '三大 CLI 原生接入', desc: '支持 codex-cli、claude-cli 与 agy-cli，实时同步模型目录' },
        { icon: 'tool', title: 'BridgeToolServer', desc: '禁用 CLI 自带工具，安全移交 DSH ReactLoopAgent 执行与审批' },
        { icon: 'dashboard', title: '实时上下文占用', desc: '透传 agy ACP usage_update 绝对占用指标供仪表显示' },
        { icon: 'check', title: '仅复用本机 CLI', desc: '不内置二进制；未安装或禁用的提供方自动从菜单隐藏' },
      ],
    },
    claude: {
      name: 'dsh-claude-provider',
      tag: 'TypeScript · MIT',
      tagline: '专用 Claude 配置表单、模型预设与按模型自适应思考开关。',
      desc:
        '在设置页提供独立 Anthropic Messages 提供方入口，自动拉取模型列表并填充容量与推理预设。' +
        '支持在自适应思考与固定 token 预算之间按模型切换。',
      features: [
        { icon: 'plus', title: '独立 Claude 入口', desc: '支持添加多个 Claude 提供方并可视化配置参数' },
        { icon: 'bulb', title: '自适应思考开关', desc: '兼容模型可按任务自动调节思考量，非兼容模型回退预算模式' },
        { icon: 'sync', title: '预设自动填充', desc: '按模型族与版本推断推理档位和预算（low/medium/high）' },
        { icon: 'safe', title: '原生配置落盘', desc: '保存后直接交由 DeepSeek Harness 原生管线处理' },
      ],
    },
    buddy: {
      name: 'dsh-thought-buddy',
      tag: 'TypeScript · BSD-3-Clause',
      tagline: '面向 Web GUI 的实时动画状态伙伴与同步打字机状态栏。',
      desc:
        '纯客户端 SVG + requestAnimationFrame 插件：模型思考时展示多表情弹性形变头像与状态文案，' +
        '自动跟随明暗主题与减少动态偏好，零运行时依赖。',
      features: [
        { icon: 'robot', title: '弹性形变头像', desc: '25 种表情与眼环参数实时插值，自然眨眼与呼吸节奏' },
        { icon: 'code', title: '同步打字机文案', desc: '切换表情时状态提示逐字重写，直观反馈思考阶段' },
        { icon: 'sun', title: '主题与无障碍', desc: '跟随系统明暗配色，尊重 prefers-reduced-motion' },
        { icon: 'thunder', title: '零运行时依赖', desc: '纯客户端轻量挂载，状态偏好仅存本地 localStorage' },
      ],
    },
    review: {
      name: 'dsh-code-review',
      tag: 'JavaScript · GPL-3.0',
      tagline: '逐轮代码变更审查：变更摘要、可缩放 diff 侧边栏与守卫式撤销。',
      desc:
        '为完成的智能体回合提供结构化变更视图，左统一 diff、右可搜索文件树并支持语法高亮。' +
        '撤销操作带快照与版本校验，避免误覆盖共享工作区修改。',
      features: [
        { icon: 'branch', title: '回合级变更视图', desc: '统计增删行数，直接从对话跳转到对应文件改动' },
        { icon: 'layout', title: '双栏可缩放布局', desc: '统一 diff 与文件树同屏展示，分隔位置本地持久化' },
        { icon: 'code', title: '语法感知高亮', desc: '完整分词保留跨行注释与字符串状态' },
        { icon: 'safe', title: '守卫式撤销', desc: '基于快照与前后内容链校验，拒绝过期或冲突回滚' },
      ],
    },
    approve: {
      name: 'dsh-approve-for-me',
      tag: 'JavaScript · MIT',
      tagline: '规则化命令自动审核与轻量模型复核，默认遵循 fail-closed 安全原则。',
      desc:
        '提供 auto / full-auto / never 三档模式及 approve-for-me、strict-review 权限预设；' +
        '复核超时、调用失败或解析异常时一律拒绝并可在连续拦截后交回人工。',
      features: [
        { icon: 'safe', title: '多模式审批', desc: '规则匹配 auto、全自动 full-auto 与拒绝 never 灵活切换' },
        { icon: 'eye', title: '轻量模型复核', desc: '针对权限升级与工具调用给出结构化放行裁决' },
        { icon: 'warning', title: '失败安全机制', desc: '超时或异常默认拒绝，杜绝静默放行高危命令' },
        { icon: 'thunder', title: '连续拒绝熔断', desc: '触发阈值自动交还人工确认，避免会话空转阻塞' },
      ],
    },
    monaco: {
      name: 'dsh-monaco',
      tag: 'TypeScript · LGPL-3.0',
      tagline: '将 Monaco 编辑器引入右侧边栏，支持就地编辑与 409 版本守卫保存。',
      desc:
        '以 extension 优先级接管代码与文本文件预览，保留多标签撤销栈、光标与滚动位置。' +
        '写入时携带观测版本，若磁盘已被外部改动则返回 409 并提供明确冲突处理入口。',
      features: [
        { icon: 'edit', title: '就地编辑与保存', desc: 'Ctrl/Cmd+S 写回磁盘，未保存标签显示圆点并支持关闭确认' },
        { icon: 'lock', title: '409 版本守卫', desc: '冲突时给出「重新加载 / 仍然覆盖」双路径，拒绝静默覆盖' },
        { icon: 'palette', title: '跟随宿主主题', desc: '自动从主题变量派生编辑器、浮层与滚动条配色' },
        { icon: 'settings', title: '代码字体与扩展', desc: '同步宿主字体配置，并向其他插件开放语言与主题接口' },
      ],
    },
  },

  features: {
    eyebrow: '兼容架构模拟',
    title: '一次编写，跨版本稳态运行',
    lead:
      '切换目标 DeepSeek Harness 版本，实时观察 dsh-loader 适配器如何映射内部服务与模块接缝，' +
      '以及直接耦合内部 API 时会发生的断裂。',
    modeLabel: '模拟宿主版本',
    directLabel: '直接依赖内部 API',
    loaderLabel: '经由 dsh-loader 适配',
    statusOk: '兼容通过',
    statusWarn: '向下回退（警告）',
    statusFail: '接口断裂',
    mappingTitle: '适配器映射轨迹',
    versions: [
      {
        id: '0.1.7',
        label: 'DSH 0.1.7',
        adapter: 'adapter-0.1.7',
        status: 'ok',
        summary: '精确匹配 0.1.7 适配层，HTTP 与设置槽位无缝桥接。',
        directError: '直接引用旧服务名在 0.2.x 升级后将立即失效。',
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
        summary: '精确匹配 0.2.2 适配层，自动吸收 webServer 与新版模型槽位变化。',
        directError: 'TypeError: ctx.httpServer is undefined（已更名为 webServer）',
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
        summary: '精确匹配 0.2.3 适配层，并同步启用 config-api 统一表单协议。',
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
        summary: '未命中精确 patch，按同主版本向下回退至 0.2.3 并输出兼容性警告。',
        directError: '未捕获内部 API 变化，启动预检可能拒绝加载。',
        mappings: [
          { from: 'ctx.dshLoader.http', to: 'webServer (via 0.2.3)' },
          { from: 'ctx.dshLoader.config', to: 'config-api (compat warn)' },
          { from: 'ctx.dshLoader.llm', to: 'ctx.llm.registerAdapter' },
        ],
      },
    ],
    how: '设计原则',
    howText:
      '随着 DSH 核心扩展槽不断成熟（如 0.4.0-alpha.1 原生能力），插件既可基于 dsh-loader 获得跨 patch 兼容，' +
      '也可像 dsh-nexus 与 dsh-monaco 一样直接对接官方扩展点，保持依赖极简。',
  },

  install: {
    eyebrow: '快速安装',
    title: '选择插件，复制命令或交给 Agent',
    lead: '支持标准 dsh plugin add 命令，也提供可直接粘贴给 DSH Agent 的验证提示词。',
    tabCli: 'CLI 命令',
    tabAgent: 'Agent 提示词',
    profileLabel: '目标 Profile',
    profileDefault: 'default',
    steps: [
      { title: '选择目标插件', desc: '在左侧清单切换核心插件，或从插件市场打开任意包详情。' },
      { title: '执行或委派安装', desc: '在终端运行 dsh plugin add，或将提示词粘贴给 DSH Agent 自动校验。' },
      { title: '重启或刷新启用', desc: '宿主插件重启实例后生效；纯客户端插件刷新 Web GUI 即可使用。' },
    ],
    copy: '复制',
    copied: '已复制',
    note: '提示：安装前请确认目标插件声明的 engines.dsh 版本范围与当前宿主匹配；可在详情抽屉查看完整版本历史。',
  },

  ecosystem: {
    eyebrow: '生态系统',
    title: '与 DeepSeek Harness 生态协同演进',
    lead: '从官方文档、插件索引规范到 npm 作用域，所有仓库保持开放透明。',
    cards: [
      {
        title: 'DeepSeek Harness 文档',
        desc: '查阅官方扩展点、Cordis 插件模型、ctx.llm 接缝与新版设置槽位说明。',
        link: '阅读文档',
        href: 'https://deepseek-harness.github.io/deepseek-harness/',
      },
      {
        title: 'dsh-plugins GitHub 组织',
        desc: '浏览 40+ 开源仓库、CI 发布流水线、问题反馈与贡献指南。',
        link: '访问组织',
        href: 'https://github.com/dsh-plugins',
      },
      {
        title: 'npm · @dsh-plugin',
        desc: '统一发布于 npm 组织作用域，支持稳定版、dev 预发布与 Git 来源安装。',
        link: '浏览包列表',
        href: 'https://www.npmjs.com/org/dsh-plugin',
      },
      {
        title: 'awesome-dsh-plugin',
        desc: '社区维护的 DeepSeek Harness 插件精选索引，汇聚优质开源实现。',
        link: '查看索引',
        href: 'https://github.com/awesome-dsh-plugin/awesome-dsh-plugin',
      },
    ],
  },

  about: {
    eyebrow: '关于与问答',
    title: '小而克制的开源工程组织',
    lead: '保持对宿主核心零修改、双语文档清晰、版本范围透明、许可开放可审计。',
    points: [
      { icon: 'layers', title: '模块化边界', desc: '每个包聚焦清晰职责，不引入无关副作用或隐式全局补丁。' },
      { icon: 'safe', title: '安全优先', desc: '审批、保存与渲染默认采用 fail-closed 与版本守卫策略。' },
      { icon: 'book', title: '双语维护', desc: '核心仓库同步维护中英文 README、配置说明与升级提示。' },
      { icon: 'check', title: '开放许可', desc: '采用 MIT、BSD-3-Clause、LGPL-3.0 或 GPL-3.0，便于审查与再分发。' },
    ],
    faqTitle: '常见问题',
    faq: [
      {
        q: '所有插件都必须安装 dsh-loader 吗？',
        a: '不是。需要跨多个历史 patch 保持兼容的插件会依赖 dsh-loader；dsh-nexus、dsh-monaco 等直接面向新版官方扩展点的插件零 loader 依赖。',
      },
      {
        q: '如何判断某个插件是否支持我当前的 DSH 版本？',
        a: '打开插件市场或详情抽屉，即可看到最新版本声明的 engines.dsh 范围以及历史稳定版/预发布版列表。',
      },
      {
        q: '@dsh-plugin 和 @dsh-prism 有什么区别？',
        a: '@dsh-plugin 是通用插件作用域；@dsh-prism 聚焦多节点编排、记忆、网格协同、触发器与工作区注册等成套能力。',
      },
      {
        q: 'dsh-plugins 是 DeepSeek 官方组织吗？',
        a: '不是。dsh-plugins 是独立的社区开源组织，与 DeepSeek 无官方隶属或背书关系。',
      },
    ],
    maintainer: '维护者',
  },

  market: {
    eyebrow: '插件市场',
    title: '插件市场',
    lead: '合并静态元数据与版本索引，支持作用域筛选、状态过滤、关键词搜索与详情抽屉。',
    searchPlaceholder: '搜索插件名、包 ID、描述或 DSH 引擎范围…',
    loading: '正在同步插件目录…',
    error: '插件目录加载失败',
    retry: '重新加载',
    empty: '没有符合筛选条件的插件',
    resetFilters: '重置筛选',
    resultCount: '个插件',
    filters: {
      allScopes: '全部作用域',
      allStatus: '全部状态',
      stableOnly: '含稳定版',
      prereleaseOnly: '仅预发布',
      withIcon: '含图标',
      sortUpdated: '按最近更新',
      sortName: '按名称排序',
      sortVersions: '按版本数量',
    },
    supports: 'DSH 引擎',
    depends: '依赖',
    conflicts: '冲突',
    repo: '仓库',
    issues: 'Issues',
    npm: 'npm',
    stable: '稳定版',
    dev: '预发布',
    latest: '最新',
    inspect: '详情',
    copyInstall: '复制安装命令',
    copied: '已复制命令',
    supportTitle: '声明支持的 DSH 版本',
  },

  launcher: {
    eyebrow: '桌面应用 · Tauri 2 + Rust',
    titleA: 'DSH',
    titleB: 'Launcher',
    sub: '多版本、多实例的 DeepSeek Harness 桌面启动器',
    lead:
      '将多个 @deepseek-ai/dsh 版本安装到隔离目录，为每个实例配置独立 DSH_HOME、Profile 与环境变量；' +
      '内置插件市场、系统托盘与开机自启，统一管理日常开发与多版本测试。',
    version: 'v0.2.0',
    license: 'MIT',
    platforms: 'Windows · macOS · Linux',
    stack: 'Tauri 2 · Vue 3 · TypeScript · Rust · Arco Design Vue',
    ctaDownload: '下载安装包',
    ctaRepo: 'GitHub 仓库',
    shotAlt: 'DSH Launcher 主界面截图',
    back: '返回首页',
    feat: {
      eyebrow: '核心能力',
      title: '把多版本运维收进一个桌面窗口',
      lead: '从版本安装、实例隔离到插件管理，全部通过可视化界面完成。',
      items: [
        { icon: 'storage', title: '多版本隔离安装', desc: '从 npm 拉取多个 @deepseek-ai/dsh 版本至独立目录，互不干扰。' },
        { icon: 'apps', title: '多实例管理', desc: '同版本可创建多个实例，分别配置名称、Profile 与环境变量。' },
        { icon: 'thunder', title: '一键启动窗口', desc: '自动解析 dsh web 输出地址，在独立 Webview 窗口中打开。' },
        { icon: 'edit', title: '环境变量覆盖', desc: '按实例维护运行时环境变量，启动子进程时自动注入。' },
        { icon: 'search', title: '内置插件市场', desc: '直连 dsh-plug.in 目录，向导式安装到任意实例 Profile。' },
        { icon: 'filter', title: 'Profile 级控制', desc: '按 Profile 查看、批量启用或禁用插件，自动隐藏核心包。' },
        { icon: 'desktop', title: '系统托盘联动', desc: '双击直达运行实例，右键启停 Profile，退出自动清理进程。' },
        { icon: 'check', title: '开机自启', desc: '通过 Tauri autostart 插件真正注册，支持关闭最小化到托盘。' },
      ],
    },
    homes: {
      eyebrow: 'DSH_HOME 隔离',
      title: '三种 DSH_HOME 隔离模式',
      lead: '按场景选择完全共享、接管默认或专属隔离的数据目录。',
      modes: [
        { icon: 'swap', title: '复用已有', desc: '指向现成 DSH_HOME，多实例共享同一份配置与会话数据。' },
        { icon: 'apps', title: '收录默认', desc: '自动收录 ~/.dsh，平滑接管本机已有环境。' },
        { icon: 'safe', title: '专属隔离', desc: '新建独立数据目录并自动登记，测试版本互不污染。' },
      ],
    },
    market: {
      eyebrow: '插件市场',
      title: '三大发布渠道，向导式安装',
      lead: '直接消费 dsh-plug.in 插件索引，从筛选到写入配置一气呵成。',
      channels: [
        { badge: 'R', name: '稳定版', desc: 'GitHub Releases / npm latest', tone: 'emerald' },
        { badge: 'B', name: '测试版', desc: 'Pre-releases / npm next', tone: 'amber' },
        { badge: 'A', name: '最新提交', desc: 'GitHub 最新 commit', tone: 'cobalt' },
      ],
      steps: ['选择插件', '选择渠道与版本', '选择实例与 Profile', '创建任务并安装'],
      note: '自动处理 buildScripts 并在 Profile package.json 注册；非 bundle 插件同步写入 cordis.patch.yml。',
    },
    download: {
      eyebrow: '下载与构建',
      title: '下载预编译包或源码构建',
      lead: 'Releases 提供跨平台安装包；本地环境齐全时也可直接构建。',
      ctaReleases: '前往 Releases',
      ctaSource: '查看源码',
      buildTitle: '从源码构建',
      buildNote: '环境要求：Node >= 20、pnpm、Rust stable、WebView2。',
      dataNote: 'Windows 默认运行数据位于 %APPDATA%\\in.dsh-plug.dsh-launcher\\。',
    },
  },

  news: {
    eyebrow: '发布动态',
    title: 'DSH 发布动态',
    lead: '同步记录 DeepSeek Harness 版本发布、体验优化、问题修复与升级迁移要点。',
    searchPlaceholder: '筛选版本号、关键字或 @贡献者…',
    loading: '正在加载发布动态…',
    error: '发布动态加载失败',
    retry: '重新加载',
    empty: '没有匹配的发布记录',
    allCategories: '全部分类',
    releasesCount: '条版本记录',
    contributors: '贡献者',
    sourceNote: '数据源：/api/news.md',
    expand: '展开全文',
    collapse: '收起',
  },

  cta: {
    title: '一起构建 DeepSeek Harness 插件生态',
    sub: '欢迎提交 Issue、发起 PR，或在 dsh-plugins 组织下共同维护新的开源插件。',
    btnGithub: '访问 GitHub 组织',
    btnMarket: '打开插件市场',
    btnIssue: '提交 Issue',
  },

  footer: {
    tagline: 'Plug into DeepSeek Harness.',
    colNav: '站点',
    colLinks: '生态链接',
    colLegal: '许可与声明',
    github: 'GitHub 组织',
    docs: 'DSH 官方文档',
    awesome: 'awesome-dsh-plugin',
    npm: 'npm @dsh-plugin',
    disclaimer: '独立开源社区组织，非 DeepSeek 官方产品，亦无任何隶属或授权关系。',
    rights: '© 2026 dsh-plugins organization. All rights reserved.',
  },
}

export type Dict = typeof zh
