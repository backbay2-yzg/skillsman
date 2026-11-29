export type Locale = 'zh-CN' | 'en-US';

const zhCN = {
  appName: 'SkillsMan',
  portable: '便携模式',
  loadingApp: '正在加载 SkillsMan...',
  searchShortcutHint: '搜索 Skills、工作流、项目或命令 (Ctrl+K)',
  searchShort: '快速搜索...',
  syncAll: '立即同步全部',
  syncing: '同步中...',
  healthCheck: '健康检查',

  window: {
    primaryNav: '主导航',
    minimize: '最小化',
    maximize: '最大化',
    close: '关闭',
    switchToLight: '切换到浅色模式',
    switchToDark: '切换到深色模式',
    switchLanguage: '切换为 English',
    langToggleLabel: '中',
  },

  common: {
    cancel: '取消',
    save: '保存',
    add: '添加',
    delete: '删除',
    noMatchingItems: '未找到匹配项',
    clearFilters: '清空筛选',
    ready: '就绪',
    filesLabel: '文件列表',
    filesUnit: '个文件',
    stagesUnit: '个阶段',
    skillsUnit: '个技能',
    directSkillsUnit: '个直配技能',
    workflowsUnit: '个工作流',
    agentsUnit: '个 Agent',
    slugExists: 'Slug 已存在',
    syncErrorsPrefix: '同步出现错误',
    syncPartialErrors: '同步完成，但存在错误',
    syncPartialErrorsToast: '同步完成，但存在错误（{count}）：{first}',
    syncConflictsToast: '同步完成（保留了 {count} 处冲突目录）',
    syncSuccessToast: '同步完成：新建 {created} · 更新 {updated} · 清理 {removed}',
    healthCheckOk: '健康检查通过：未发现冲突、断链或漂移。',
    healthCheckIssues: '健康检查发现异常项',
    reposUpdated: '仓库已有更新',
    invalidRequired: '请填写必填项',
  },

  deployModes: {
    junction: '目录联接',
    copy: '文件复制',
    junctionDesc: '目录联接（免拷贝实时同步）',
    copyDesc: '真实文件复制（适合提交 Git / 容器）',
  },

  skillSources: {
    local: '本地自建',
    git: 'Git 仓库',
    market: '在线市场',
    adopted: '本机收编',
  },

  scopes: {
    global: '全局级',
    user: '用户级',
    project: '项目级',
  },

  traceSources: {
    global: '全局级',
    direct: '用户直配',
    project: '项目级',
    projectDirect: '项目直配',
    agentOverride: 'Agent 例外',
    workflowPrefix: '工作流',
    userWorkflowPrefix: '用户工作流',
    agentWorkflowPrefix: 'Agent 工作流',
  },

  issueKinds: {
    conflict: '冲突',
    drift: '内容漂移',
    brokenJunction: '联接断裂',
    missingTarget: '目标缺失',
    orphaned: '孤立部署',
  },

  statuses: {
    synced: '已同步',
    pending: '待同步',
    pendingRemove: '待清理',
    inactive: '未生效',
    conflict: '冲突',
  },

  palette: {
    actionSyncSub: '操作 · 同步全局、用户级与项目级目标目录',
    navigate: '跳转页面',
    skillPrefix: '技能',
    workflowPrefix: '工作流',
    projectPrefix: '项目',
  },

  nav: {
    dashboard: '总览',
    matrix: '分配矩阵',
    library: 'Skills 库',
    workflows: '工作流',
    projects: '项目管理',
    repos: '仓库与市场',
    agents: 'Agent 配置',
    docs: '使用指南',
    settings: '设置',
    toggleSidebar: '折叠 / 展开左侧栏',
    collapseSidebar: '收起侧边栏',
    expandSidebar: '展开侧边栏',
    switchToTop: '切换到顶部导航栏',
    switchToLeft: '切换到左侧导航栏',
    more: '更多页面',
  },

  dashboard: {
    title: '总览',
    subtitle: '查看 Skills 中央库、Agent 分发状态、工作流与待处理冲突',
    kpiSkills: '已入库 Skills',
    kpiAgents: '已启用 Agent',
    kpiProjects: '托管项目',
    kpiWorkflows: '工作流套件',
    quickGlobalWorkflows: '全局工作流快速开关',
    noWorkflows: '暂无工作流，前往「工作流」页面创建。',
    healthPanel: '状态与冲突处理',
    allHealthy: '所有目录联接、复制副本与工作流编排状态健康，暂无冲突或漂移。',
    backupOverwrite: '备份后覆盖',
    adoptToStore: '收编入库',
    forceSync: '强制覆盖同步',
    backedUpSynced: '已完成备份并同步',
    adoptedStore: '已收编进中央库',
    forcedSynced: '已从中央库强制同步',
    openFolder: '打开目录',
    recentRepos: '仓库更新动态',
    checkUpdates: '检查全部更新',
    hasUpdate: '有上游更新',
    upToDate: '已最新',
  },

  matrix: {
    title: '分配矩阵',
    subtitle: '直观查看并切换全局级、用户级与项目级跨 Agent 生效状态',
    scopeGlobal: '全局级',
    scopeUser: '用户级',
    scopeProject: '项目级',
    projectCol: '项目通用',
    filterAll: '全部条目',
    filterSkills: '仅 Skills',
    filterWorkflows: '仅工作流',
    colItem: 'Skill / 工作流',
    searchPlaceholder: '筛选名称或 slug...',
    selectProject: '选择项目',
    noProjectTip: '还没有添加项目，请先前往「项目管理」添加本地项目目录。',
    noItems: '暂无可分配的 Skills 或工作流。请先从「仓库与市场」下载或从「Skills 库」导入/新建。',
    globalBound: '全局',
    direct: '直配',
    inherited: '继承',
    muted: '屏蔽',
    conflict: '冲突',
    inactive: '未分配',
    workflowBadge: '工作流',
    muteAction: '在当前 Agent 屏蔽',
    unmuteAction: '取消屏蔽',
    userWorkflowHint: '该技能来自用户级工作流，请切换上方工作流行',
    agentWorkflowHint: '该技能来自单 Agent 例外工作流，请切换上方工作流行',
    legend: '图例：全局 = 所有启用 Agent 继承 · 继承 = 来自全局或工作流 · 直配 = 该层级独立分配 · 屏蔽 = 单 Agent 例外关闭',
  },

  library: {
    title: 'Skills 库',
    subtitle: '集中管理中央库里的所有 Skill，支持新建、导入、在线编辑与一键收编',
    newSkill: '新建 Skill',
    importFolder: '导入文件夹',
    importZip: '导入 ZIP',
    scanLocal: '扫描收编本机 Skills',
    allSources: '全部来源',
    srcLocal: '本地自建',
    srcGit: 'Git 仓库',
    srcMarket: '在线市场',
    srcAdopted: '本机收编',
    searchPlaceholder: '搜索名称、描述或标签...',
    emptyTitle: '中央库还没有 Skill',
    emptyDesc: '你可以点击上方「新建 Skill」、「导入文件夹/ZIP」，或扫描收编本机已有散落的 Skills。',
    adoptModalTitle: '发现本机已有散落 Skills',
    adoptModalDesc: '勾选要收编到 SkillsMan 中央库的 Skill（收编后会自动保留并接管原 Agent 的链接）：',
    adoptSelected: '收编选中项',
    noLocalFound: '未在已配置的 Agent 目录中发现尚未纳管的散落 Skills。',
    updateAvailable: '可更新',
    updateNow: '立即更新',
    importedToast: '已导入',
    createdToast: '已创建 Skill',
    adoptedCountToast: '已收编 {count} 个 Skill',
    namePlaceholder: '例如：Go 代码清洁审查',
    tagsPlaceholder: 'go, review, testing',
    descPlaceholder: '用于 Frontmatter 的简短说明',
    defaultBody: '## 适用场景\n\n描述触发使用此 Skill 的条件。\n\n## 执行规范\n\n1. 第一步\n2. 第二步\n',
  },

  workflows: {
    title: '工作流套件',
    subtitle: '按阶段组合多个 Skills 为可复用工作流，并支持一键绑定至全局、单 Agent 或项目',
    createWorkflow: '新建工作流',
    saveWorkflow: '保存工作流',
    deleteWorkflow: '删除工作流',
    wfName: '工作流名称',
    wfDesc: '工作流描述',
    wfColor: '标识颜色',
    generateGuide: '导出工作流编排指引 SKILL.md',
    generateGuideDesc: '开启后，部署该工作流时将自动生成 workflow-<slug>/SKILL.md 说明阶段顺序。',
    stagesTitle: '阶段编排',
    addStage: '添加阶段',
    stageName: '阶段名称',
    addSkillToStage: '+ 添加 Skill 到此阶段',
    quickBind: '快速绑定分配',
    bindGlobal: '全局级生效',
    bindUsers: '单 Agent 用户级',
    bindProjects: '项目级',
    emptySelect: '选择或新建一个工作流',
    defaultNewName: '新建工作流',
    defaultStages: ['规划', '实现', '验证'],
    stageDefaultPrefix: '阶段',
    nameRequired: '请输入工作流名称',
    savedToast: '已保存工作流',
    deletedToast: '已删除工作流',
    bindingUpdated: '已更新绑定并同步',
  },

  projects: {
    title: '项目管理',
    subtitle: '按本地项目独立配置启用 Agent、工作流套件、部署模式与 .gitignore 托管',
    addProject: '添加项目',
    scanWorkspace: '批量扫描工作区',
    noProjects: '尚未添加项目。点击「添加项目」或「批量扫描工作区」一键发现代码仓库。',
    enabledAgents: '项目启用的 Agents',
    boundWorkflows: '绑定工作流',
    directSkills: '项目直配 Skills',
    deployMode: '部署模式覆写',
    followAgent: '跟随 Agent 默认',
    junctionMode: '目录联接（免拷贝实时同步）',
    copyMode: '真实文件复制（适合提交 Git / 容器）',
    manageGitignore: '自动维护 .gitignore 托管区块',
    manageGitignoreDesc: '自动在项目 .gitignore 中写入并更新 SkillsMan 托管目录，避免污染 Git。',
    guideEnabled: '允许导出工作流指引文件',
    syncProject: '同步此项目',
    removeProject: '移除项目托管',
    agentOverrides: '单 Agent 例外覆写',
    extraSkillsLabel: '此 Agent 额外分配的 Skills',
    noSkillsInStore: '中央库暂无可用 Skills。',
    noScanCandidates: '所选工作区中未发现新的项目目录。',
    scanModalTitle: '扫描到以下项目目录',
    addSelected: '添加选中项目',
    addedToast: '已添加项目',
    batchAddedPrefix: '已添加',
    batchAddedUnit: '个项目',
    removedToast: '已移除项目',
    syncFailedToast: '同步项目 {name} 出错（{count}）：{first}',
    syncConflictsToast: '已同步 {name}（保留 {count} 处冲突）',
    syncSuccessToast: '已同步 {name}：新建 {created} · 更新 {updated} · 清理 {removed}',
    shortJunction: '目录联接',
    shortCopy: '文件复制',
  },

  repos: {
    title: '仓库与市场',
    subtitle: '管理 Git/GitHub Skill 仓库（支持单仓与 Monorepo）及在线 Registry 检索下载',
    tabGit: 'Git 仓库源',
    tabRegistry: '在线市场 (skills.sh)',
    builtinRegistryName: 'skills.sh 在线市场',
    urlPlaceholder: '输入 owner/repo 或 Git URL（如 anthropics/skills）',
    branchPlaceholder: '分支（可选，如 main）',
    addRepo: '添加并扫描',
    checkAllUpdates: '检查全部更新',
    refreshScan: '拉取并扫描',
    installSelected: '安装选中',
    installAll: '安装全部',
    installed: '已入库',
    notSyncedYet: '尚未克隆扫描，点击右侧「拉取并扫描」获取仓库内的 Skills。',
    emptyScannedRepo: '已完成克隆扫描，该仓库暂未发现 SKILL.md 技能包。',
    deleteRepo: '移除仓库源',
    deleteRegistry: '删除当前自定义源',
    searchRegistryPlaceholder: '输入关键词搜索 skills.sh（如 react, testing, go, commit）...',
    searchBtn: '搜索',
    addCustomRegistry: '添加自定义 JSON 源',
    registryName: '源名称',
    registryUrl: 'JSON URL（支持 {query} 占位符）',
    installBtn: '下载入库',
    installingBtn: '安装中...',
    installsUnit: '次安装',
    installsTitle: '安装次数',
    urlRequired: '请输入仓库地址或 owner/repo',
    customRegRequired: '请填写自定义源名称和 URL',
    syncedPrefix: '已同步',
    refreshedPrefix: '已刷新',
    installedPrefix: '已安装',
    installedCountToast: '已将 {count} 个 Skill 安装入库',
    deletedRepoToast: '已移除仓库源',
    addedRegistryToast: '已添加自定义源 {name}',
    deletedRegistryToast: '已删除自定义市场源',
  },

  agents: {
    title: 'Agent 配置',
    subtitle: '独立管理每个 AI Agent 的启用状态、用户级/项目级路径、默认部署模式与全局屏蔽项',
    redetect: '重新扫描本机 Agent',
    addCustom: '新增自定义 Agent',
    agentNameLabel: 'Agent 名称 *',
    namePlaceholder: '例如：Roo Code',
    userDirPlaceholder: '例如：~/.roo/skills',
    projectRelDirPlaceholder: '例如：.roo/skills',
    detectedBadge: '本机已检测',
    customBadge: '自定义',
    userDir: '用户级 Skills 目录',
    projectRelDir: '项目级相对目录',
    defaultMode: '默认部署模式',
    guideToggle: '允许工作流指引文件',
    mutedGlobal: '已屏蔽的全局项',
    noMuted: '无全局屏蔽项',
    workflowPrefix: '工作流',
    nameRequired: '请输入 Agent 名称',
    savedToast: '已保存 {name}',
    redetectedToast: '已刷新本机 Agent 检测结果',
    addedCustomToast: '已添加自定义 Agent',
    deletedCustomToast: '已删除自定义 Agent',
  },

  settings: {
    title: '设置',
    subtitle: '外观主题、数据目录与便携模式、网络代理与系统托盘行为',
    secAppearance: '外观与语言',
    themeLabel: '应用主题',
    themeDesc: '跟随 Windows 系统深/浅色模式，或手动指定界面主题',
    themeSystem: '跟随系统',
    themeLight: '浅色',
    themeDark: '深色',
    accentLabel: '跟随 Windows 强调色',
    accentDesc: '从当前系统 DWM 主题色自动提取高亮色',
    langLabel: '界面语言',
    langDesc: '切换简体中文或 English 界面（托盘菜单同步切换）',
    navPosLabel: '导航栏位置',
    navPosDesc: '将主导航菜单放在左侧边栏或顶部单行标题栏（也可点击右上角布局按钮一键互切）',
    navLeft: '左侧栏',
    navTop: '顶部栏',
    secStorage: '中央库与便携模式',
    storePathLabel: '当前数据根目录',
    portableOn: '当前处于绿色便携模式（检测到 portable 标记或同级 data 目录）',
    portableOff: '当前为标准用户目录模式（可将 portable 空文件置于 exe 同级目录以开启便携模式）',
    customRootLabel: '自定义中央库路径',
    customRootDesc: '修改标准模式下的存储目录（留空则默认 ~/.skillsman）',
    chooseDir: '选择目录',
    openDir: '打开目录',
    secNetwork: '网络、代理与 GitHub',
    proxyLabel: 'HTTP / SOCKS5 代理',
    proxyDesc: '用于 git clone 与 skills.sh 检索，例如 http://127.0.0.1:7890',
    mirrorLabel: 'GitHub 加速镜像前缀',
    mirrorDesc: '可选，自动拼接到 github.com 仓库地址前，例如 https://gh-proxy.com/',
    tokenLabel: 'GitHub Personal Access Token',
    tokenDesc: '可选，用于拉取私有仓库或提高 API 请求限额',
    secTray: '系统托盘与后台行为',
    closeToTrayLabel: '关闭窗口时隐藏到系统托盘',
    closeToTrayDesc: '关闭主窗口后保持后台轻量化驻留，从托盘图标可秒开或快速切换工作流',
    autoStartLabel: '开机静默自启',
    autoStartDesc: '随 Windows 登录自动在后台托盘启动（--minimized）',
    autoUpdateLabel: '后台定时检查仓库更新',
    autoUpdateDesc: '按设定间隔低功耗检查已缓存 Git 仓库是否有新提交',
    intervalLabel: '检查间隔（分钟）',
    editorLabel: '外部编辑器命令',
    editorDesc: '留空则自动探测 VS Code (code) 或系统默认编辑器',
    saveBtn: '保存设置',
    savedToast: '设置已保存',
    aboutDesc: 'Go + Wails v3 + React · Windows 11 Fluent Mica · 原生系统托盘',
  },

  drawer: {
    preview: '预览',
    edit: '编辑',
    trace: '生效链路',
    openFolder: '打开目录',
    openExternal: '外部编辑器',
    save: '保存并同步',
    delete: '删除 Skill',
    deleteConfirm: '确认从中央库删除此 Skill？相关联接与副本也会一并安全清理。',
    name: '名称',
    description: '描述',
    author: '作者',
    version: '版本',
    tags: '标签（逗号分隔）',
    markdownBody: 'SKILL.md 正文',
    noTrace: '此 Skill 目前未分配给任何 Agent 或项目。',
    loading: '正在读取 Skill 内容...',
    updatedToast: '已从上游仓库更新',
    deletedToast: '已删除',
    statusSynced: '已同步',
    statusPending: '待同步',
    statusPendingRemove: '待清理',
    statusInactive: '未生效',
  },

  docs: {
    title: '使用指南与功能文档',
    subtitle: '从零上手到多项目隔离，按章聚焦阅读与功能速查',
    openedBrowserToast: '已在默认浏览器中打开离线文档',
    openGuideBtn: '3 分钟小白上手指南',
    onboardingTitle: '第一次使用 SkillsMan？从这里快速开始',
    onboardingDesc: '你的中央库还是空的。推荐先花 3 分钟看看小白案例教程（支持一键创建练习用示例 Skill），或者直接去市场/扫描本机技能。',
    openBrowserShort: '在浏览器打开文档',
    quickJumpModules: '界面功能模块',
    quickJumpSpecs: 'Agent 路径与核心机制',
    scenarioLabel: '适用场景：',
    goalLabel: '达成目标：',
    goPracticeBtn: '去操作',
    openBrowserCmd: '在默认浏览器打开离线使用文档',
    openBrowserCmdSub: '操作 · 打开离线双语 HTML 使用指南与功能文档',
  },
};

