export type DocLocale = 'zh-CN' | 'en-US';

export type DocTab = 'guide' | 'features';

export type DocGroupId = 'start' | 'guides' | 'reference';

export type DocChapterId =
  | 'welcome'
  | 'quickstart'
  | 'scopes'
  | 'create-adopt'
  | 'projects'
  | 'workflows'
  | 'troubleshoot'
  | 'ui-reference'
  | 'agents-table'
  | 'mechanisms';

export type AppNavTarget =
  | 'dashboard'
  | 'matrix'
  | 'library'
  | 'workflows'
  | 'projects'
  | 'repos'
  | 'agents'
  | 'settings'
  | 'docs';

export interface ScopeLayerDoc {
  id: 'store' | 'global' | 'user' | 'project';
  badge: string;
  title: string;
  pathHint: string;
  meaning: string;
  whenToUse: string;
  ruleSummary: string;
}

export interface MatrixBadgeLegend {
  id: string;
  label: string;
  tone: 'accent' | 'success' | 'warning' | 'danger' | 'neutral';
  meaning: string;
  clickAction: string;
}

export interface FeatureControlDoc {
  name: string;
  desc: string;
}

export interface FeatureModuleDoc {
  id: string;
  navTab: AppNavTarget;
  title: string;
  summary: string;
  controls: FeatureControlDoc[];
  tip?: string;
}

export interface MechanismSection {
  id: string;
  badge: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  codeBlock?: {
    label: string;
    code: string;
  };
}

export interface AgentPresetDoc {
  id: string;
  name: string;
  userSkillsDir: string;
  projectSkillsRelDir: string;
  defaultMode: 'junction' | 'copy';
  detectNotesZh: string;
  detectNotesEn: string;
}

export interface SkillTemplateDoc {
  id: string;
  badgeZh: string;
  badgeEn: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  code: string;
}

export type DocBlock =
  | {
      kind: 'flow';
      title?: string;
      nodes: { step: string; title: string; desc: string }[];
    }
  | {
      kind: 'concepts';
      title?: string;
      items: { label: string; title: string; analogy: string; desc: string }[];
    }
  | {
      kind: 'goals';
      title: string;
      items: {
        title: string;
        desc: string;
        targetChapter: DocChapterId;
        actionLabel: string;
      }[];
    }
  | { kind: 'sandbox' }
  | {
      kind: 'steps';
      title?: string;
      items: {
        title: string;
        desc: string;
        uiPath?: string;
        targetTab?: AppNavTarget;
        targetLabel?: string;
        tip?: string;
      }[];
    }
  | {
      kind: 'callout';
      tone: 'info' | 'success' | 'warning';
      title: string;
      body: string;
    }
  | {
      kind: 'scope-explorer';
      title?: string;
      subtitle?: string;
      layers: ScopeLayerDoc[];
    }
  | {
      kind: 'legend';
      title: string;
      subtitle?: string;
      items: MatrixBadgeLegend[];
    }
  | {
      kind: 'table';
      title?: string;
      subtitle?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      kind: 'topics';
      items: {
        id: string;
        title: string;
        desc: string;
        bullets?: string[];
        targetTab?: AppNavTarget;
        targetLabel?: string;
        tip?: string;
      }[];
    }
  | {
      kind: 'details';
      title: string;
      bullets: string[];
    }
  | {
      kind: 'templates';
      title: string;
      subtitle?: string;
    }
  | {
      kind: 'modules';
      items: FeatureModuleDoc[];
    }
  | {
      kind: 'agents-table';
      headers: [string, string, string, string, string];
    }
  | {
      kind: 'mechanisms';
      items: MechanismSection[];
    };

export interface DocGroup {
  id: DocGroupId;
  label: string;
  chapters: DocChapterId[];
}

export interface DocChapter {
  id: DocChapterId;
  group: DocGroupId;
  navTitle: string;
  eyebrow: string;
  title: string;
  lead: string;
  readTime?: string;
  headerAction?: {
    label: string;
    targetTab: AppNavTarget;
  };
  blocks: DocBlock[];
}

export interface LocalizedDocs {
  locale: DocLocale;
  meta: {
    pageTitle: string;
    pageSubtitle: string;
    brandTitle: string;
    offlineBadge: string;
    openBrowserBtn: string;
    searchPlaceholder: string;
    clearSearch: string;
    noSearchMatches: string;
    searchResultsTitle: string;
    searchBackBtn: string;
    searchActiveBanner: string;
    prevChapterLabel: string;
    nextChapterLabel: string;
    tocSelectLabel: string;
    openPageBtn: string;
    expandDetails: string;
    collapseDetails: string;
    copyBtn: string;
    copiedText: string;
    tipPrefix: string;
    scopeWhenPrefix: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
  };
  sandbox: {
    badge: string;
    title: string;
    descReady: string;
    descExists: string;
    offlineHint: string;
    createBtn: string;
    openDrawerBtn: string;
    goMatrixBtn: string;
    cleanupBtn: string;
    createdToast: string;
    cleanedToast: string;
  };
  groups: DocGroup[];
  chapters: DocChapter[];
}
