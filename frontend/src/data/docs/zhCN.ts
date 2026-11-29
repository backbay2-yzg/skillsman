import type { LocalizedDocs } from './types.ts';

export const ZH_CN_DOCS: LocalizedDocs = {
  locale: 'zh-CN',
  meta: {
    pageTitle: '使用指南',
    pageSubtitle: '从零上手到多项目隔离，按需查阅每一章',
    brandTitle: 'SkillsMan 使用指南',
    offlineBadge: '单文件离线文档',
    openBrowserBtn: '在浏览器中打开',
    searchPlaceholder: '搜索章节、功能或排障关键词...',
    clearSearch: '清空搜索',
    noSearchMatches: '没有找到匹配的内容，试试搜索「收编」「项目」「工作流」或「代理」。',
    searchResultsTitle: '匹配章节',
    searchBackBtn: '返回搜索结果',
    searchActiveBanner: '当前筛选词',
    prevChapterLabel: '上一章',
    nextChapterLabel: '下一章',
    tocSelectLabel: '切换章节',
    openPageBtn: '打开此页面',
    expandDetails: '展开详情',
    collapseDetails: '收起',
    copyBtn: '复制模板',
    copiedText: '已复制',
    tipPrefix: '小贴士：',
    scopeWhenPrefix: '何时使用：',
    themeSystem: '跟随系统',
    themeLight: '浅色',
    themeDark: '深色',
  },
  sandbox: {
    badge: '安全练手沙盒',
    title: '不想先动真实配置？生成一个练习用 Skill 跟着试',
    descReady:
      '点击右侧按钮会在中央库创建一个带「skillsman-tutorial-demo」标签的示例 Skill。它默认不会同步到任何 AI 工具目录，练完可一键清理。',
    descExists:
      '练习示例 Skill 已创建！你可以打开它的详情抽屉看一看，去「分配矩阵」点亮或关闭试试效果，练完随时一键删除。',
    offlineHint:
      '你当前正在离线网页版中阅读。在桌面端 SkillsMan 的「使用指南 → 三步用上第一个 Skill」一章中，可直接点击按钮生成或清理练习用示例 Skill。',
    createBtn: '创建练习用示例 Skill',
    openDrawerBtn: '预览 / 编辑示例',
    goMatrixBtn: '去分配矩阵体验',
    cleanupBtn: '清理练习 Skill',
    createdToast: '已创建练习示例 Skill，跟着下面步骤试试吧！',
    cleanedToast: '已清理练习示例 Skill（未影响任何真实配置）',
  },
  groups: [
    {
      id: 'start',
      label: '新手入门',
      chapters: ['welcome', 'quickstart', 'scopes'],
    },
    {
      id: 'guides',
      label: '常用场景',
      chapters: ['create-adopt', 'projects', 'workflows', 'troubleshoot'],
    },
    {
      id: 'reference',
      label: '参考手册',
      chapters: ['ui-reference', 'agents-table', 'mechanisms'],
    },
  ],
  chapters: [
    {
      id: 'welcome',
      group: 'start',
      navTitle: '一分钟认识 SkillsMan',
      eyebrow: '新手入门 · 第 1 章',
      title: '一分钟认识 SkillsMan',
      lead: '把你给 AI 写的规范和提示词集中放进一个地方，需要哪个工具用、哪个项目用，点一下开关就自动同步过去。',
      readTime: '约 1 分钟',
      blocks: [
        {
          kind: 'flow',
          title: '工作方式只需三步',
          nodes: [
            {
              step: '01',
              title: '放进中央库',
              desc: '从市场下载、新建，或把电脑里原有的 Skill 统一收进来。',
            },
            {
              step: '02',
              title: '勾选生效范围',
              desc: '决定它是所有工具通用，还是只给某个工具或某个项目。',
            },
            {
              step: '03',
              title: 'AI 自动用上',
              desc: 'Cursor、Claude Code 等工具无需重启配置，直接读到最新内容。',
            },
          ],
        },
        {
          kind: 'concepts',
          title: '先记住这两个大白话概念',
          items: [
            {
              label: '概念 1',
              title: 'Skill 就像发给 AI 的《岗位说明书》',
              analogy: '一次写好，长期复用',
              desc: '它就是一个普通文件夹，核心是一份 SKILL.md 说明文档。以前你在每个聊天里反复复制“按这个格式写提交说明”，现在保存成 Skill，AI 工具就会主动照着执行。',
            },
            {
              label: '概念 2',
              title: '中央库：先“入库”，再“分配”',
              analogy: '就像你家的总书架，只放一份正本',
              desc: '下载或新建 Skill 后，文件先安全存放在 SkillsMan 中央库里，不会贸然塞满各个 AI 工具目录。只有当你勾选分配时，它才会出现在对应工具中。',
            },
          ],
        },
        {
          kind: 'goals',
          title: '你现在想先做什么？',
          items: [
            {
              title: '第一次使用，装个现成 Skill 试试',
              desc: '从在线市场或官方仓库选一个热门技能，让所有 AI 工具用上。',
              targetChapter: 'quickstart',
              actionLabel: '看 3 步上手教程',
            },
            {
              title: '电脑里已有旧 Skill，想统一收编',
              desc: '把之前散落在 Cursor、Claude 目录里的技能一键接管起来。',
              targetChapter: 'create-adopt',
              actionLabel: '看收编与自建',
            },
            {
              title: '多个项目互不串台，或共享给团队',
              desc: '前端、后端项目各配各的规范，还能干净控制 Git 提交。',
              targetChapter: 'projects',
              actionLabel: '看项目隔离方案',
            },
          ],
        },
      ],
    },
    {
      id: 'quickstart',
      group: 'start',
      navTitle: '三步用上第一个 Skill',
      eyebrow: '新手入门 · 第 2 章',
      title: '三步用上第一个 Skill',
      lead: '跟着下面三步，几分钟就能把第一个技能同步到你电脑上的 AI 编程工具。',
      readTime: '约 2 分钟',
      blocks: [
        { kind: 'sandbox' },
        {
          kind: 'steps',
          title: '实操步骤',
          items: [
            {
              title: '确认本机已启用的 AI 工具',
              desc: '打开「Agent 配置」，你会看到电脑上已自动识别的工具（如 Cursor、Claude Code、Antigravity）。确认你平时用的工具右侧开关是开启状态；如果刚装了新工具，点一次「重新扫描本机 Agent」。',
              uiPath: '左侧导航 → Agent 配置',
              targetTab: 'agents',
              targetLabel: '去 Agent 配置查看',
            },
            {
              title: '从在线市场或仓库装入一个 Skill',
              desc: '打开「仓库与市场」：在「在线市场 (skills.sh)」搜索关键词（如 commit、react、testing）并点「下载入库」；也可以切到「Git 仓库源」，对内置仓库点「拉取并扫描」，勾选需要的技能后点「安装选中」。',
              uiPath: '左侧导航 → 仓库与市场',
              targetTab: 'repos',
              targetLabel: '打开仓库与市场',
              tip: '如果拉取 GitHub 较慢，可先到「设置 → 网络、代理与 GitHub」填入代理地址或镜像前缀。',
            },
            {
              title: '在「分配矩阵」点亮全局开关',
              desc: '切换到「分配矩阵」，找到刚入库的 Skill 这一行，点击左侧「全局」开关使其高亮开启。系统会自动同步到所有已启用的 AI 工具目录。',
              uiPath: '左侧导航 → 分配矩阵',
              targetTab: 'matrix',
              targetLabel: '去分配矩阵开启',
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'success',
          title: '怎么知道做对了？',
          body: '左侧「全局」总开关会高亮为蓝色，分配矩阵里所有已启用 Agent 这一列都会变成绿色的「继承」状态。现在打开你平时用的 AI 编程工具，就能直接调用这个 Skill 了。',
        },
      ],
    },
    {
      id: 'scopes',
      group: 'start',
      navTitle: '分发规则与状态速懂',
      eyebrow: '新手入门 · 第 3 章',
      title: '分发规则与状态速懂',
      lead: '搞清楚 SkillsMan 的三个生效范围，以及「分配矩阵」里几种颜色标签的含义，就不会选错开关。',
      readTime: '约 2 分钟',
      headerAction: {
        label: '打开分配矩阵',
        targetTab: 'matrix',
      },
      blocks: [
        {
          kind: 'scope-explorer',
          title: 'Skill 是如何从中央库流向 AI 工具的？',
          subtitle: '点击下方任意一层，查看它管什么、什么时候用它。',
          layers: [
            {
              id: 'store',
              badge: '0 · 唯一正本',
              title: '中央库',
              pathHint: '~/.skillsman/store/<skill-slug>/',
              meaning: '所有 Skill 正本的存放总部。市场下载、Git 拉取、本地收编或新建的技能都先进入这里。',
              whenToUse: '想查看、修改正本内容，或清理不需要的技能时，去「Skills 库」。',
              ruleSummary: '入库本身不会自动生效，还需要通过下面任意一层分配出去。',
            },
            {
              id: 'global',
              badge: '1 · 全局级',
              title: '所有已启用工具一起生效',
              pathHint: '自动同步到每个已启用 Agent 的用户目录',
              meaning: '适合每天、任何项目都能用到的通用规范（如提交信息格式、通用代码整洁规则）。',
              whenToUse: '想“开一次开关，Cursor、Claude Code、Antigravity 全都有”时选全局级。',
              ruleSummary: '所有已启用的 Agent 都会自动继承；如某一个工具不想要，可单独点为「屏蔽」。',
            },
            {
              id: 'user',
              badge: '2 · 用户级',
              title: '只给单个 AI 工具单独分配',
              pathHint: '例如 ~/.claude/skills/ 或 ~/.cursor/skills/',
              meaning: '只针对某一个 AI 工具做加减，完全不影响电脑上其他 AI 工具。',
              whenToUse: '某个 Skill 只适合 Claude Code，或者想单独绕开某条全局屏蔽规则时使用。',
              ruleSummary: '在用户级手动开启「直配」的优先级高于全局屏蔽。',
            },
            {
              id: 'project',
              badge: '3 · 项目级',
              title: '只对指定代码仓库生效',
              pathHint: '例如 <项目根目录>/.claude/skills/',
              meaning: '把特定框架或团队规范只注入到某个本地仓库，切换到别的项目完全互不干扰。',
              whenToUse: '手里同时维护多个不同技术栈的项目，或需要把规范提交到项目 Git 时强烈推荐。',
              ruleSummary: '全局级技能不会自动塞进项目目录；项目目录完全由「项目管理」中的配置决定。',
            },
          ],
        },
        {
          kind: 'legend',
          title: '分配矩阵里的 5 种状态徽章',
          subtitle: '在「分配矩阵」直接点击单元格或开关即可切换状态：',
          items: [
            {
              id: 'global',
              label: '全局 / 继承',
              tone: 'success',
              meaning: '来自全局开关或已绑定的工作流，当前 Agent 自动继承生效。',
              clickAction: '点击单元格可将其单独切换为「屏蔽」。',
            },
            {
              id: 'direct',
              label: '直配',
              tone: 'accent',
              meaning: '你在用户级或项目级明确为这个 Agent 单独开启了此项。',
              clickAction: '再次点击单元格可取消直配。',
            },
            {
              id: 'muted',
              label: '屏蔽',
              tone: 'warning',
              meaning: '虽然全局或项目开启了它，但你专门为当前 Agent 关掉了例外。',
              clickAction: '再次点击单元格即可取消屏蔽、恢复继承。',
            },
            {
              id: 'conflict',
              label: '冲突',
              tone: 'danger',
              meaning: '目标目录里已存在非 SkillsMan 创建的旧文件，软件已主动暂停覆盖以保护你的文件。',
              clickAction: '前往「总览 → 状态与冲突处理」选择收编或备份后覆盖。',
            },
            {
              id: 'inactive',
              label: '未分配',
              tone: 'neutral',
              meaning: '这个 Agent 当前没有启用此 Skill。',
              clickAction: '在用户级或项目级点击一次即可设为「直配」。',
            },
          ],
        },
      ],
    },
    {
      id: 'create-adopt',
      group: 'guides',
      navTitle: '收编旧技能、自建与模板',
      eyebrow: '常用场景 · 第 4 章',
      title: '收编旧技能、自建与模板',
      lead: '以前手动放在各个 AI 工具里的 Skill 可以一键收编进中央库；平时常用的一句话提示词，也能用下面模板 1 分钟做成新 Skill。',
      readTime: '约 2 分钟',
      headerAction: {
        label: '打开 Skills 库',
        targetTab: 'library',
      },
      blocks: [
        {
          kind: 'steps',
          title: '收编与自建操作',
          items: [
            {
              title: '一键扫描并收编本机已有 Skills',
              desc: '打开「Skills 库」，点击右上角「扫描收编本机 Skills」。系统会自动扫出各个 Agent 用户目录里尚未纳管的 SKILL.md 文件夹，勾选需要收编的项目后点击「收编选中项」。',
              uiPath: 'Skills 库 → 扫描收编本机 Skills',
              targetTab: 'library',
              targetLabel: '去 Skills 库扫描',
              tip: '收编时会自动把原目录复制进中央库，同时保留该工具原有的绑定关系，不会让原有工具失灵；如果库里已有同名 Skill，会自动加后缀避免覆盖。',
            },
            {
              title: '导入本地文件夹或 ZIP 压缩包',
              desc: '如果同事发给你一个包含 SKILL.md 的文件夹或 .zip 压缩包，直接点「Skills 库」顶部的「导入文件夹」或「导入 ZIP」即可入库。',
              uiPath: 'Skills 库 → 导入文件夹 / 导入 ZIP',
            },
            {
              title: '新建 Skill 并在右侧抽屉随时编辑',
              desc: '点击「新建 Skill」，填写名称、描述、标签和正文后保存，右侧详情抽屉会自动滑出。你可以切换「预览 / 编辑 / 生效链路」，修改正文后点「保存并同步」，或直接点按钮用 VS Code 打开编辑。',
              uiPath: 'Skills 库 → 新建 Skill → 右侧抽屉',
            },
          ],
        },
        {
          kind: 'templates',
          title: '拿来就用的 SKILL.md 模板',
          subtitle: '选中一份模板点击「复制模板」，去「Skills 库 → 新建 Skill」粘贴后按需微调即可。',
        },
      ],
    },
    {
      id: 'projects',
      group: 'guides',
      navTitle: '多项目隔离与团队共享',
      eyebrow: '常用场景 · 第 5 章',
      title: '多项目隔离与团队共享',
      lead: '不同代码仓库可以独立配备专属 Skills；个人开发可自动隐藏进 .gitignore，团队协作则可切换为真实文件复制随仓库提交。',
      readTime: '约 3 分钟',
      headerAction: {
        label: '打开项目管理',
        targetTab: 'projects',
      },
      blocks: [
        {
          kind: 'steps',
          title: '为代码项目独立配 Skills',
          items: [
            {
              title: '添加项目或批量扫描工作区',
              desc: '打开「项目管理」：单个项目点「添加项目」选中仓库根目录；如果一个文件夹下有多个项目，点「批量扫描工作区」选父目录，勾选扫描出的仓库批量添加。',
              uiPath: '左侧导航 → 项目管理',
              targetTab: 'projects',
              targetLabel: '去项目管理添加',
            },
            {
              title: '勾选项目专属的 Agents 与 Skills',
              desc: '在右侧面板勾选「项目启用的 Agents」，再按需点亮「绑定工作流」或「项目直配 Skills」。这里的配置只作用于当前选中的项目。',
              uiPath: '项目管理 → 右侧详情面板',
            },
            {
              title: '按个人隔离或团队共享选择同步方式',
              desc: '个人开发不想把本地目录提交到团队 Git，保持默认模式并打开「自动维护 .gitignore 托管区块」；如果想随 Git 共享给同事或在容器内构建，把「部署模式覆写」改为「真实文件复制」，并关闭自动写 .gitignore。最后点「同步此项目」。',
              uiPath: '项目管理 → 部署模式覆写 → 同步此项目',
            },
          ],
        },
        {
          kind: 'table',
          title: '部署模式怎么选：目录联接 vs 真实文件复制',
          subtitle: '默认使用目录联接，无需管理员权限；只有在需要跨电脑或提交 Git 时才切到真实文件复制。',
          headers: ['对比项', '目录联接（默认）', '真实文件复制'],
          rows: [
            ['适用场景', '本机日常开发、个人项目隔离', '需要提交进 Git 仓库共享给团队，或放入 Docker 构建'],
            ['修改后同步', '中央库一改，所有联接的 AI 工具瞬间同步', '保存或点击同步时按内容对比自动更新副本'],
            ['磁盘与修改', '零额外空间占用，直接读写正本', '生成独立文件；若副本被外部修改，会触发漂移提醒不乱覆盖'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: '快捷查看技巧',
          body: '在「项目管理」中右键点击任意「项目直配 Skills」标签，可以直接弹出该 Skill 的预览与编辑抽屉。',
        },
      ],
    },
    {
      id: 'workflows',
      group: 'guides',
      navTitle: '工作流套件与托盘速切',
      eyebrow: '常用场景 · 第 6 章',
      title: '工作流套件与托盘速切',
      lead: '把“规划 → 编码 → 测试 → 审查”常用的十几个 Skill 打包成一个工作流套件，平时在系统托盘右键就能 1 秒整套切换。',
      readTime: '约 2 分钟',
      headerAction: {
        label: '打开工作流套件',
        targetTab: 'workflows',
      },
      blocks: [
        {
          kind: 'steps',
          title: '创建并快速切换工作流',
          items: [
            {
              title: '按阶段编排你的技能套件',
              desc: '打开「工作流」，可以直接使用自带的「全栈标准开发流」，或点击「新建工作流」。在各个阶段里点「+ 添加 Skill 到此阶段」，并用箭头调整阶段顺序。',
              uiPath: '左侧导航 → 工作流',
              targetTab: 'workflows',
              targetLabel: '打开工作流',
            },
            {
              title: '按需开启「导出工作流编排指引 SKILL.md」',
              desc: '打开这个开关并点「保存工作流」后，部署时会自动额外生成一个 workflow-<slug> 总控技能，告诉 AI 按你编排的阶段顺序依次使用这些技能。',
              uiPath: '工作流 → 导出工作流编排指引 SKILL.md',
            },
            {
              title: '一键绑定或通过系统托盘秒级切换',
              desc: '在编辑器底部「快速绑定分配」勾选绑定到「全局级生效」「单 Agent 用户级」或「项目级」。绑定到全局的工作流，后续无需打开主界面，直接右键 Windows 托盘里的 SkillsMan 图标 →「快速切换全局工作流」即可开关。',
              uiPath: '工作流快速绑定 / 总览 / 系统托盘菜单',
              targetTab: 'dashboard',
              targetLabel: '去总览查看快捷开关',
            },
          ],
        },
        {
          kind: 'details',
          title: '补充说明：如何控制某个 Agent 是否接收工作流编排指引？',
          bullets: [
            '只有当工作流本身的「导出工作流编排指引」开启，且目标 Agent（Agent 配置 → 允许工作流指引文件）或目标项目（项目管理 → 允许导出工作流指引文件）也允许时，才会生成 workflow-<slug> 目录。',
            '如果同一个 Skill 被放进多个阶段或同时启用了多个工作流，部署时会自动去重，只部署 1 份，不会重复。',
          ],
        },
      ],
    },
    {
      id: 'troubleshoot',
      group: 'guides',
      navTitle: '精细屏蔽、冲突修复与便携模式',
      eyebrow: '常用场景 · 第 7 章',
      title: '精细屏蔽、冲突修复与便携模式',
      lead: '汇总日常高频问题：如何只关掉某个工具的技能、遇到红色冲突怎么无损解决、网络拉取失败怎么配镜像，以及如何放进 U 盘随身带走。',
      readTime: '约 3 分钟',
      blocks: [
        {
          kind: 'topics',
          items: [
            {
              id: 'topic-mute-trace',
              title: '1. 只想对某一个 Agent 屏蔽全局 Skill，或排查到底部署到了哪里',
              desc: '在「分配矩阵」的全局视图中，直接点击某个 Agent 格子里绿色的「继承」标签，它就会变成橙色的「屏蔽」，仅对该工具关闭而不影响其他工具。',
              targetTab: 'matrix',
              targetLabel: '去分配矩阵操作',
              tip: '随时按 Ctrl+K 搜任意 Skill 名称回车，打开右侧抽屉切到「生效链路」页签，能一眼看到它在每个工具、每个项目下的真实磁盘路径与状态。',
            },
            {
              id: 'topic-conflicts',
              title: '2. 「总览」出现红色数字角标或同步提示冲突 / 漂移怎么办',
              desc: '当目标目录里原本就有手动建的同名文件夹（冲突），或文件复制副本在外部被改过（漂移）时，SkillsMan 会先停手保护文件，并在「总览 → 状态与冲突处理」提供安全选项：',
              bullets: [
                '想保留目标目录里的文件：点「收编入库」，把它作为独立 Skill 存进中央库。',
                '想改用中央库正本：点「备份后覆盖」，原目录会先安全备份到 backups/ 再替换。',
                '只是副本漂移或目录联接断裂：点「强制覆盖同步」即可恢复一致。',
              ],
              targetTab: 'dashboard',
              targetLabel: '去总览查看健康状态',
            },
            {
              id: 'topic-proxy',
              title: '3. 在线市场搜索或 GitHub 拉取仓库超时失败',
              desc: '打开「设置 → 网络、代理与 GitHub」，填入本地 HTTP / SOCKS5 代理（如 http://127.0.0.1:7890）或 GitHub 加速镜像前缀（如 https://gh-proxy.com/）。拉取私有仓库可填入 GitHub Token，修改后记得点右上角「保存设置」。',
              targetTab: 'settings',
              targetLabel: '打开设置页面',
            },
            {
              id: 'topic-portable',
              title: '4. 开启 U 盘“绿色便携模式”与后台托盘驻留',
              desc: '想把整套配置和 Skill 库随身带到另一台 Windows 电脑？只需在 SkillsMan.exe 同级目录新建一个名为 portable 的空文件（无后缀），或直接新建一个 data 文件夹，重启后标题栏亮起「便携模式」徽章，所有数据就会保存在同级 data/ 目录。',
              bullets: [
                '在「设置 → 系统托盘与后台行为」可开启「关闭窗口时隐藏到系统托盘」与「开机静默自启」。',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ui-reference',
      group: 'reference',
      navTitle: '8 大页面功能速查',
      eyebrow: '参考手册 · 第 8 章',
      title: '8 大页面功能速查',
      lead: '按页面快速查阅每个功能区的作用；默认收起详细按钮说明，点开即看，搜索关键词时会自动展开匹配项。',
      blocks: [
        {
          kind: 'modules',
          items: [
            {
              id: 'mod-dashboard',
              navTab: 'dashboard',
              title: '1. 总览',
              summary: '启动首页：查看全局数量统计、快捷开关全局工作流、处理冲突警告与检查仓库更新。',
              controls: [
                { name: '健康检查 / 立即同步全部', desc: '顶部主按钮，扫描联接与副本状态，或按三层规则全量对齐所有目标目录。' },
                { name: 'KPI 统计卡片', desc: '展示已入库 Skills、已启用 Agents、托管项目与工作流数量，点击卡片直达对应页面。' },
                { name: '全局工作流快速开关', desc: '无需进入工作流页，直接一键开关全局工作流并自动同步。' },
                { name: '状态与冲突处理', desc: '出现「冲突 / 漂移 / 联接断裂 / 目标缺失」时，提供收编入库、备份后覆盖或强制同步按钮。' },
                { name: '仓库更新动态', desc: '对比缓存仓库与远程最新提交，高亮提示「有上游更新」。' },
              ],
              tip: '导航栏「总览」上的红色数字角标表示当前待处理的健康异常数。',
            },
            {
              id: 'mod-matrix',
              navTab: 'matrix',
              title: '2. 分配矩阵',
              summary: '以“工作流 / Skill × Agent”网格视图直观切换全局级、用户级与项目级生效状态。',
              controls: [
                { name: '作用域切换', desc: '在全局级、用户级、项目级（附带项目下拉选择）之间切换视图。' },
                { name: '筛选与搜索', desc: '按全部条目 / 仅 Skills / 仅工作流过滤，或按名称/slug 检索。' },
                { name: '左列总开关', desc: '在全局视图切换全局启用；在项目视图切换整个项目启用。' },
                { name: 'Agent 交叉单元格', desc: '全局视图点击可屏蔽/取消屏蔽单个 Agent；用户级与项目级点击可设为直配或屏蔽。' },
                { name: '点击条目名称', desc: '若该行是 Skill，点击名称直接打开右侧详情抽屉。' },
              ],
              tip: '工作流排在表格最上方并带彩色圆点，方便一眼区分套件与单个技能。',
            },
            {
              id: 'mod-library',
              navTab: 'library',
              title: '3. Skills 库与详情抽屉',
              summary: '管理中央库中的所有 Skill 正本，支持收编、导入、新建、编辑与链路审计。',
              controls: [
                { name: '扫描收编本机 Skills', desc: '扫描所有已配置 Agent 用户目录中未纳管的 SKILL.md 文件夹并一键接管。' },
                { name: '导入文件夹 / 导入 ZIP', desc: '导入本地包含 SKILL.md 的文件夹或 .zip 压缩包（自动识别包内单层嵌套目录）。' },
                { name: '新建 Skill', desc: '可视化填写名称、标签、描述与正文，自动生成标准 YAML Frontmatter。' },
                { name: '来源筛选', desc: '按「全部来源 / 本地自建 / Git 仓库 / 在线市场 / 本机收编」筛选，配合搜索框使用。' },
                { name: '右侧详情抽屉', desc: '提供预览、编辑（保存并同步）、生效链路、可更新提醒及外部编辑器打开。' },
              ],
              tip: '删除 Skill 时会自动清理所有分配记录与托管目录，不会误删非托管文件。',
            },
            {
              id: 'mod-workflows',
              navTab: 'workflows',
              title: '4. 工作流套件',
              summary: '按有序阶段组织多个 Skills，可选导出编排指引并跨作用域快速绑定。',
              controls: [
                { name: '新建 / 保存 / 删除工作流', desc: '管理工作流名称、描述、标识颜色与阶段列表。' },
                { name: '阶段编排', desc: '增删阶段、上下调整阶段顺序，并在各阶段添加或移除任意库内 Skill。' },
                { name: '导出工作流编排指引 SKILL.md', desc: '开启后部署时自动生成 workflow-<slug>/SKILL.md（需目标 Agent/项目同时允许）。' },
                { name: '快速绑定分配', desc: '在底部分别勾选绑定到全局级、单 Agent 用户级或项目级，勾选即刻同步。' },
              ],
              tip: '同一 Skill 出现在多个阶段或工作流时，部署器会自动去重，只部署 1 份。',
            },
            {
              id: 'mod-projects',
              navTab: 'projects',
              title: '5. 项目管理',
              summary: '按代码仓库独立配置启用 Agents、绑定工作流、直配 Skills、部署模式与 .gitignore。',
              controls: [
                { name: '添加项目 / 批量扫描工作区', desc: '添加单个仓库目录，或扫描父目录最多 2 层子目录自动发现 Git/Node/Go/Rust/Python 项目。' },
                { name: '项目启用的 Agents', desc: '控制同步该项目时只写入哪些工具的项目相对目录。' },
                { name: '绑定工作流 & 项目直配 Skills', desc: '仅对该项目生效；右键直配 Skill 标签可快捷弹出详情抽屉。' },
                { name: '部署模式覆写', desc: '按项目切换跟随 Agent 默认 / 目录联接 / 真实文件复制。' },
                { name: '自动维护 .gitignore 托管区块', desc: '原子维护 # >>> SkillsMan Managed >>> 区块，关闭时自动清理该区块。' },
                { name: '单 Agent 例外覆写', desc: '在单项目内为特定 Agent 单独覆写部署模式或额外分配 Skills。' },
              ],
              tip: '「移除项目托管」会先清理该项目内的托管目录和 .gitignore 区块。',
            },
            {
              id: 'mod-repos',
              navTab: 'repos',
              title: '6. 仓库与市场',
              summary: '管理 Git/GitHub Skill 仓库（支持单仓与 Monorepo 多技能扫描）及在线市场检索。',
              controls: [
                { name: '添加并扫描 Git 仓库源', desc: '支持 owner/repo 简写或完整 Git URL 与可选分支，克隆并递归扫描全部 SKILL.md。' },
                { name: '拉取并扫描 / 检查全部更新 / 安装选中', desc: '检测上游新提交，从 Monorepo 勾选需要的技能入库，已入库项自动标出。' },
                { name: '在线市场 (skills.sh)', desc: '按关键词搜索市场技能，查看作者、安装量与标签并一键下载入库。' },
                { name: '添加自定义 JSON 源', desc: '接入团队内部或第三方标准 JSON 源 URL（支持 {query} 关键词占位符）。' },
              ],
              tip: '设置里配置代理或 GitHub 加速镜像后，Git 拉取与市场检索都会自动生效。',
            },
            {
              id: 'mod-agents',
              navTab: 'agents',
              title: '7. Agent 配置',
              summary: '管理 11 个内置 AI 工具与自定义 Agent 的启用状态、目录模板、默认模式与全局屏蔽项。',
              controls: [
                { name: '重新扫描本机 Agent', desc: '重新探测新安装的 AI 工具目录并自动开启。' },
                { name: '新增自定义 Agent', desc: '添加未内置工具，自定义用户目录、项目相对目录与默认部署模式。' },
                { name: '展开卡片配置详情', desc: '修改 ~ / %USERPROFILE% / %APPDATA% 路径模板、默认模式、工作流指引开关，以及解除全局屏蔽项。' },
              ],
              tip: '内置 Agent 不可删除但可关闭开关；自定义 Agent 支持随时删除。',
            },
            {
              id: 'mod-settings',
              navTab: 'settings',
              title: '8. 设置',
              summary: '控制界面外观、语言与导航位置、数据目录与便携模式、网络代理及系统托盘自启。',
              controls: [
                { name: '外观与语言', desc: '主题（跟随系统/浅色/深色）、跟随 Windows 强调色、简中/English（托盘同步）及导航栏位置（左侧栏 / 顶部单行栏），均可通过右上角快捷按钮一键切换。' },
                { name: '中央库与便携模式', desc: '查看并打开当前数据根目录；标准模式下支持修改自定义中央库路径。' },
                { name: '网络、代理与 GitHub', desc: '配置 HTTP/SOCKS5 代理、GitHub 加速镜像前缀与 Personal Access Token。' },
                { name: '系统托盘与后台行为', desc: '关闭隐藏到托盘、开机静默自启（--minimized）、后台更新检查间隔（最低 15 分钟）与外部编辑器命令。' },
              ],
              tip: '文本框改动（如代理、镜像、Token、编辑器命令）请记得点击「保存设置」。',
            },
          ],
        },
      ],
    },
    {
      id: 'agents-table',
      group: 'reference',
      navTitle: '支持的 AI 工具路径表',
      eyebrow: '参考手册 · 第 9 章',
      title: '支持的 AI 工具路径表',
      lead: '以下是 SkillsMan 开箱内置支持的 11 个 Agent 预设目录映射与自动探测依据；如果有其他工具，可在「Agent 配置」里自定义添加。',
      headerAction: {
        label: '前往 Agent 配置',
        targetTab: 'agents',
      },
      blocks: [
        {
          kind: 'agents-table',
          headers: ['Agent 名称', '用户级 Skills 目录', '项目级相对目录', '默认模式', '本机探测依据'],
        },
      ],
    },
    {
      id: 'mechanisms',
      group: 'reference',
      navTitle: '底层机制与 SKILL.md 规范',
      eyebrow: '参考手册 · 第 10 章',
      title: '底层机制与 SKILL.md 规范',
      lead: '面向进阶排查与手写规范：查阅三层解析优先级、格式示例、健康检查分类与快捷键；默认折叠，点开即看。',
      blocks: [
        {
          kind: 'mechanisms',
          items: [
            {
              id: 'mech-scope',
              badge: '机制 1',
              title: '三层作用域解析与屏蔽优先级规则',
              summary: '用户级与项目级完全独立计算，全局配置绝不污染项目目录。',
              paragraphs: [
                '内存解析器按严格优先级合并最终生效列表；当多个工作流或直配命中同一个 Skill 时，会自动合并来源标签并只部署 1 份物理目录。',
              ],
              bullets: [
                '用户级公式：(全局 Skills/工作流 − Agent 全局屏蔽项) ∪ Agent 用户级直配。直配优先级高于全局屏蔽。',
                '项目级公式：(项目直配 ∪ 项目工作流展开 − 项目排除 − 单 Agent 屏蔽) ∪ 单 Agent 例外追加。',
              ],
            },
            {
              id: 'mech-deploy',
              badge: '机制 2',
              title: '部署模式优先级与「目录联接 / 文件复制」完整对比',
              summary: '生效顺序：单项目内单 Agent 例外覆写 > 项目部署模式覆写 > Agent 默认模式（默认目录联接）。',
              paragraphs: [
                '目录联接通过 Windows 原生重解析点创建，无需管理员权限，修改中央库实时生效。',
              ],
              table: {
                headers: ['维度', '目录联接（默认）', '真实文件复制'],
                rows: [
                  ['磁盘占用', '零额外复制，指向中央库同一份文件', '在目标目录生成独立副本'],
                  ['同步方式', '修改中央库后所有链接工具实时生效', '保存或同步时按 SHA-256 哈希对比更新'],
                  ['适合提交 Git / 容器', '不建议（指向本机绝对路径）', '适合（真实文件可跨设备与容器使用）'],
                  ['外部修改保护', '直接读写正本', '副本被外部改动后触发漂移提示，不静默覆盖'],
                ],
              },
            },
            {
              id: 'mech-skillmd',
              badge: '机制 3',
              title: 'SKILL.md Frontmatter 格式与自动回退规则',
              summary: '扫描目录内大小写不敏感的 SKILL.md（自动跳过 .git 与 node_modules）。',
              paragraphs: [
                '若省略 YAML Frontmatter 的 name 或 description，会自动回退读取首个 # 一级标题（或目录名）和正文首段；支持多行 | / > 描述及行内/短横线列表 tags。',
              ],
              codeBlock: {
                label: '标准 SKILL.md 示例',
                code: `---
name: Clean Go Reviewer
description: Review Go edits for error handling and test coverage.
author: Alice
version: 1.0.0
tags: [go, review, testing]
---

## When to use
Apply before completing any Go package changes.

## Instructions
1. Check wrapped errors and context propagation.
2. Run \`go test ./...\` after final edits.`,
              },
            },
            {
              id: 'mech-gitignore',
              badge: '机制 4',
              title: '项目 .gitignore 自动托管区块格式',
              summary: '只在专用起止注释之间原子增删路径，不影响项目原有的忽略规则。',
              paragraphs: [
                '关闭某 Agent、取消项目分配或关闭自动托管开关时，下一次同步会自动精简或完整移除这段托管区块（不会生成空 .gitignore）。',
              ],
              codeBlock: {
                label: '.gitignore 托管片段示例',
                code: `# >>> SkillsMan Managed >>>
.claude/skills/git-commit-helper/
.cursor/skills/git-commit-helper/
# <<< SkillsMan Managed <<<`,
              },
            },
            {
              id: 'mech-health',
              badge: '机制 5',
              title: '健康检查 4 类异常与无损处理动作',
              summary: '遇到非托管文件或未知修改时主动停手并报告给用户处理。',
              paragraphs: [
                '所有异常都在「总览 → 状态与冲突处理」集中展示。',
              ],
              table: {
                headers: ['异常类型', '常见原因', '处理方式'],
                rows: [
                  ['冲突', '目标位置已有非托管旧目录，或切回目录联接前副本有改动', '选「收编入库」保留，或选「备份后覆盖」（原目录存入 backups/）'],
                  ['漂移', '文件复制副本在磁盘被外部修改，哈希与记录不一致', '点「强制覆盖同步」用正本覆写，或先合并改动回正本'],
                  ['联接断裂', '目录联接变成普通目录、指向失效或目标不存在', '点「强制覆盖同步」重建联接'],
                  ['目标缺失', '状态显示已部署，但磁盘目标文件夹被外部删除', '点「强制覆盖同步」或顶部「立即同步全部」恢复'],
                ],
              },
            },
            {
              id: 'mech-storage',
              badge: '机制 6',
              title: '数据目录结构、便携模式、Ctrl+K 与托盘快捷键',
              summary: '了解持久化数据分布以及全局快速操作入口。',
              paragraphs: [
                '标准模式默认保存在 ~/.skillsman（自定义路径记录在 %LOCALAPPDATA%\\SkillsMan\\bootstrap.json）；若在 exe 同级放置 portable 空文件或 data/ 文件夹，则切换为便携模式并使用 ./data。',
              ],
              bullets: [
                '数据根目录：state.json（状态与部署追踪）、store/（Skill 正本）、repos/（Git 缓存）、guides/（工作流指引）、backups/（冲突备份）、docs/（浏览器文档缓存）。',
                '全局命令面板（Ctrl+K）：快速跳转任意页面、搜索 Skill 打开抽屉、执行「立即同步全部」或「打开文档」。',
                '右上角快捷控制与双布局导航：标题栏右上角集成语言切换（中 / EN）、浅色/深色主题切换与左侧栏/顶部单行栏切换（窄屏自动收纳溢出菜单至 ⋯）；左侧栏底部支持收起为窄图标栏。',
                '系统托盘：左键切换窗口显隐；右键可快速勾选全局工作流、同步全部、健康检查、检查仓库更新或设置开机静默自启（--minimized）。',
              ],
            },
          ],
        },
      ],
    },
  ],
};