const enUS: typeof zhCN = {
  appName: 'SkillsMan',
  portable: 'Portable',
  loadingApp: 'Loading SkillsMan...',
  searchShortcutHint: 'Search skills, workflows, projects or actions (Ctrl+K)',
  searchShort: 'Search...',
  syncAll: 'Sync All',
  syncing: 'Syncing...',
  healthCheck: 'Health Check',

  window: {
    primaryNav: 'Primary navigation',
    minimize: 'Minimize',
    maximize: 'Maximize',
    close: 'Close',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    switchLanguage: 'Switch to 简体中文',
    langToggleLabel: 'EN',
  },

  common: {
    cancel: 'Cancel',
    save: 'Save',
    add: 'Add',
    delete: 'Delete',
    noMatchingItems: 'No matching items',
    clearFilters: 'Clear Filters',
    ready: 'Ready',
    filesLabel: 'Files',
    filesUnit: 'files',
    stagesUnit: 'stages',
    skillsUnit: 'skills',
    directSkillsUnit: 'direct skills',
    workflowsUnit: 'workflows',
    agentsUnit: 'Agents',
    slugExists: 'Slug exists',
    syncErrorsPrefix: 'Sync errors',
    syncPartialErrors: 'Synced with errors',
    syncPartialErrorsToast: 'Synced with {count} error(s): {first}',
    syncConflictsToast: 'Synced with {count} conflict(s) protected',
    syncSuccessToast: 'Synced: +{created} / ~{updated} / -{removed}',
    healthCheckOk: 'Health check passed: no conflicts, broken junctions, or drift.',
    healthCheckIssues: 'Health check found issues',
    reposUpdated: 'Repos updated',
    invalidRequired: 'Please fill in the required field',
  },

  deployModes: {
    junction: 'Junction',
    copy: 'Copy',
    junctionDesc: 'Windows Junction (Zero-copy live link)',
    copyDesc: 'Real File Copy (Git-friendly / Containers)',
  },

  skillSources: {
    local: 'Local',
    git: 'Git',
    market: 'Market',
    adopted: 'Adopted',
  },

  scopes: {
    global: 'Global',
    user: 'User',
    project: 'Project',
  },

  traceSources: {
    global: 'Global',
    direct: 'Direct',
    project: 'Project',
    projectDirect: 'Project Direct',
    agentOverride: 'Agent Override',
    workflowPrefix: 'Workflow',
    userWorkflowPrefix: 'User Workflow',
    agentWorkflowPrefix: 'Agent Workflow',
  },

  issueKinds: {
    conflict: 'Conflict',
    drift: 'Drift',
    brokenJunction: 'Broken Junction',
    missingTarget: 'Missing Target',
    orphaned: 'Orphaned',
  },

  statuses: {
    synced: 'Synced',
    pending: 'Pending',
    pendingRemove: 'Pending Removal',
    inactive: 'Inactive',
    conflict: 'Conflict',
  },

  palette: {
    actionSyncSub: 'Action · Deploy Global, User & Project targets',
    navigate: 'Navigate',
    skillPrefix: 'Skill',
    workflowPrefix: 'Workflow',
    projectPrefix: 'Project',
  },

  nav: {
    dashboard: 'Overview',
    matrix: 'Matrix',
    library: 'Skills Library',
    workflows: 'Workflows',
    projects: 'Projects',
    repos: 'Repos & Market',
    agents: 'Agents',
    docs: 'Guide & Docs',
    settings: 'Settings',
    toggleSidebar: 'Collapse / expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    switchToTop: 'Switch to top navigation bar',
    switchToLeft: 'Switch to left sidebar',
    more: 'More pages',
  },

  dashboard: {
    title: 'Overview',
    subtitle: 'Monitor central skill library, agent distribution, workflows, and conflicts',
    kpiSkills: 'Stored Skills',
    kpiAgents: 'Enabled Agents',
    kpiProjects: 'Projects',
    kpiWorkflows: 'Workflows',
    quickGlobalWorkflows: 'Quick Global Workflows',
    noWorkflows: 'No workflows yet. Create one on the Workflows page.',
    healthPanel: 'Health & Conflicts',
    allHealthy: 'All junctions, copies, and workflow guides are healthy with zero conflicts.',
    backupOverwrite: 'Backup & Overwrite',
    adoptToStore: 'Adopt to Store',
    forceSync: 'Force Sync Copy',
    backedUpSynced: 'Backed up and synced',
    adoptedStore: 'Adopted into central store',
    forcedSynced: 'Synced target from central store',
    openFolder: 'Open Folder',
    recentRepos: 'Repository Status',
    checkUpdates: 'Check All Updates',
    hasUpdate: 'Update Available',
    upToDate: 'Up to date',
  },

  matrix: {
    title: 'Assignment Matrix',
    subtitle: 'Inspect and toggle Global, User-level, and Project-level assignments per Agent',
    scopeGlobal: 'Global',
    scopeUser: 'User Level',
    scopeProject: 'Project Level',
    projectCol: 'Project',
    filterAll: 'All Items',
    filterSkills: 'Skills Only',
    filterWorkflows: 'Workflows Only',
    colItem: 'Skill / Workflow',
    searchPlaceholder: 'Filter by name or slug...',
    selectProject: 'Select project',
    noProjectTip: 'No projects added yet. Add a local folder in Projects first.',
    noItems: 'No skills or workflows yet. Download from Repos & Market or create/import in Skills Library.',
    globalBound: 'Global',
    direct: 'Direct',
    inherited: 'Inherited',
    muted: 'Muted',
    conflict: 'Conflict',
    inactive: 'Off',
    workflowBadge: 'Workflow',
    muteAction: 'Mute for this Agent',
    unmuteAction: 'Unmute',
    userWorkflowHint: 'Inherited from a user-level workflow; toggle the workflow row above',
    agentWorkflowHint: 'Inherited from an agent override workflow; toggle the workflow row above',
    legend: 'Legend: Global = inherited by enabled agents · Inherited = from Global or Workflow · Direct = assigned here · Muted = overridden off',
  },

  library: {
    title: 'Skills Library',
    subtitle: 'Manage canonical skills in the central store: create, import, edit, or adopt local skills',
    newSkill: 'New Skill',
    importFolder: 'Import Folder',
    importZip: 'Import ZIP',
    scanLocal: 'Adopt Local Skills',
    allSources: 'All Sources',
    srcLocal: 'Local',
    srcGit: 'Git',
    srcMarket: 'Market',
    srcAdopted: 'Adopted',
    searchPlaceholder: 'Search name, description or tags...',
    emptyTitle: 'Your skill store is empty',
    emptyDesc: 'Click New Skill, Import Folder/ZIP, or scan existing unmanaged agent directories.',
    adoptModalTitle: 'Unmanaged Local Skills Found',
    adoptModalDesc: 'Select skills to adopt into SkillsMan central store (origin agent links will be preserved automatically):',
    adoptSelected: 'Adopt Selected',
    noLocalFound: 'No unmanaged local skills found in configured agent directories.',
    updateAvailable: 'Update Ready',
    updateNow: 'Update',
    importedToast: 'Imported',
    createdToast: 'Created skill',
    adoptedCountToast: 'Adopted {count} skill(s)',
    namePlaceholder: 'e.g. Go Clean Reviewer',
    tagsPlaceholder: 'go, review, testing',
    descPlaceholder: 'Short summary for frontmatter',
    defaultBody: '## When to use\n\nDescribe the trigger conditions for this skill.\n\n## Instructions\n\n1. Step one\n2. Step two\n',
  },

  workflows: {
    title: 'Workflow Stacks',
    subtitle: 'Organize skills into ordered stages and bind reusable workflows to Global, Agents, or Projects',
    createWorkflow: 'New Workflow',
    saveWorkflow: 'Save Workflow',
    deleteWorkflow: 'Delete Workflow',
    wfName: 'Workflow Name',
    wfDesc: 'Description',
    wfColor: 'Accent Color',
    generateGuide: 'Generate workflow guide SKILL.md',
    generateGuideDesc: 'Automatically emit workflow-<slug>/SKILL.md describing stage order when deployed.',
    stagesTitle: 'Stages',
    addStage: 'Add Stage',
    stageName: 'Stage Name',
    addSkillToStage: '+ Add Skill to Stage',
    quickBind: 'Quick Bindings',
    bindGlobal: 'Global Scope',
    bindUsers: 'User Agents',
    bindProjects: 'Projects',
    emptySelect: 'Select or create a workflow',
    defaultNewName: 'New Workflow',
    defaultStages: ['Plan', 'Build', 'Verify'],
    stageDefaultPrefix: 'Stage',
    nameRequired: 'Workflow name is required',
    savedToast: 'Saved workflow',
    deletedToast: 'Deleted workflow',
    bindingUpdated: 'Updated binding & synced',
  },

  projects: {
    title: 'Projects',
    subtitle: 'Configure enabled agents, workflow stacks, deploy mode, and .gitignore automation per project',
    addProject: 'Add Project',
    scanWorkspace: 'Scan Workspace',
    noProjects: 'No projects yet. Add a folder or scan a workspace directory.',
    enabledAgents: 'Enabled Agents',
    boundWorkflows: 'Bound Workflows',
    directSkills: 'Direct Project Skills',
    deployMode: 'Deploy Mode Override',
    followAgent: 'Follow Agent Default',
    junctionMode: 'Windows Junction (Zero-copy live link)',
    copyMode: 'Real File Copy (Git-friendly / Containers)',
    manageGitignore: 'Auto-manage .gitignore block',
    manageGitignoreDesc: 'Keep SkillsMan-managed paths inside a dedicated .gitignore section.',
    guideEnabled: 'Allow workflow orchestration guides',
    syncProject: 'Sync Project',
    removeProject: 'Remove Project',
    agentOverrides: 'Per-Agent Overrides',
    extraSkillsLabel: 'Extra Skills for this Agent',
    noSkillsInStore: 'No skills in store.',
    noScanCandidates: 'No new project directories found in selected workspace.',
    scanModalTitle: 'Discovered Project Directories',
    addSelected: 'Add Selected Projects',
    addedToast: 'Added project',
    batchAddedPrefix: 'Added',
    batchAddedUnit: 'project(s)',
    removedToast: 'Removed',
    syncFailedToast: 'Sync {name} failed ({count}): {first}',
    syncConflictsToast: 'Synced {name} with {count} conflict(s)',
    syncSuccessToast: 'Synced {name}: +{created} / ~{updated} / -{removed}',
    shortJunction: 'Junction',
    shortCopy: 'Copy',
  },

  repos: {
    title: 'Repos & Market',
    subtitle: 'Manage Git/GitHub skill repos (single or monorepo) and search online registries',
    tabGit: 'Git Repositories',
    tabRegistry: 'Online Market (skills.sh)',
    builtinRegistryName: 'skills.sh Market',
    urlPlaceholder: 'Enter owner/repo or Git URL (e.g. anthropics/skills)',
    branchPlaceholder: 'Branch (optional, e.g. main)',
    addRepo: 'Add & Scan',
    checkAllUpdates: 'Check All Updates',
    refreshScan: 'Pull & Scan',
    installSelected: 'Install Selected',
    installAll: 'Install All',
    installed: 'Installed',
    notSyncedYet: 'Not cloned yet. Click Pull & Scan to discover SKILL.md packages.',
    emptyScannedRepo: 'Scanned repository, but no SKILL.md packages were found.',
    deleteRepo: 'Remove repository',
    deleteRegistry: 'Delete custom registry',
    searchRegistryPlaceholder: 'Search skills.sh (e.g. react, testing, go, commit)...',
    searchBtn: 'Search',
    addCustomRegistry: 'Add Custom JSON Registry',
    registryName: 'Registry Name',
    registryUrl: 'JSON URL (supports {query})',
    installBtn: 'Install',
    installingBtn: 'Installing...',
    installsUnit: 'installs',
    installsTitle: 'Installs',
    urlRequired: 'Repository URL or owner/repo is required',
    customRegRequired: 'Registry name and URL are required',
    syncedPrefix: 'Synced',
    refreshedPrefix: 'Refreshed',
    installedPrefix: 'Installed',
    installedCountToast: 'Installed {count} skill(s) into central store',
    deletedRepoToast: 'Removed repository source',
    addedRegistryToast: 'Added registry {name}',
    deletedRegistryToast: 'Deleted custom registry',
  },

  agents: {
    title: 'Agents',
    subtitle: 'Configure each AI agent’s enable state, user/project paths, deploy mode, and global mutes',
    redetect: 'Redetect Installed Agents',
    addCustom: 'Add Custom Agent',
    agentNameLabel: 'Agent Name *',
    namePlaceholder: 'e.g. Roo Code',
    userDirPlaceholder: 'e.g. ~/.roo/skills',
    projectRelDirPlaceholder: 'e.g. .roo/skills',
    detectedBadge: 'Detected',
    customBadge: 'Custom',
    userDir: 'User Skills Directory',
    projectRelDir: 'Project Relative Directory',
    defaultMode: 'Default Deploy Mode',
    guideToggle: 'Emit Workflow Guide',
    mutedGlobal: 'Muted Global Items',
    noMuted: 'No muted global items',
    workflowPrefix: 'Workflow',
    nameRequired: 'Agent name is required',
    savedToast: 'Saved {name}',
    redetectedToast: 'Agent detection refreshed',
    addedCustomToast: 'Added custom agent',
    deletedCustomToast: 'Deleted custom agent',
  },

  settings: {
    title: 'Settings',
    subtitle: 'Appearance, data storage & portable mode, network proxy, and tray behavior',
    secAppearance: 'Appearance & Language',
    themeLabel: 'Theme',
    themeDesc: 'Follow Windows system light/dark mode or override explicitly',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    accentLabel: 'Follow Windows Accent Color',
    accentDesc: 'Sync highlight colors with Windows DWM accent color',
    langLabel: 'Language',
    langDesc: 'Switch between Simplified Chinese and English (syncs tray menu)',
    navPosLabel: 'Navigation Layout',
    navPosDesc: 'Place navigation on the left sidebar or merged into the single-row top title bar (or click the top-right layout toggle)',
    navLeft: 'Left Sidebar',
    navTop: 'Top Bar',
    secStorage: 'Central Store & Portable Mode',
    storePathLabel: 'Active Data Root',
    portableOn: 'Running in Portable Mode (detected portable marker or local data/ folder)',
    portableOff: 'Running in Standard Mode (place an empty "portable" file next to the exe for portable mode)',
    customRootLabel: 'Custom Store Root',
    customRootDesc: 'Override standard store path (empty defaults to ~/.skillsman)',
    chooseDir: 'Browse',
    openDir: 'Open Folder',
    secNetwork: 'Network, Proxy & GitHub',
    proxyLabel: 'HTTP / SOCKS5 Proxy',
    proxyDesc: 'Used for git clone and skills.sh requests, e.g. http://127.0.0.1:7890',
    mirrorLabel: 'GitHub Mirror Prefix',
    mirrorDesc: 'Optional prefix prepended to github.com URLs, e.g. https://gh-proxy.com/',
    tokenLabel: 'GitHub Personal Access Token',
    tokenDesc: 'Optional token for private repositories and higher rate limits',
    secTray: 'System Tray & Background',
    closeToTrayLabel: 'Minimize to tray on close',
    closeToTrayDesc: 'Keep running silently in Windows system tray when window is closed',
    autoStartLabel: 'Start minimized at Windows logon',
    autoStartDesc: 'Launch silently in background (--minimized) via HKCU Run key',
    autoUpdateLabel: 'Background update checks',
    autoUpdateDesc: 'Periodically check cached Git repositories for new upstream commits',
    intervalLabel: 'Check interval (minutes)',
    editorLabel: 'External Editor Command',
    editorDesc: 'Leave empty to auto-detect VS Code or default OS association',
    saveBtn: 'Save Settings',
    savedToast: 'Settings saved',
    aboutDesc: 'Go + Wails v3 + React · Windows 11 Fluent Mica · Native System Tray',
  },

  drawer: {
    preview: 'Preview',
    edit: 'Edit',
    trace: 'Effective Trace',
    openFolder: 'Open Folder',
    openExternal: 'External Editor',
    save: 'Save & Sync',
    delete: 'Delete Skill',
    deleteConfirm: 'Delete this skill from central store? Managed links and copies will be cleaned up safely.',
    name: 'Name',
    description: 'Description',
    author: 'Author',
    version: 'Version',
    tags: 'Tags (comma separated)',
    markdownBody: 'SKILL.md Body',
    noTrace: 'This skill is not currently assigned to any agent or project.',
    loading: 'Loading skill content...',
    updatedToast: 'Updated from upstream',
    deletedToast: 'Deleted',
    statusSynced: 'Synced',
    statusPending: 'Pending',
    statusPendingRemove: 'Pending Removal',
    statusInactive: 'Inactive',
  },

  docs: {
    title: 'Guide & Feature Docs',
    subtitle: 'From first setup to multi-repo isolation—read one focused chapter at a time',
    openedBrowserToast: 'Opened offline docs in your browser',
    openGuideBtn: '3-Min Beginner Guide',
    onboardingTitle: 'New to SkillsMan? Start here in 3 minutes',
    onboardingDesc: 'Your central store is empty. Follow our beginner walkthrough (with a safe one-click demo Skill sandbox) or head straight to Repos & Market.',
    openBrowserShort: 'Open Docs in Browser',
    quickJumpModules: 'UI Modules',
    quickJumpSpecs: 'Agent Paths & Mechanisms',
    scenarioLabel: 'Scenario:',
    goalLabel: 'Goal:',
    goPracticeBtn: 'Try it',
    openBrowserCmd: 'Open Offline Guide & Docs in Browser',
    openBrowserCmdSub: 'Action · Launch standalone bilingual HTML documentation',
  },
};

