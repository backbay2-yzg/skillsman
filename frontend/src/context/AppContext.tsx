import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Events } from '@wailsio/runtime';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import {
  Language,
  NavPosition,
  ThemeMode,
  type AppSnapshot,
  type HealthIssue,
  type Settings,
  type SyncSummary,
} from '../../bindings/skillsman/internal/model/models';
import { formatMsg, getTranslations, Translations } from '../i18n/translations';

export type NavTab =
  | 'dashboard'
  | 'matrix'
  | 'library'
  | 'workflows'
  | 'projects'
  | 'repos'
  | 'agents'
  | 'docs'
  | 'settings';

export interface ToastItem {
  id: number;
  message: string;
  kind: 'info' | 'success' | 'warning' | 'error';
}

interface AppContextValue {
  snapshot: AppSnapshot | null;
  loading: boolean;
  syncing: boolean;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  drawerSkillId: string | null;
  openSkillDrawer: (skillId: string) => void;
  closeSkillDrawer: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  healthIssues: HealthIssue[];
  t: Translations;
  isDark: boolean;
  navPosition: NavPosition;
  setNavPosition: (pos: NavPosition) => Promise<void>;
  toggleLanguage: () => Promise<void>;
  toggleTheme: () => Promise<void>;
  refresh: () => Promise<void>;
  runSyncAll: () => Promise<SyncSummary | null>;
  runHealthCheck: (showToast?: boolean) => Promise<HealthIssue[]>;
  notify: (message: string, kind?: ToastItem['kind']) => void;
  toasts: ToastItem[];
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

function computeIsDark(
  snapshot: AppSnapshot | null,
  osDarkOverride: boolean | null,
  initialMediaDark: boolean
): boolean {
  const themeSetting = snapshot?.state.settings.theme ?? 'system';
  if (themeSetting === 'dark') return true;
  if (themeSetting === 'light') return false;
  if (osDarkOverride !== null) return osDarkOverride;
  return snapshot?.systemTheme?.isDark ?? initialMediaDark;
}

function applyThemeTokens(
  snapshot: AppSnapshot | null,
  osDarkOverride: boolean | null,
  initialMediaDark: boolean
): boolean {
  const isDark = computeIsDark(snapshot, osDarkOverride, initialMediaDark);
  const root = document.documentElement;
  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const followAccent = snapshot?.state.settings.followSystemAccent ?? true;
  const accent = followAccent && snapshot?.systemTheme?.accentColor
    ? snapshot.systemTheme.accentColor
    : isDark
    ? '#60CDFF'
    : '#0078D4';

  const rgb = hexToRgb(accent);
  root.style.setProperty('--accent', accent);
  if (rgb) {
    const lum = relativeLuminance(rgb);
    root.style.setProperty('--accent-fg', lum > 0.2 ? '#0b1926' : '#ffffff');
    root.style.setProperty('--accent-soft', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isDark ? 0.16 : 0.13})`);
    root.style.setProperty('--accent-border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${isDark ? 0.36 : 0.34})`);
    // Brighten slightly on dark hover, darken on light hover
    const d = isDark ? 16 : -16;
    const hr = Math.max(0, Math.min(255, rgb.r + d));
    const hg = Math.max(0, Math.min(255, rgb.g + d));
    const hb = Math.max(0, Math.min(255, rgb.b + d));
    root.style.setProperty('--accent-hover', `rgb(${hr}, ${hg}, ${hb})`);
  } else {
    root.style.setProperty('--accent-fg', isDark ? '#0b1926' : '#ffffff');
  }

  return isDark;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [drawerSkillId, setDrawerSkillId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [healthIssues, setHealthIssues] = useState<HealthIssue[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [osDarkOverride, setOsDarkOverride] = useState<boolean | null>(null);
  const initialMediaDark = useMemo(
    () =>
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : false,
    []
  );

  const refreshSeqRef = useRef(0);
  const healthSeqRef = useRef(0);
  const settingsQueueRef = useRef<Promise<void>>(Promise.resolve());
  const toastIdRef = useRef(0);
  const snapshotRef = useRef<AppSnapshot | null>(null);
  snapshotRef.current = snapshot;
  const osDarkOverrideRef = useRef<boolean | null>(osDarkOverride);
  osDarkOverrideRef.current = osDarkOverride;

  const notify = useCallback((message: string, kind: ToastItem['kind'] = 'info') => {
    const id = Date.now() * 1000 + (++toastIdRef.current % 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refresh = useCallback(async () => {
    const seq = ++refreshSeqRef.current;
    try {
      const [snap, issues] = await Promise.all([
        SkillsService.GetSnapshot(),
        SkillsService.CheckHealth(),
      ]);
      if (seq !== refreshSeqRef.current) return;
      setSnapshot(snap);
      setHealthIssues(issues ?? []);
    } catch (err) {
      console.error('Failed to refresh snapshot', err);
    } finally {
      if (seq === refreshSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const t = useMemo(() => getTranslations(snapshot?.state.settings.language), [snapshot?.state.settings.language]);
  const tRef = useRef(t);
  tRef.current = t;
  const isDark = useMemo(
    () => computeIsDark(snapshot, osDarkOverride, initialMediaDark),
    [snapshot, osDarkOverride, initialMediaDark]
  );
  const navPosition =
    snapshot?.state.settings.navPosition === NavPosition.NavTop
      ? NavPosition.NavTop
      : NavPosition.NavLeft;

  const enqueueSettingsUpdate = useCallback(
    (
      buildPatch: (cur: AppSnapshot) => Partial<Settings> | null,
      opts?: { refreshHealth?: boolean }
    ): Promise<void> => {
      const task = settingsQueueRef.current.then(async () => {
        const cur = snapshotRef.current;
        if (!cur) return;
        const patch = buildPatch(cur);
        if (!patch) return;
        const updated = await SkillsService.SaveSettings({
          ...cur.state.settings,
          ...patch,
        });
        snapshotRef.current = updated;
        setSnapshot(updated);
        if (opts?.refreshHealth) {
          const seq = ++healthSeqRef.current;
          const issues = (await SkillsService.CheckHealth()) ?? [];
          if (seq === healthSeqRef.current) {
            setHealthIssues(issues);
          }
        }
      });
      settingsQueueRef.current = task.catch(() => {});
      return task.catch((err: any) => {
        notify(err?.message || String(err), 'error');
      });
    },
    [notify]
  );

  const setNavPosition = useCallback(
    async (pos: NavPosition) =>
      enqueueSettingsUpdate((cur) =>
        cur.state.settings.navPosition === pos ? null : { navPosition: pos }
      ),
    [enqueueSettingsUpdate]
  );

  const toggleLanguage = useCallback(
    async () =>
      enqueueSettingsUpdate(
        (cur) => ({
          language:
            cur.state.settings.language === Language.LangEnUS
              ? Language.LangZhCN
              : Language.LangEnUS,
        }),
        { refreshHealth: true }
      ),
    [enqueueSettingsUpdate]
  );

  const toggleTheme = useCallback(
    async () =>
      enqueueSettingsUpdate((cur) => {
        const darkNow = computeIsDark(cur, osDarkOverrideRef.current, initialMediaDark);
        return { theme: darkNow ? ThemeMode.ThemeLight : ThemeMode.ThemeDark };
      }),
    [enqueueSettingsUpdate, initialMediaDark]
  );

  useEffect(() => {
    applyThemeTokens(snapshot, osDarkOverride, initialMediaDark);
  }, [snapshot, osDarkOverride, initialMediaDark]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setOsDarkOverride(e.matches);
      void SkillsService.GetSystemTheme()
        .then((sys) => {
          setSnapshot((prev) => (prev ? { ...prev, systemTheme: sys } : prev));
        })
        .catch(() => {});
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const runSyncAll = useCallback(async (): Promise<SyncSummary | null> => {
    setSyncing(true);
    try {
      const res = await SkillsService.SyncAll();
      await refresh();
      const curT = tRef.current;
      if (res.errors && res.errors.length > 0) {
        notify(
          formatMsg(curT.common.syncPartialErrorsToast, {
            count: res.errors.length,
            first: res.errors[0],
          }),
          'error'
        );
      } else if (res.conflicts && res.conflicts.length > 0) {
        notify(
          formatMsg(curT.common.syncConflictsToast, {
            count: res.conflicts.length,
          }),
          'warning'
        );
      } else {
        notify(
          formatMsg(curT.common.syncSuccessToast, {
            created: res.created,
            updated: res.updated,
            removed: res.removed,
          }),
          'success'
        );
      }
      return res;
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
      return null;
    } finally {
      setSyncing(false);
    }
  }, [notify, refresh]);

  const runHealthCheck = useCallback(async (showToast = false): Promise<HealthIssue[]> => {
    try {
      const issues = (await SkillsService.CheckHealth()) ?? [];
      setHealthIssues(issues);
      if (showToast) {
        if (issues.length === 0) {
          notify(t.common.healthCheckOk, 'success');
        } else {
          notify(`${t.common.healthCheckIssues}: ${issues.length}`, 'warning');
        }
      }
      return issues;
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
      return [];
    }
  }, [notify, t.common.healthCheckIssues, t.common.healthCheckOk]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const offState = Events.On('state:changed', (ev: any) => {
      if (ev?.data === 'tray:health') {
        setActiveTab('dashboard');
      } else if (ev?.data === 'tray:docs') {
        setActiveTab('docs');
      }
      void refresh();
    });
    const offUpdate = Events.On('update:available', (ev: any) => {
      if (ev?.data) {
        notify(`${tRef.current.common.reposUpdated}: ${ev.data}`, 'info');
      }
      void refresh();
    });
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      offState();
      offUpdate();
      window.removeEventListener('keydown', handleKey);
    };
  }, [notify, refresh]);

  const value = useMemo<AppContextValue>(
    () => ({
      snapshot,
      loading,
      syncing,
      activeTab,
      setActiveTab,
      drawerSkillId,
      openSkillDrawer: (id) => setDrawerSkillId(id),
      closeSkillDrawer: () => setDrawerSkillId(null),
      commandOpen,
      setCommandOpen,
      healthIssues,
      t,
      isDark,
      navPosition,
      setNavPosition,
      toggleLanguage,
      toggleTheme,
      refresh,
      runSyncAll,
      runHealthCheck,
      notify,
      toasts,
      dismissToast,
    }),
    [
      snapshot,
      loading,
      syncing,
      activeTab,
      drawerSkillId,
      commandOpen,
      healthIssues,
      t,
      isDark,
      navPosition,
      setNavPosition,
      toggleLanguage,
      toggleTheme,
      refresh,
      runSyncAll,
      runHealthCheck,
      notify,
      toasts,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
