import type { LocalizedDocs } from './types.ts';

export const EN_US_DOCS: LocalizedDocs = {
  locale: 'en-US',
  meta: {
    pageTitle: 'Guide & Docs',
    pageSubtitle: 'From first setup to multi-repo isolation—read one focused chapter at a time',
    brandTitle: 'SkillsMan Guide',
    offlineBadge: 'Offline Single-File Docs',
    openBrowserBtn: 'Open in Browser',
    searchPlaceholder: 'Search chapters, features, or troubleshooting...',
    clearSearch: 'Clear',
    noSearchMatches: 'No matching chapters found. Try "adopt", "project", "workflow", or "proxy".',
    searchResultsTitle: 'Matching Chapters',
    searchBackBtn: 'Back to results',
    searchActiveBanner: 'Filtering by',
    prevChapterLabel: 'Previous',
    nextChapterLabel: 'Next',
    tocSelectLabel: 'Chapter',
    openPageBtn: 'Open Page',
    expandDetails: 'Show details',
    collapseDetails: 'Hide',
    copyBtn: 'Copy Template',
    copiedText: 'Copied',
    tipPrefix: 'Tip: ',
    scopeWhenPrefix: 'When to use: ',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
  sandbox: {
    badge: 'Safe Practice Sandbox',
    title: 'Want to try safely first? Create a practice demo Skill',
    descReady:
      'Creates a sample Skill tagged "skillsman-tutorial-demo" in your central store. It stays unassigned until you toggle it, and never touches your real Skills.',
    descExists:
      'Your practice demo Skill is ready! Inspect its drawer, toggle it in the Matrix, or remove it cleanly anytime in one click.',
    offlineHint:
      'You are viewing the offline HTML docs. Inside the SkillsMan desktop app (Guide → Your First Skill in 3 Steps), you can generate or clean up a live practice Skill directly.',
    createBtn: 'Create Practice Demo Skill',
    openDrawerBtn: 'Preview / Edit Demo',
    goMatrixBtn: 'Try in Matrix',
    cleanupBtn: 'Clean Up Demo',
    createdToast: 'Practice demo Skill created! Follow the steps below to try it out.',
    cleanedToast: 'Practice demo Skill removed (no real Skills were touched).',
  },
  groups: [
    {
      id: 'start',
      label: 'Getting Started',
      chapters: ['welcome', 'quickstart', 'scopes'],
    },
    {
      id: 'guides',
      label: 'Common Workflows',
      chapters: ['create-adopt', 'projects', 'workflows', 'troubleshoot'],
    },
    {
      id: 'reference',
      label: 'Reference',
      chapters: ['ui-reference', 'agents-table', 'mechanisms'],
    },
  ],
  chapters: [
    {
      id: 'welcome',
      group: 'start',
      navTitle: 'SkillsMan in 1 Minute',
      eyebrow: 'Getting Started · Chapter 1',
      title: 'SkillsMan in 1 Minute',
      lead: 'Keep all your AI coding guidelines in one place and toggle which tools or repositories receive them—zero manual copy-pasting.',
      readTime: '1 min read',
      blocks: [
        {
          kind: 'flow',
          title: 'How it works in 3 steps',
          nodes: [
            {
              step: '01',
              title: 'Store Centrally',
              desc: 'Install from the market, create new Skills, or sweep in existing folders.',
            },
            {
              step: '02',
              title: 'Choose Scope',
              desc: 'Decide whether a Skill applies globally, to one tool, or to one repo.',
            },
            {
              step: '03',
              title: 'Ready in AI Tools',
              desc: 'Cursor, Claude Code, and other agents pick up changes automatically.',
            },
          ],
        },
        {
          kind: 'concepts',
          title: 'Two everyday ideas to know first',
          items: [
            {
              label: 'Idea 1',
              title: 'A Skill is an operating handbook for AI',
              analogy: 'Write it once, reuse everywhere',
              desc: 'It is just a folder with a SKILL.md instruction file inside. Instead of pasting the same prompt rules into every chat, save them once as a Skill so your coding agents follow them automatically.',
            },
            {
              label: 'Idea 2',
              title: 'Central Store: store first, assign second',
              analogy: 'Your master bookshelf holding one canonical copy',
              desc: 'Installing or creating a Skill saves it into the SkillsMan central store without flooding every tool folder. Nothing deploys until you turn it on for an agent or project.',
            },
          ],
        },
        {
          kind: 'goals',
          title: 'Where would you like to start?',
          items: [
            {
              title: 'Brand new: install my first Skill',
              desc: 'Pick a ready-made Skill from the market or Git repo and enable it everywhere.',
              targetChapter: 'quickstart',
              actionLabel: '3-Step Quick Start',
            },
            {
              title: 'Adopt existing local Skills',
              desc: 'Sweep SKILL.md folders already sitting in Cursor, Claude, or Codex into one store.',
              targetChapter: 'create-adopt',
              actionLabel: 'Adopt & Author',
            },
            {
              title: 'Isolate per project or share with a team',
              desc: 'Keep frontend and backend conventions separate and control Git tracking cleanly.',
              targetChapter: 'projects',
              actionLabel: 'Project Isolation',
            },
          ],
        },
      ],
    },
    {
      id: 'quickstart',
      group: 'start',
      navTitle: 'Your First Skill in 3 Steps',
      eyebrow: 'Getting Started · Chapter 2',
      title: 'Your First Skill in 3 Steps',
      lead: 'Follow these three steps to sync your first Skill to every enabled AI coding tool on your machine.',
      readTime: '2 min read',
      blocks: [
        { kind: 'sandbox' },
        {
          kind: 'steps',
          title: 'Step-by-step',
          items: [
            {
              title: 'Confirm which AI tools are enabled',
              desc: 'Open Agents and check the tools automatically found on your machine (such as Cursor, Claude Code, or Antigravity). Make sure the ones you use are toggled on, or click "Redetect Installed Agents".',
              uiPath: 'Sidebar → Agents',
              targetTab: 'agents',
              targetLabel: 'Open Agents',
            },
            {
              title: 'Install a Skill from Market or Git Repos',
              desc: 'Go to Repos & Market. Search keywords (e.g. commit, react, testing) on Online Market (skills.sh) and click "Install", or switch to Git Repositories, click "Pull & Scan", select skills, and click "Install Selected".',
              uiPath: 'Sidebar → Repos & Market',
              targetTab: 'repos',
              targetLabel: 'Open Repos & Market',
              tip: 'Behind a proxy or slow GitHub connection? Set an HTTP Proxy or GitHub Mirror Prefix in Settings first.',
            },
            {
              title: 'Turn on Global in Assignment Matrix',
              desc: 'Open Matrix, find your newly installed Skill row, and turn on its Global toggle on the left. SkillsMan immediately syncs it into every enabled agent.',
              uiPath: 'Sidebar → Matrix',
              targetTab: 'matrix',
              targetLabel: 'Open Matrix',
            },
          ],
        },
        {
          kind: 'callout',
          tone: 'success',
          title: 'How do I verify it worked?',
          body: 'The Global switch on the left lights up blue, and every enabled agent column in the Matrix turns green (Inherited). Open your AI coding tool and your new Skill is ready to use.',
        },
      ],
    },
    {
      id: 'scopes',
      group: 'start',
      navTitle: 'Scopes & Matrix Statuses',
      eyebrow: 'Getting Started · Chapter 3',
      title: 'Scopes & Matrix Statuses',
      lead: 'Understand the 3 assignment scopes and the 5 status badges in the Assignment Matrix so you always know which toggle to flip.',
      readTime: '2 min read',
      headerAction: {
        label: 'Open Matrix',
        targetTab: 'matrix',
      },
      blocks: [
        {
          kind: 'scope-explorer',
          title: 'How Skills flow from the Store to your Agents',
          subtitle: 'Click any tier below to see what it manages and when to choose it.',
          layers: [
            {
              id: 'store',
              badge: '0 · Canonical Source',
              title: 'Central Store',
              pathHint: '~/.skillsman/store/<skill-slug>/',
              meaning: 'The single source of truth for every Skill—downloaded, adopted, or created from scratch.',
              whenToUse: 'Go to Skills Library whenever you want to inspect, edit, or clean up master files.',
              ruleSummary: 'Storing a Skill does not deploy it automatically; assign it via one of the 3 scopes below.',
            },
            {
              id: 'global',
              badge: '1 · Global',
              title: 'Enable once for all enabled Agents',
              pathHint: 'Syncs into every enabled agent’s user skills folder',
              meaning: 'Best for universal habits you want everywhere, such as commit formatting or code hygiene.',
              whenToUse: 'Choose Global when one click should equip Cursor, Claude Code, and Antigravity together.',
              ruleSummary: 'All enabled agents inherit Global items unless you explicitly Mute one for a specific agent.',
            },
            {
              id: 'user',
              badge: '2 · User Level',
              title: 'Fine-tune one specific Agent',
              pathHint: 'e.g. ~/.claude/skills/ or ~/.cursor/skills/',
              meaning: 'Assign or exclude Skills for a single AI tool without changing any other agent.',
              whenToUse: 'Ideal for tool-specific Skills or overriding a Global mute for one agent.',
              ruleSummary: 'Direct User-level assignment overrides a Global mute for that agent.',
            },
            {
              id: 'project',
              badge: '3 · Project Level',
              title: 'Isolate per local repository',
              pathHint: 'e.g. <repo>/.claude/skills/',
              meaning: 'Inject framework or team conventions only into one codebase without affecting other repos.',
              whenToUse: 'Recommended when juggling separate frontend, backend, or client repositories.',
              ruleSummary: 'Global Skills never leak into project folders; project folders are controlled exclusively in Projects.',
            },
          ],
        },
        {
          kind: 'legend',
          title: 'The 5 Status Badges in Assignment Matrix',
          subtitle: 'Click any cell or toggle in the Matrix to switch states:',
          items: [
            {
              id: 'global',
              label: 'Global / Inherited',
              tone: 'success',
              meaning: 'Inherited automatically from a Global binding or an active Workflow stack.',
              clickAction: 'Click the cell to Mute it just for that agent.',
            },
            {
              id: 'direct',
              label: 'Direct',
              tone: 'accent',
              meaning: 'Explicitly assigned at User or Project level for that single agent.',
              clickAction: 'Click again to remove the direct assignment.',
            },
            {
              id: 'muted',
              label: 'Muted',
              tone: 'warning',
              meaning: 'Excluded on purpose for this agent even though Global or Project enables it.',
              clickAction: 'Click again to Unmute and restore inheritance.',
            },
            {
              id: 'conflict',
              label: 'Conflict',
              tone: 'danger',
              meaning: 'An unmanaged folder or edited Copy exists at the target path, so SkillsMan paused to protect your files.',
              clickAction: 'Go to Overview → Health & Conflicts to Adopt to Store or Backup & Overwrite.',
            },
            {
              id: 'inactive',
              label: 'Off',
              tone: 'neutral',
              meaning: 'This Skill is currently not deployed to that agent.',
              clickAction: 'Click once in User or Project view to assign it directly.',
            },
          ],
        },
      ],
    },
    {
      id: 'create-adopt',
      group: 'guides',
      navTitle: 'Adopt, Create & Templates',
      eyebrow: 'Common Workflows · Chapter 4',
      title: 'Adopt, Create & Templates',
      lead: 'Sweep scattered SKILL.md folders into your central store in one click, or turn recurring prompts into reusable Skills with starter templates.',
      readTime: '2 min read',
      headerAction: {
        label: 'Open Skills Library',
        targetTab: 'library',
      },
      blocks: [
        {
          kind: 'steps',
          title: 'Managing your library',
          items: [
            {
              title: 'Scan & adopt unmanaged local Skills',
              desc: 'Open Skills Library and click "Adopt Local Skills". SkillsMan scans configured agent user folders for unmanaged SKILL.md directories—select the ones you want and click "Adopt Selected".',
              uiPath: 'Skills Library → Adopt Local Skills',
              targetTab: 'library',
              targetLabel: 'Open Skills Library',
              tip: 'Safe by design: adopting copies files into the central store, keeps the origin agent linked, and generates a unique slug suffix if a name already exists.',
            },
            {
              title: 'Import a local folder or ZIP archive',
              desc: 'Received a Skill folder or .zip file from a teammate? Use "Import Folder" or "Import ZIP" at the top of Skills Library.',
              uiPath: 'Skills Library → Import Folder / Import ZIP',
            },
            {
              title: 'Create and edit in the Skill Drawer',
              desc: 'Click "New Skill", fill in the metadata and Markdown body, and save. The right-side Skill Drawer opens with Preview, Edit (Save & Sync), Effective Trace, and External Editor launch.',
              uiPath: 'Skills Library → New Skill → Skill Drawer',
            },
          ],
        },
        {
          kind: 'templates',
          title: 'Ready-to-Use SKILL.md Templates',
          subtitle: 'Pick a template below, click "Copy Template", and paste it into Skills Library → New Skill.',
        },
      ],
    },
    {
      id: 'projects',
      group: 'guides',
      navTitle: 'Project Isolation & Team Sharing',
      eyebrow: 'Common Workflows · Chapter 5',
      title: 'Project Isolation & Team Sharing',
      lead: 'Configure Skills per repository—either kept cleanly out of git status via .gitignore, or written as real files to commit and share with teammates.',
      readTime: '3 min read',
      headerAction: {
        label: 'Open Projects',
        targetTab: 'projects',
      },
      blocks: [
        {
          kind: 'steps',
          title: 'Configure a local repository',
          items: [
            {
              title: 'Add a project or scan a workspace',
              desc: 'Open Projects and click "Add Project" to select one repo, or "Scan Workspace" to discover multiple Git/Node/Go/Rust/Python repositories under a parent folder.',
              uiPath: 'Sidebar → Projects',
              targetTab: 'projects',
              targetLabel: 'Open Projects',
            },
            {
              title: 'Select project Agents, Workflows, and Skills',
              desc: 'In the right panel, enable the Agents used in this repo and bind project-specific Workflows or Direct Project Skills. Nothing here leaks into other repos.',
              uiPath: 'Projects → Right Inspector',
            },
            {
              title: 'Pick personal isolation vs team Git sharing',
              desc: 'For personal isolation, keep Junction mode and leave "Auto-manage .gitignore block" on. To commit Skills into Git or use inside containers, switch "Deploy Mode Override" to "Real File Copy" and turn off .gitignore automation, then click "Sync Project".',
              uiPath: 'Projects → Deploy Mode Override → Sync Project',
            },
          ],
        },
        {
          kind: 'table',
          title: 'Choosing a Deploy Mode: Junction vs Real File Copy',
          subtitle: 'Junction is the default and needs no admin rights; switch to Copy when files must travel with Git.',
          headers: ['Aspect', 'Windows Junction (Default)', 'Real File Copy'],
          rows: [
            ['Best for', 'Everyday local work & personal project isolation', 'Committing into Git for teammates or running inside Docker'],
            ['Edit sync', 'Edits in the central store reflect instantaneously across linked agents', 'Copies refresh automatically on Save & Sync or Sync All'],
            ['Disk & safety', 'Zero duplicate disk space', 'Standalone files; external edits trigger a drift notice instead of overwriting'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Quick shortcut',
          body: 'Right-click any skill pill under "Direct Project Skills" on the Projects page to open its Preview / Edit drawer directly.',
        },
      ],
    },
    {
      id: 'workflows',
      group: 'guides',
      navTitle: 'Workflow Stacks & Tray Toggle',
      eyebrow: 'Common Workflows · Chapter 6',
      title: 'Workflow Stacks & Tray Toggle',
      lead: 'Group Skills into ordered stages like Plan → Build → Test → Review, and toggle entire Global stacks from the Windows system tray.',
      readTime: '2 min read',
      headerAction: {
        label: 'Open Workflows',
        targetTab: 'workflows',
      },
      blocks: [
        {
          kind: 'steps',
          title: 'Build and switch stacks',
          items: [
            {
              title: 'Organize Skills into stages',
              desc: 'Open Workflows to customize the built-in "fullstack-standard" stack or create a new one. Add Skills to each stage and reorder stages with the arrows.',
              uiPath: 'Sidebar → Workflows',
              targetTab: 'workflows',
              targetLabel: 'Open Workflows',
            },
            {
              title: 'Optionally emit a workflow orchestration SKILL.md',
              desc: 'Turn on "Generate workflow guide SKILL.md" and click "Save Workflow" to auto-generate a `workflow-<slug>` guide explaining the stage order.',
              uiPath: 'Workflows → Generate workflow guide SKILL.md',
            },
            {
              title: 'Bind across scopes or toggle from the System Tray',
              desc: 'Use "Quick Bindings" at the bottom to attach the workflow to Global Scope, User Agents, or Projects. Any Global stack can also be toggled from Overview or by right-clicking the SkillsMan tray icon.',
              uiPath: 'Quick Bindings / Overview / System Tray',
              targetTab: 'dashboard',
              targetLabel: 'Open Overview',
            },
          ],
        },
        {
          kind: 'details',
          title: 'Note: Controlling when workflow guide files are emitted',
          bullets: [
            'A `workflow-<slug>` guide deploys only when BOTH the Workflow’s "Generate workflow guide SKILL.md" toggle AND the target Agent/Project’s workflow guide toggle are enabled.',
            'If a Skill appears in multiple stages or active workflows, SkillsMan deduplicates it automatically.',
          ],
        },
      ],
    },
    {
      id: 'troubleshoot',
      group: 'guides',
      navTitle: 'Muting, Conflicts & Portable Mode',
      eyebrow: 'Common Workflows · Chapter 7',
      title: 'Muting, Conflicts & Portable Mode',
      lead: 'Practical answers for day-to-day maintenance: muting one agent, resolving file conflicts safely, setting proxies, and running from a USB drive.',
      readTime: '3 min read',
      blocks: [
        {
          kind: 'topics',
          items: [
            {
              id: 'topic-mute-trace',
              title: '1. Mute a Global Skill for one Agent & trace disk paths',
              desc: 'In Matrix (Global view), click a green "Inherited" cell under any agent column to flip it to orange "Muted"—removing it only from that agent.',
              targetTab: 'matrix',
              targetLabel: 'Open Matrix',
              tip: 'Press Ctrl+K anywhere, type a Skill name, and open the "Effective Trace" tab in its drawer to audit every active or muted path.',
            },
            {
              id: 'topic-conflicts',
              title: '2. Fix red conflict or drift alerts safely',
              desc: 'When an unmanaged folder already exists at a target path (conflict) or a Copy target was edited on disk (drift), SkillsMan stops without overwriting and gives you safe options under Overview → Health & Conflicts:',
              bullets: [
                'Keep the existing folder: click "Adopt to Store" to import it into your central library.',
                'Use the store version safely: click "Backup & Overwrite" to archive the existing folder into backups/ first.',
                'Refresh drifted copies or broken links: click "Force Sync Copy".',
              ],
              targetTab: 'dashboard',
              targetLabel: 'Open Overview',
            },
            {
              id: 'topic-proxy',
              title: '3. Fix slow or timed-out GitHub clones and market searches',
              desc: 'Open Settings → Network, Proxy & GitHub to configure an HTTP/SOCKS5 proxy (e.g. http://127.0.0.1:7890), a GitHub Mirror Prefix (e.g. https://gh-proxy.com/), or a GitHub PAT for private repos, then click "Save Settings".',
              targetTab: 'settings',
              targetLabel: 'Open Settings',
            },
            {
              id: 'topic-portable',
              title: '4. Enable USB Portable Mode & background tray persistence',
              desc: 'Place an empty file named `portable` (no extension) or a `data/` folder next to `SkillsMan.exe` and restart. The title bar displays a "Portable" badge and stores everything inside `./data`.',
              bullets: [
                'In Settings → System Tray & Background, you can also enable "Minimize to tray on close" and "Start minimized at Windows logon".',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'ui-reference',
      group: 'reference',
      navTitle: '8 UI Modules Reference',
      eyebrow: 'Reference · Chapter 8',
      title: '8 UI Modules Reference',
      lead: 'A compact guide to every page in SkillsMan. Each section shows its purpose by default—expand any item to inspect every button and setting.',
      blocks: [
        {
          kind: 'modules',
          items: [
            {
              id: 'mod-dashboard',
              navTab: 'dashboard',
              title: '1. Overview',
              summary: 'Home dashboard for store stats, quick Global workflow toggles, health resolution, and repo updates.',
              controls: [
                { name: 'Health Check / Sync All', desc: 'Verify tracked links and Copy hashes, or reconcile all Global, User, and Project deployments.' },
                { name: '4 KPI Cards', desc: 'Show Stored Skills, Enabled Agents, Projects, and Workflows—click any card to jump to that page.' },
                { name: 'Quick Global Workflows', desc: 'Toggle Global workflow stacks on or off directly from Overview.' },
                { name: 'Health & Conflicts', desc: 'Resolve Conflict, Drift, Broken Junction, and Missing Target items via Adopt to Store, Backup & Overwrite, or Force Sync Copy.' },
                { name: 'Repository Status', desc: 'Compare cached Git clones against upstream HEADs and flag available updates.' },
              ],
              tip: 'The red badge on Overview in the navigation bar equals the active health issues count.',
            },
            {
              id: 'mod-matrix',
              navTab: 'matrix',
              title: '2. Assignment Matrix',
              summary: 'Interactive Workflow/Skill × Agent grid across Global, User Level, and Project Level scopes.',
              controls: [
                { name: 'Scope Switch', desc: 'Toggle between Global, User Level, and Project Level (with project selector).' },
                { name: 'Kind Filter & Search', desc: 'Filter All Items, Skills Only, or Workflows Only, plus instant name/slug search.' },
                { name: 'Left Column Toggle', desc: 'Toggle Global binding in Global view or project-wide binding in Project view.' },
                { name: 'Agent Grid Cells', desc: 'Click to mute/unmute in Global view, or toggle Direct/Muted in User and Project views.' },
                { name: 'Row Title Click', desc: 'Click any Skill row title to open its Skill Drawer.' },
              ],
              tip: 'Workflows are grouped above Skills with their accent dots for quick scanning.',
            },
            {
              id: 'mod-library',
              navTab: 'library',
              title: '3. Skills Library & Drawer',
              summary: 'Central store for adopting local skills, importing folders/ZIPs, authoring, editing, and tracing.',
              controls: [
                { name: 'Adopt Local Skills', desc: 'Scan agent user folders for unmanaged SKILL.md directories and import them while preserving links.' },
                { name: 'Import Folder / Import ZIP', desc: 'Import local Skill directories or .zip archives via native Windows file pickers.' },
                { name: 'New Skill', desc: 'Create a new Skill with serialized YAML frontmatter and Markdown body.' },
                { name: 'Source Filter', desc: 'Filter cards by All Sources / Local / Git / Market / Adopted alongside live search.' },
                { name: 'Skill Drawer', desc: 'Preview Markdown, edit inline (Save & Sync), inspect Effective Trace, apply upstream updates, or open in an external editor.' },
              ],
              tip: 'Deleting a Skill removes its store folder, clears scope bindings, and cleans up tracked deployments.',
            },
            {
              id: 'mod-workflows',
              navTab: 'workflows',
              title: '4. Workflow Stacks',
              summary: 'Bundle Skills into ordered stages, optionally emit workflow guides, and bind across scopes.',
              controls: [
                { name: 'New / Save / Delete Workflow', desc: 'Edit workflow name, description, accent color, and stage layout.' },
                { name: 'Stage Builder', desc: 'Add, rename, reorder, or remove stages and attach Skills to each stage.' },
                { name: 'Generate workflow guide SKILL.md', desc: 'Emits `workflow-<slug>/SKILL.md` when enabled alongside Agent/Project guide settings.' },
                { name: 'Quick Bindings', desc: 'Bind the active workflow directly to Global Scope, User Agents, or Projects.' },
              ],
              tip: 'Duplicate Skills across stages or active workflows are deduplicated automatically on sync.',
            },
            {
              id: 'mod-projects',
              navTab: 'projects',
              title: '5. Projects',
              summary: 'Independent per-repo configuration for agents, workflows, direct skills, deploy mode, and .gitignore.',
              controls: [
                { name: 'Add Project / Scan Workspace', desc: 'Add a repo folder or scan up to 2 directory levels deep for Git/Go/Node/Python/Rust repos.' },
                { name: 'Enabled Agents', desc: 'Choose which agents receive project-relative deployments in this repository.' },
                { name: 'Bound Workflows & Direct Skills', desc: 'Assign repo-specific stacks or Skills; right-click a skill pill to open its drawer.' },
                { name: 'Deploy Mode Override', desc: 'Switch between Follow Agent Default, Windows Junction, and Real File Copy.' },
                { name: 'Auto-manage .gitignore block', desc: 'Atomically maintains the `# >>> SkillsMan Managed >>>` block inside `.gitignore`.' },
                { name: 'Per-Agent Overrides', desc: 'Override deploy mode or add Extra Skills for a single agent inside the project.' },
              ],
              tip: 'Removing a project cleans up its managed links/copies and removes its managed .gitignore block.',
            },
            {
              id: 'mod-repos',
              navTab: 'repos',
              title: '6. Repos & Market',
              summary: 'Manage Git/GitHub Skill repositories (single or monorepo) and search skills.sh or custom JSON registries.',
              controls: [
                { name: 'Add & Scan Git Repository', desc: 'Supports `owner/repo` shorthand or full Git URL with optional branch; discovers every SKILL.md subpath.' },
                { name: 'Pull & Scan / Check All Updates / Install Selected', desc: 'Detect upstream commits, install specific skills from monorepos, and see already-installed badges.' },
                { name: 'Online Market (skills.sh)', desc: 'Search skills by keyword and install directly into the central store.' },
                { name: 'Add Custom JSON Registry', desc: 'Connect team or third-party JSON feeds supporting the `{query}` placeholder.' },
              ],
              tip: 'Both Git clones and registry searches honor your HTTP Proxy, GitHub Mirror, and PAT.',
            },
            {
              id: 'mod-agents',
              navTab: 'agents',
              title: '7. Agents',
              summary: 'Configure 11 built-in AI coding agents and custom tool profiles, paths, defaults, and mutes.',
              controls: [
                { name: 'Redetect Installed Agents', desc: 'Rescan local config directories and automatically enable newly detected tools.' },
                { name: 'Add Custom Agent', desc: 'Define custom agents with user directory, project relative directory, and default mode.' },
                { name: 'Agent Expander Settings', desc: 'Edit `~` / `%USERPROFILE%` / `%APPDATA%` path templates, default mode, workflow guide toggle, and Muted Global Items.' },
              ],
              tip: 'Built-in agents can be toggled off but not deleted; custom agents can be deleted anytime.',
            },
            {
              id: 'mod-settings',
              navTab: 'settings',
              title: '8. Settings',
              summary: 'Configure theme, accent sync, language, navigation position, central store root, proxy, and tray behavior.',
              controls: [
                { name: 'Appearance & Language', desc: 'System/Light/Dark theme, Windows DWM accent sync, English / Simplified Chinese, and Left Sidebar / Single-Row Top Bar navigation—also one-click toggleable via the top-right title bar buttons (中/EN, theme, layout).' },
                { name: 'Central Store & Portable Mode', desc: 'Inspect or open the active data root, or pick a custom store path in Standard Mode.' },
                { name: 'Network, Proxy & GitHub', desc: 'Set HTTP/SOCKS5 proxy, GitHub Mirror Prefix, and GitHub Personal Access Token.' },
                { name: 'System Tray & Background', desc: 'Minimize to tray on close, logon autostart (`--minimized`), background update interval (>= 15 min), and External Editor.' },
              ],
              tip: 'Click "Save Settings" after editing text inputs such as Proxy, Mirror, Token, or External Editor.',
            },
          ],
        },
      ],
    },
    {
      id: 'agents-table',
      group: 'reference',
      navTitle: 'Supported AI Tool Paths',
      eyebrow: 'Reference · Chapter 9',
      title: 'Supported AI Tool Paths',
      lead: 'Built-in user-level and project-relative Skill directories for the 11 supported agents. Add any other tool anytime on the Agents page.',
      headerAction: {
        label: 'Open Agents',
        targetTab: 'agents',
      },
      blocks: [
        {
          kind: 'agents-table',
          headers: ['Agent Name', 'User Skills Directory', 'Project Relative Directory', 'Default Mode', 'Detection Markers'],
        },
      ],
    },
    {
      id: 'mechanisms',
      group: 'reference',
      navTitle: 'Core Mechanisms & SKILL.md Spec',
      eyebrow: 'Reference · Chapter 10',
      title: 'Core Mechanisms & SKILL.md Spec',
      lead: 'Technical details for resolution precedence, SKILL.md frontmatter parsing, health checks, and keyboard/tray shortcuts—collapsed by default.',
      blocks: [
        {
          kind: 'mechanisms',
          items: [
            {
              id: 'mech-scope',
              badge: 'Mechanism 1',
              title: '3-Tier Resolution & Mute Precedence',
              summary: 'User-level and Project-level effective lists are computed independently.',
              paragraphs: [
                'Global bindings target enabled agents’ user folders only and never pollute project folders. Duplicate hits across workflows or direct assignments merge into one target with combined source tags.',
              ],
              bullets: [
                'User Level: `(Global Items − Agent Global Mutes) ∪ Agent Direct User Items`. Direct User assignment overrides Global mute.',
                'Project Level: `(Project Direct Skills ∪ Project Workflows − Project Exclusions − Agent Mutes) ∪ Per-Agent Extra Items`.',
              ],
            },
            {
              id: 'mech-deploy',
              badge: 'Mechanism 2',
              title: 'Deploy Mode Precedence & Junction vs Copy Comparison',
              summary: 'Resolved in order: Per-Agent Project Override > Project Override > Agent Default (defaults to Junction).',
              paragraphs: [
                'Windows Junctions use native FSCTL reparse points and require zero administrator privileges.',
              ],
              table: {
                headers: ['Dimension', 'Junction (Default)', 'Copy (Real File Copy)'],
                rows: [
                  ['Disk Footprint', 'Zero duplicate files; points to central store/', 'Independent file copy at target path'],
                  ['Edit Propagation', 'Instant across all linked agents', 'Updated on Save & Sync / Sync All via SHA-256 comparison'],
                  ['Git / Container Friendly', 'No (machine-local link)', 'Yes (real files portable across machines)'],
                  ['Local Edit Protection', 'Edits canonical copy directly', 'Modified target triggers drift conflict instead of overwriting'],
                ],
              },
            },
            {
              id: 'mech-skillmd',
              badge: 'Mechanism 3',
              title: 'SKILL.md Frontmatter Schema & Fallbacks',
              summary: 'Case-insensitive SKILL.md discovery inside each Skill folder (skipping .git and node_modules).',
              paragraphs: [
                'If `name` or `description` is omitted in YAML frontmatter, SkillsMan falls back to the first `# Heading` (or folder name) and the first Markdown body paragraph.',
              ],
              codeBlock: {
                label: 'Canonical SKILL.md Example',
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
              badge: 'Mechanism 4',
              title: 'Managed .gitignore Section Format',
              summary: 'Atomically writes only between dedicated marker lines without touching existing rules.',
              paragraphs: [
                'Disabling agents, removing skills, or turning off .gitignore management automatically trims or removes the block on the next sync (and never creates an empty .gitignore).',
              ],
              codeBlock: {
                label: 'Managed Block in Project .gitignore',
                code: `# >>> SkillsMan Managed >>>
.claude/skills/git-commit-helper/
.cursor/skills/git-commit-helper/
# <<< SkillsMan Managed <<<`,
              },
            },
            {
              id: 'mech-health',
              badge: 'Mechanism 5',
              title: 'Health Check Issue Types & Non-Destructive Fixes',
              summary: 'SkillsMan never silently overwrites unmanaged directories or modified Copy targets.',
              paragraphs: [
                'All anomalous targets surface under Overview → Health & Conflicts.',
              ],
              table: {
                headers: ['Kind', 'Cause', 'Recommended Action'],
                rows: [
                  ['Conflict', 'An unmanaged folder already exists at the target path, or a Copy target has unsynced edits', 'Click "Adopt to Store" to keep it, or "Backup & Overwrite" to archive into backups/ first'],
                  ['Drift', 'A Copy-mode folder was edited on disk so its SHA-256 differs from its recorded hash', 'Click "Force Sync Copy" to restore from store/, or merge changes back first'],
                  ['Broken Junction', 'Junction became a regular folder, points to a stale path, or its target is missing', 'Click "Force Sync Copy" to recreate the link'],
                  ['Missing Target', 'Tracked deployment folder was removed externally from disk', 'Click "Force Sync Copy" or "Sync All" to restore'],
                ],
              },
            },
            {
              id: 'mech-storage',
              badge: 'Mechanism 6',
              title: 'Data Root Layout, Portable Mode, Ctrl+K & System Tray',
              summary: 'Where SkillsMan stores state and how global shortcuts work.',
              paragraphs: [
                'Standard mode defaults to `~/.skillsman` (custom paths are saved in `%LOCALAPPDATA%\\SkillsMan\\bootstrap.json`). Placing an empty `portable` file or `data/` folder beside `SkillsMan.exe` activates Portable Mode using `./data`.',
              ],
              bullets: [
                'Data Root Layout: `state.json` (config & deployment map), `store/` (canonical Skills), `repos/` (Git caches), `guides/` (workflow guides), `backups/` (conflict archives), `docs/` (browser cache).',
                'Command Palette (`Ctrl+K`): Jump to tabs, open any Skill drawer, trigger Sync All, or Open Docs in Browser.',
                'Top-Right Quick Toggles & Adaptive Navigation: One-click Language (`中` / `EN`), Light/Dark theme, and Left Sidebar / Single-Row Top Bar toggles live in the title bar (narrow top bars collapse overflow items into `⋯`); the left rail can also collapse at the bottom.',
                'Windows System Tray: Left-click toggles the window; right-click offers Quick Global Workflows checkboxes, Sync All, Health Check, Update Check, Guide & Docs, and Start Minimized on Boot (`--minimized`).',
              ],
            },
          ],
        },
      ],
    },
  ],
};
