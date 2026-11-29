import React, { useEffect, useRef, useState } from 'react';
import {
  Palette,
  Languages,
  HardDrive,
  FolderOpen,
  Globe,
  KeyRound,
  BellRing,
  Power,
  Terminal,
  Save,
  Info,
  PanelTop,
} from 'lucide-react';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import {
  Language,
  NavPosition,
  ThemeMode,
  type Settings,
} from '../../bindings/skillsman/internal/model/models';
import { useApp } from '../context/AppContext';
import { getTranslations } from '../i18n/translations';
import {
  Badge,
  PageHeader,
  SegmentedControl,
  SettingsCard,
  ToggleSwitch,
} from '../components/FluentUI';

interface TextDraft {
  customStoreRoot: string;
  httpProxy: string;
  githubMirror: string;
  githubToken: string;
  defaultEditor: string;
  checkIntervalMinutes: number;
}

type TextDraftKey = keyof TextDraft;

export const SettingsPage: React.FC = () => {
  const { snapshot, refresh, notify, t } = useApp();
  const [textDraft, setTextDraft] = useState<TextDraft | null>(null);
  const [intervalInput, setIntervalInput] = useState('60');
  const [saving, setSaving] = useState(false);
  const dirtyFieldsRef = useRef<Set<TextDraftKey>>(new Set());

  const clampInterval = (raw: string): number => {
    const parsed = parseInt(raw.trim(), 10);
    if (Number.isNaN(parsed)) return 60;
    return Math.max(15, Math.min(1440, parsed));
  };

  useEffect(() => {
    const s = snapshot?.state.settings;
    if (!s) return;
    const dirty = dirtyFieldsRef.current;
    setTextDraft((prev) => {
      const base: TextDraft = {
        customStoreRoot: s.customStoreRoot ?? '',
        httpProxy: s.httpProxy ?? '',
        githubMirror: s.githubMirror ?? '',
        githubToken: s.githubToken ?? '',
        defaultEditor: s.defaultEditor ?? '',
        checkIntervalMinutes: s.checkIntervalMinutes || 60,
      };
      if (!prev) return base;
      return {
        customStoreRoot: dirty.has('customStoreRoot') ? prev.customStoreRoot : base.customStoreRoot,
        httpProxy: dirty.has('httpProxy') ? prev.httpProxy : base.httpProxy,
        githubMirror: dirty.has('githubMirror') ? prev.githubMirror : base.githubMirror,
        githubToken: dirty.has('githubToken') ? prev.githubToken : base.githubToken,
        defaultEditor: dirty.has('defaultEditor') ? prev.defaultEditor : base.defaultEditor,
        checkIntervalMinutes: dirty.has('checkIntervalMinutes')
          ? prev.checkIntervalMinutes
          : base.checkIntervalMinutes,
      };
    });
    if (!dirty.has('checkIntervalMinutes')) {
      setIntervalInput(String(s.checkIntervalMinutes || 60));
    }
  }, [snapshot?.state.settings]);

  if (!textDraft || !snapshot) return null;

  const currentSettings = snapshot.state.settings;

  const updateTextField = <K extends TextDraftKey>(key: K, value: TextDraft[K]) => {
    dirtyFieldsRef.current.add(key);
    setTextDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const persistSettings = async (next: Settings, clearKeys: TextDraftKey[] = []) => {
    if (saving) return;
    const clamped = clampInterval(String(next.checkIntervalMinutes ?? 60));
    const sanitized: Settings = { ...next, checkIntervalMinutes: clamped };
    setSaving(true);
    try {
      await SkillsService.SaveSettings(sanitized);
      for (const k of clearKeys) {
        dirtyFieldsRef.current.delete(k);
      }
      if (clearKeys.includes('checkIntervalMinutes')) {
        setIntervalInput(String(clamped));
        setTextDraft((prev) => (prev ? { ...prev, checkIntervalMinutes: clamped } : prev));
      }
      await refresh();
      const nextT = getTranslations(sanitized.language);
      notify(nextT.settings.savedToast, 'success');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveImmediate = (patch: Partial<Settings>) => {
    void persistSettings({ ...currentSettings, ...patch });
  };

  const saveTextForm = () => {
    const clamped = clampInterval(intervalInput);
    const next: Settings = {
      ...currentSettings,
      customStoreRoot: textDraft.customStoreRoot,
      httpProxy: textDraft.httpProxy,
      githubMirror: textDraft.githubMirror,
      githubToken: textDraft.githubToken,
      defaultEditor: textDraft.defaultEditor,
      checkIntervalMinutes: clamped,
    };
    void persistSettings(next, [
      'customStoreRoot',
      'httpProxy',
      'githubMirror',
      'githubToken',
      'defaultEditor',
      'checkIntervalMinutes',
    ]);
  };

  const handlePickStore = async () => {
    try {
      const dir = await SkillsService.PickStoreRootFolder();
      if (dir) {
        await persistSettings({ ...currentSettings, customStoreRoot: dir }, ['customStoreRoot']);
        setTextDraft((prev) => (prev ? { ...prev, customStoreRoot: dir } : prev));
      }
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={saveTextForm}
            className="fluent-btn fluent-btn-primary"
          >
            <Save size={14} />
            {t.settings.saveBtn}
          </button>
        }
      />

      {/* Appearance & Language */}
      <section className="space-y-2">
        <div className="text-[12.5px] font-semibold text-[var(--text-secondary)] px-1">
          {t.settings.secAppearance}
        </div>
        <SettingsCard
          icon={<Palette size={16} />}
          title={t.settings.themeLabel}
          description={t.settings.themeDesc}
          right={
            <SegmentedControl
              value={currentSettings.theme}
              onChange={(v) => saveImmediate({ theme: v as ThemeMode })}
              options={[
                { value: ThemeMode.ThemeSystem, label: t.settings.themeSystem },
                { value: ThemeMode.ThemeLight, label: t.settings.themeLight },
                { value: ThemeMode.ThemeDark, label: t.settings.themeDark },
              ]}
            />
          }
        />
        <SettingsCard
          icon={<Palette size={16} />}
          title={t.settings.accentLabel}
          description={t.settings.accentDesc}
          right={
            <div className="flex items-center gap-3">
              <span
                className="w-4 h-4 rounded-full border border-[var(--card-border)]"
                style={{ background: snapshot.systemTheme.accentColor }}
              />
              <ToggleSwitch
                checked={currentSettings.followSystemAccent}
                disabled={saving}
                onChange={(next) => saveImmediate({ followSystemAccent: next })}
              />
            </div>
          }
        />
        <SettingsCard
          icon={<Languages size={16} />}
          title={t.settings.langLabel}
          description={t.settings.langDesc}
          right={
            <SegmentedControl
              value={currentSettings.language}
              onChange={(v) => saveImmediate({ language: v as Language })}
              options={[
                { value: Language.LangZhCN, label: '简体中文' },
                { value: Language.LangEnUS, label: 'English' },
              ]}
            />
          }
        />
        <SettingsCard
          icon={<PanelTop size={16} />}
          title={t.settings.navPosLabel}
          description={t.settings.navPosDesc}
          right={
            <SegmentedControl
              value={currentSettings.navPosition || NavPosition.NavLeft}
              onChange={(v) => saveImmediate({ navPosition: v as NavPosition })}
              options={[
                { value: NavPosition.NavLeft, label: t.settings.navLeft },
                { value: NavPosition.NavTop, label: t.settings.navTop },
              ]}
            />
          }
        />
      </section>

      {/* Storage & Portable */}
      <section className="space-y-2">
        <div className="text-[12.5px] font-semibold text-[var(--text-secondary)] px-1">
          {t.settings.secStorage}
        </div>
        <SettingsCard
          icon={<HardDrive size={16} />}
          title={t.settings.storePathLabel}
          description={snapshot.portable ? t.settings.portableOn : t.settings.portableOff}
          right={
            <div className="flex items-center gap-2 min-w-0 max-w-full flex-wrap justify-end">
              <Badge tone={snapshot.portable ? 'accent' : 'neutral'} className="max-w-[280px] min-w-0 overflow-hidden">
                <span className="truncate" title={snapshot.storeRoot}>
                  {snapshot.storeRoot}
                </span>
              </Badge>
              <button
                type="button"
                onClick={() =>
                  void SkillsService.OpenStoreFolder().catch((err: any) =>
                    notify(err?.message || String(err), 'error')
                  )
                }
                className="fluent-btn text-[12px] py-1 shrink-0"
              >
                <FolderOpen size={13} />
                {t.settings.openDir}
              </button>
            </div>
          }
        />
        {!snapshot.portable && (
          <SettingsCard
            icon={<FolderOpen size={16} />}
            title={t.settings.customRootLabel}
            description={t.settings.customRootDesc}
            right={
              <div className="flex items-center gap-2">
                <input
                  className="fluent-input w-[220px] font-mono text-[12px]"
                  placeholder="~/.skillsman"
                  value={textDraft.customStoreRoot}
                  onChange={(e) => updateTextField('customStoreRoot', e.target.value)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handlePickStore()}
                  className="fluent-btn text-[12px] py-1"
                >
                  {t.settings.chooseDir}
                </button>
              </div>
            }
          />
        )}
      </section>

      {/* Network & Proxy */}
      <section className="space-y-2">
        <div className="text-[12.5px] font-semibold text-[var(--text-secondary)] px-1">
          {t.settings.secNetwork}
        </div>
        <SettingsCard
          icon={<Globe size={16} />}
          title={t.settings.proxyLabel}
          description={t.settings.proxyDesc}
          right={
            <input
              className="fluent-input w-[240px] font-mono text-[12px]"
              placeholder="http://127.0.0.1:7890"
              value={textDraft.httpProxy}
              onChange={(e) => updateTextField('httpProxy', e.target.value)}
            />
          }
        />
        <SettingsCard
          icon={<Globe size={16} />}
          title={t.settings.mirrorLabel}
          description={t.settings.mirrorDesc}
          right={
            <input
              className="fluent-input w-[240px] font-mono text-[12px]"
              placeholder="https://gh-proxy.com/"
              value={textDraft.githubMirror}
              onChange={(e) => updateTextField('githubMirror', e.target.value)}
            />
          }
        />
        <SettingsCard
          icon={<KeyRound size={16} />}
          title={t.settings.tokenLabel}
          description={t.settings.tokenDesc}
          right={
            <input
              type="password"
              className="fluent-input w-[240px] font-mono text-[12px]"
              placeholder="ghp_..."
              value={textDraft.githubToken}
              onChange={(e) => updateTextField('githubToken', e.target.value)}
            />
          }
        />
      </section>

      {/* Tray & Background */}
      <section className="space-y-2">
        <div className="text-[12.5px] font-semibold text-[var(--text-secondary)] px-1">
          {t.settings.secTray}
        </div>
        <SettingsCard
          icon={<BellRing size={16} />}
          title={t.settings.closeToTrayLabel}
          description={t.settings.closeToTrayDesc}
          right={
            <ToggleSwitch
              checked={currentSettings.closeToTray}
              disabled={saving}
              onChange={(next) => saveImmediate({ closeToTray: next })}
            />
          }
        />
        <SettingsCard
          icon={<Power size={16} />}
          title={t.settings.autoStartLabel}
          description={t.settings.autoStartDesc}
          right={
            <ToggleSwitch
              checked={currentSettings.autoStart}
              disabled={saving}
              onChange={(next) => saveImmediate({ autoStart: next })}
            />
          }
        />
        <SettingsCard
          icon={<BellRing size={16} />}
          title={t.settings.autoUpdateLabel}
          description={t.settings.autoUpdateDesc}
          right={
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={15}
                max={1440}
                className="fluent-input w-[84px] text-center"
                value={intervalInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setIntervalInput(val);
                  dirtyFieldsRef.current.add('checkIntervalMinutes');
                  const parsed = parseInt(val, 10);
                  updateTextField('checkIntervalMinutes', Number.isNaN(parsed) ? 60 : parsed);
                }}
                onBlur={() => {
                  const clamped = clampInterval(intervalInput);
                  setIntervalInput(String(clamped));
                  updateTextField('checkIntervalMinutes', clamped);
                }}
              />
              <ToggleSwitch
                checked={currentSettings.autoCheckUpdates}
                disabled={saving}
                onChange={(next) => saveImmediate({ autoCheckUpdates: next })}
              />
            </div>
          }
        />
        <SettingsCard
          icon={<Terminal size={16} />}
          title={t.settings.editorLabel}
          description={t.settings.editorDesc}
          right={
            <input
              className="fluent-input w-[220px] font-mono text-[12px]"
              placeholder="code"
              value={textDraft.defaultEditor}
              onChange={(e) => updateTextField('defaultEditor', e.target.value)}
            />
          }
        />
      </section>

      {/* About */}
      <SettingsCard
        icon={<Info size={16} />}
        title={`SkillsMan v${snapshot.appVersion}`}
        description={t.settings.aboutDesc}
      />
    </div>
  );
};