export type Translations = typeof zhCN;

export function getTranslations(lang: string | undefined): Translations {
  return lang === 'en-US' ? enUS : zhCN;
}

export function formatDeployMode(mode: string | undefined, t: Translations): string {
  if (mode === 'copy') return t.deployModes.copy;
  if (mode === 'junction') return t.deployModes.junction;
  return mode || '';
}

export function formatSkillSource(sourceType: string | undefined, t: Translations): string {
  switch (sourceType) {
    case 'local':
      return t.skillSources.local;
    case 'git':
      return t.skillSources.git;
    case 'registry':
    case 'market':
      return t.skillSources.market;
    case 'adopted':
      return t.skillSources.adopted;
    default:
      return sourceType || '';
  }
}

export function formatScope(scope: string | undefined, t: Translations): string {
  switch (scope) {
    case 'global':
      return t.scopes.global;
    case 'user':
      return t.scopes.user;
    case 'project':
      return t.scopes.project;
    default:
      return scope || '';
  }
}

export function formatTraceSource(source: string, t: Translations): string {
  if (source === 'global') return t.traceSources.global;
  if (source === 'direct') return t.traceSources.direct;
  if (source === 'project') return t.traceSources.project;
  if (source === 'project-direct') return t.traceSources.projectDirect;
  if (source === 'agent-override') return t.traceSources.agentOverride;
  if (source.startsWith('workflow:')) {
    return `${t.traceSources.workflowPrefix}: ${source.slice('workflow:'.length)}`;
  }
  if (source.startsWith('user-workflow:')) {
    return `${t.traceSources.userWorkflowPrefix}: ${source.slice('user-workflow:'.length)}`;
  }
  if (source.startsWith('agent-workflow:')) {
    return `${t.traceSources.agentWorkflowPrefix}: ${source.slice('agent-workflow:'.length)}`;
  }
  return source;
}

export function formatIssueKind(kind: string | undefined, t: Translations): string {
  switch (kind) {
    case 'conflict':
      return t.issueKinds.conflict;
    case 'drift':
      return t.issueKinds.drift;
    case 'broken-junction':
      return t.issueKinds.brokenJunction;
    case 'missing-target':
      return t.issueKinds.missingTarget;
    case 'orphaned':
      return t.issueKinds.orphaned;
    default:
      return kind || '';
  }
}

export function formatStatus(status: string | undefined, t: Translations): string {
  switch (status) {
    case 'synced':
      return t.statuses.synced;
    case 'pending':
      return t.statuses.pending;
    case 'pending-remove':
      return t.statuses.pendingRemove;
    case 'inactive':
      return t.statuses.inactive;
    case 'conflict':
      return t.statuses.conflict;
    default:
      return status || '';
  }
}

export function formatRegistryName(
  reg: { id: string; name: string; builtin?: boolean; kind?: string },
  t: Translations
): string {
  if (reg.id === 'reg-skills-sh' || (reg.builtin && reg.kind === 'skills.sh')) {
    return t.repos.builtinRegistryName;
  }
  return reg.name;
}

export function formatMsg(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}
