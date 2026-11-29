import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  Grid3X3,
  Lightbulb,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import {
  BUILTIN_AGENTS_DOC,
  DOCS_DATA,
  PRACTICE_SKILL_PRESETS,
  PRACTICE_SKILL_TAG,
  SKILL_TEMPLATES,
  type AppNavTarget,
  type DocBlock,
  type DocChapter,
  type DocChapterId,
  type DocLocale,
  type DocTab,
  type FeatureModuleDoc,
  type LocalizedDocs,
  type MechanismSection,
} from '../data/docs/index.ts';
import { useApp, type NavTab } from '../context/AppContext';
import { formatDeployMode } from '../i18n/translations';
import { Badge, PageHeader } from '../components/FluentUI';

function matchesQuery(text: string, q: string): boolean {
  if (!q) return true;
  return text.toLowerCase().includes(q);
}

function getModuleSearchText(m: FeatureModuleDoc): string {
  return `${m.title} ${m.summary} ${m.controls.map((c) => `${c.name} ${c.desc}`).join(' ')} ${m.tip ?? ''}`;
}

function getMechanismSearchText(m: MechanismSection): string {
  const tableText = m.table
    ? `${m.table.headers.join(' ')} ${m.table.rows.map((r) => r.join(' ')).join(' ')}`
    : '';
  return `${m.badge} ${m.title} ${m.summary} ${m.paragraphs.join(' ')} ${(m.bullets ?? []).join(' ')} ${tableText} ${m.codeBlock?.code ?? ''}`;
}

function getBlockSearchText(block: DocBlock, locale: DocLocale): string {
  switch (block.kind) {
    case 'flow':
      return `${block.title ?? ''} ${block.nodes.map((n) => `${n.title} ${n.desc}`).join(' ')}`;
    case 'concepts':
      return `${block.title ?? ''} ${block.items.map((i) => `${i.title} ${i.analogy} ${i.desc}`).join(' ')}`;
    case 'goals':
      return `${block.title} ${block.items.map((i) => `${i.title} ${i.desc}`).join(' ')}`;
    case 'sandbox':
      return 'sandbox demo skill 沙盒 练习 示例';
    case 'steps':
      return `${block.title ?? ''} ${block.items.map((s) => `${s.title} ${s.desc} ${s.uiPath ?? ''} ${s.tip ?? ''}`).join(' ')}`;
    case 'callout':
      return `${block.title} ${block.body}`;
    case 'scope-explorer':
      return `${block.title ?? ''} ${block.subtitle ?? ''} ${block.layers.map((l) => `${l.badge} ${l.title} ${l.pathHint} ${l.meaning} ${l.whenToUse} ${l.ruleSummary}`).join(' ')}`;
    case 'legend':
      return `${block.title} ${block.subtitle ?? ''} ${block.items.map((i) => `${i.label} ${i.meaning} ${i.clickAction}`).join(' ')}`;
    case 'table':
      return `${block.title ?? ''} ${block.subtitle ?? ''} ${block.headers.join(' ')} ${block.rows.map((r) => r.join(' ')).join(' ')}`;
    case 'topics':
      return block.items
        .map((t) => `${t.title} ${t.desc} ${(t.bullets ?? []).join(' ')} ${t.tip ?? ''}`)
        .join(' ');
    case 'details':
      return `${block.title} ${block.bullets.join(' ')}`;
    case 'templates':
      return `${block.title} ${block.subtitle ?? ''} ${SKILL_TEMPLATES.map((tpl) =>
        `${locale === 'en-US' ? tpl.titleEn : tpl.titleZh} ${locale === 'en-US' ? tpl.descEn : tpl.descZh} ${tpl.code}`
      ).join(' ')}`;
    case 'modules':
      return block.items.map(getModuleSearchText).join(' ');
    case 'agents-table':
      return `${block.headers.join(' ')} ${BUILTIN_AGENTS_DOC.map(
        (a) =>
          `${a.name} ${a.userSkillsDir} ${a.projectSkillsRelDir} ${
            locale === 'en-US' ? a.detectNotesEn : a.detectNotesZh
          }`
      ).join(' ')}`;
    case 'mechanisms':
      return block.items.map(getMechanismSearchText).join(' ');
  }
}

function getChapterSearchText(ch: DocChapter, locale: DocLocale): string {
  return `${ch.navTitle} ${ch.eyebrow} ${ch.title} ${ch.lead} ${ch.blocks
    .map((b) => getBlockSearchText(b, locale))
    .join(' ')}`;
}

function buildSearchResults(doc: LocalizedDocs, q: string) {
  const groupNameMap = new Map(doc.groups.map((g) => [g.id, g.label]));
  return doc.chapters
    .filter((ch) => matchesQuery(getChapterSearchText(ch, doc.locale), q))
    .map((ch) => ({
      chapter: ch,
      groupLabel: groupNameMap.get(ch.group) ?? '',
    }));
}

export const DocsPage: React.FC = () => {
  const { snapshot, setActiveTab, openSkillDrawer, refresh, notify, t } = useApp();

  const locale: DocLocale = snapshot?.state.settings.language === 'en-US' ? 'en-US' : 'zh-CN';
  const currentTheme = snapshot?.state.settings.theme ?? 'system';
  const doc = DOCS_DATA[locale];

  const [activeChapterId, setActiveChapterId] = useState<DocChapterId>('welcome');
  const [search, setSearch] = useState('');
  const [searchPickedChapter, setSearchPickedChapter] = useState(false);
  const [activeScope, setActiveScope] = useState<'store' | 'global' | 'user' | 'project'>('store');
  const [activeTplId, setActiveTplId] = useState<string>(SKILL_TEMPLATES[0]?.id ?? 'tpl-minimal');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [sandboxBusy, setSandboxBusy] = useState(false);
  const [openingBrowser, setOpeningBrowser] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const articleTopRef = useRef<HTMLDivElement>(null);

  const demoSkill = useMemo(
    () =>
      (snapshot?.state.skills ?? []).find((sk) =>
        (sk.tags ?? []).includes(PRACTICE_SKILL_TAG)
      ) ?? null,
    [snapshot?.state.skills]
  );

  const chapterMap = useMemo(
    () => new Map(doc.chapters.map((c) => [c.id, c])),
    [doc.chapters]
  );

  const orderedChapters = useMemo(() => {
    const out: DocChapter[] = [];
    for (const g of doc.groups) {
      for (const cid of g.chapters) {
        const ch = chapterMap.get(cid);
        if (ch) out.push(ch);
      }
    }
    return out;
  }, [doc.groups, chapterMap]);

  const currentChapter = chapterMap.get(activeChapterId) ?? orderedChapters[0];
  const currentIndex = orderedChapters.findIndex((c) => c.id === currentChapter.id);
  const prevChapter = currentIndex > 0 ? orderedChapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < orderedChapters.length - 1
      ? orderedChapters[currentIndex + 1]
      : null;

  const q = search.trim().toLowerCase();
  const searchResults = useMemo(
    () => (q ? buildSearchResults(doc, q) : []),
    [doc, q]
  );
  const showingSearchResults = q !== '' && !searchPickedChapter;

  const scrollReaderToTop = () => {
    const mainEl = articleTopRef.current?.closest('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToChapter = (chapterId: DocChapterId, fromSearch = false) => {
    setActiveChapterId(chapterId);
    setSearchPickedChapter(fromSearch);
    window.setTimeout(scrollReaderToTop, 10);
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setSearchPickedChapter(false);
  };

  const clearSearch = () => {
    setSearch('');
    setSearchPickedChapter(false);
  };

  const navigateApp = (tab: AppNavTarget) => {
    setActiveTab(tab as NavTab);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleOpenInBrowser = async () => {
    setOpeningBrowser(true);
    const launchTab: DocTab = currentChapter.group === 'reference' ? 'features' : 'guide';
    try {
      await SkillsService.OpenDocsInBrowser(launchTab, locale, currentTheme);
      notify(t.docs.openedBrowserToast, 'success');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setOpeningBrowser(false);
    }
  };

  const handleCreateDemo = async () => {
    setSandboxBusy(true);
    try {
      const preset = PRACTICE_SKILL_PRESETS[locale];
      await SkillsService.CreateSkill(
        preset.name,
        preset.desc,
        preset.author,
        preset.version,
        [...preset.tags],
        preset.body
      );
      await refresh();
      notify(doc.sandbox.createdToast, 'success');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setSandboxBusy(false);
    }
  };

  const handleCleanupDemo = async () => {
    if (!demoSkill) return;
    setSandboxBusy(true);
    try {
      await SkillsService.DeleteSkill(demoSkill.id);
      await refresh();
      notify(doc.sandbox.cleanedToast, 'info');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setSandboxBusy(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    notify(doc.meta.copiedText, 'success');
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const renderBlock = (block: DocBlock, blockIdx: number) => {
    switch (block.kind) {
      case 'flow':
        return (
          <section key={blockIdx} className="space-y-4">
            {block.title && (
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {block.title}
              </h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3">
              {block.nodes.map((node, idx) => (
                <React.Fragment key={node.step}>
                  <div
                    className="rounded-xl px-4 py-4 flex flex-col gap-1.5 border border-[var(--card-border)]"
                    style={{ background: 'var(--card-subtle)' }}
                  >
                    <span className="text-[11.5px] font-bold tracking-wider text-[var(--accent)]">
                      {node.step}
                    </span>
                    <div className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                      {node.title}
                    </div>
                    <p className="text-[13px] leading-[1.65] text-[var(--text-secondary)]">
                      {node.desc}
                    </p>
                  </div>
                  {idx < block.nodes.length - 1 && (
                    <div className="hidden md:flex items-center justify-center text-[var(--text-muted)]">
                      <ArrowRight size={15} />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </section>
        );

      case 'concepts':
        return (
          <section key={blockIdx} className="space-y-5">
            {block.title && (
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {block.title}
              </h2>
            )}
            <div className="space-y-6">
              {block.items.map((item, idx) => (
                <div
                  key={idx}
                  className="pl-4 border-l-2 space-y-1.5"
                  style={{ borderColor: 'var(--accent-border)' }}
                >
                  <div className="text-[12px] font-medium text-[var(--accent)]">
                    {item.label} · {item.analogy}
                  </div>
                  <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.8] text-[var(--text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'goals':
        return (
          <section key={blockIdx} className="space-y-4">
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {block.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {block.items.map((goal) => (
                <button
                  key={goal.targetChapter}
                  type="button"
                  onClick={() => goToChapter(goal.targetChapter)}
                  className="fluent-card fluent-card-interactive p-4 text-left flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-1.5">
                    <div className="text-[14.5px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {goal.title}
                    </div>
                    <p className="text-[13px] leading-[1.65] text-[var(--text-secondary)]">
                      {goal.desc}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--accent)]">
                    <span>{goal.actionLabel}</span>
                    <ArrowRight size={13} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        );

      case 'sandbox':
        return (
          <section
            key={blockIdx}
            className="rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              borderColor: 'var(--accent-border)',
              background: 'var(--accent-soft)',
            }}
          >
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--accent)]">
                  <Sparkles size={13} />
                  {doc.sandbox.badge}
                </span>
              </div>
              <div className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                {doc.sandbox.title}
              </div>
              <p className="text-[13px] leading-[1.65] text-[var(--text-secondary)]">
                {demoSkill ? doc.sandbox.descExists : doc.sandbox.descReady}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {!demoSkill ? (
                <button
                  type="button"
                  disabled={sandboxBusy}
                  onClick={() => void handleCreateDemo()}
                  className="fluent-btn fluent-btn-primary"
                >
                  <Sparkles size={14} />
                  {doc.sandbox.createBtn}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openSkillDrawer(demoSkill.id)}
                    className="fluent-btn"
                  >
                    <Eye size={13} className="text-[var(--accent)]" />
                    {doc.sandbox.openDrawerBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateApp('matrix')}
                    className="fluent-btn"
                  >
                    <Grid3X3 size={13} className="text-[var(--accent)]" />
                    {doc.sandbox.goMatrixBtn}
                  </button>
                  <button
                    type="button"
                    disabled={sandboxBusy}
                    onClick={() => void handleCleanupDemo()}
                    className="fluent-btn text-[var(--danger)]"
                  >
                    <Trash2 size={13} />
                    {doc.sandbox.cleanupBtn}
                  </button>
                </>
              )}
            </div>
          </section>
        );

      case 'steps':
        return (
          <section key={blockIdx} className="space-y-6">
            {block.title && (
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {block.title}
              </h2>
            )}
            <div>
              {block.items.map((step, idx) => {
                const isLast = idx === block.items.length - 1;
                return (
                  <div key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center shrink-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[12.5px] font-bold shrink-0"
                        style={{ background: 'var(--accent)', color: 'var(--accent-fg)' }}
                      >
                        {idx + 1}
                      </span>
                      {!isLast && (
                        <div className="w-[1px] flex-1 bg-[var(--divider)] my-2" />
                      )}
                    </div>

                    <div className={`flex-1 min-w-0 ${isLast ? 'pb-1' : 'pb-8'}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-[15.5px] font-semibold text-[var(--text-primary)]">
                          {step.title}
                        </h3>
                        {step.uiPath && (
                          <span className="text-[12px] text-[var(--text-muted)]">
                            {step.uiPath}
                          </span>
                        )}
                      </div>

                      <p className="text-[14.5px] leading-[1.8] text-[var(--text-secondary)] mt-2">
                        {step.desc}
                      </p>

                      {step.targetTab && (
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => navigateApp(step.targetTab!)}
                            className="fluent-btn text-[12.5px] py-1 px-3 text-[var(--accent)]"
                          >
                            {step.targetLabel || doc.meta.openPageBtn}
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      )}

                      {step.tip && (
                        <div
                          className="mt-3.5 pl-3.5 py-1.5 border-l-2 text-[13.5px] leading-[1.7] text-[var(--text-secondary)] flex items-start gap-2"
                          style={{ borderColor: 'var(--accent)' }}
                        >
                          <Lightbulb
                            size={14}
                            className="text-[var(--accent)] shrink-0 mt-1"
                          />
                          <span>{step.tip}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'callout': {
        const toneStyles = {
          success: {
            bg: 'var(--success-soft)',
            border: 'var(--success)',
            titleColor: 'var(--success)',
          },
          info: {
            bg: 'var(--accent-soft)',
            border: 'var(--accent)',
            titleColor: 'var(--accent)',
          },
          warning: {
            bg: 'var(--warning-soft)',
            border: 'var(--warning)',
            titleColor: 'var(--warning)',
          },
        }[block.tone];

        return (
          <section
            key={blockIdx}
            className="rounded-r-lg pl-4 pr-5 py-3.5 border-l-[3px] space-y-1"
            style={{
              background: toneStyles.bg,
              borderColor: toneStyles.border,
            }}
          >
            <div
              className="text-[14px] font-semibold"
              style={{ color: toneStyles.titleColor }}
            >
              {block.title}
            </div>
            <p className="text-[14px] leading-[1.75] text-[var(--text-primary)]">
              {block.body}
            </p>
          </section>
        );
      }

      case 'scope-explorer': {
        const activeLayer =
          block.layers.find((l) => l.id === activeScope) ?? block.layers[0];
        return (
          <section key={blockIdx} className="space-y-4">
            {block.title && (
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  {block.title}
                </h2>
                {block.subtitle && (
                  <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                    {block.subtitle}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {block.layers.map((layer) => {
                const isActive = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveScope(layer.id)}
                    className="rounded-lg p-3.5 text-left border transition-colors cursor-pointer"
                    style={
                      isActive
                        ? {
                            background: 'var(--accent-soft)',
                            borderColor: 'var(--accent)',
                          }
                        : {
                            background: 'var(--card-bg)',
                            borderColor: 'var(--card-border)',
                          }
                    }
                  >
                    <div
                      className="text-[11px] font-semibold"
                      style={{
                        color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                    >
                      {layer.badge}
                    </div>
                    <div className="text-[13.5px] font-semibold text-[var(--text-primary)] mt-1">
                      {layer.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="fluent-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge tone="accent">{activeLayer.badge}</Badge>
                <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {activeLayer.title}
                </span>
                <code className="text-[12px] font-mono px-2 py-0.5 rounded bg-[var(--card-subtle)] border border-[var(--card-border)] text-[var(--text-secondary)]">
                  {activeLayer.pathHint}
                </code>
              </div>
              <p className="text-[14.5px] leading-[1.75] text-[var(--text-secondary)]">
                {activeLayer.meaning}
              </p>
              <p className="text-[14px] leading-[1.7] text-[var(--text-primary)]">
                <span className="font-semibold text-[var(--accent)]">
                  {doc.meta.scopeWhenPrefix}
                </span>
                {activeLayer.whenToUse}
              </p>
              <p className="text-[13px] leading-[1.65] text-[var(--text-muted)]">
                {activeLayer.ruleSummary}
              </p>
            </div>
          </section>
        );
      }

      case 'legend':
        return (
          <section key={blockIdx} className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {block.title}
              </h2>
              {block.subtitle && (
                <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                  {block.subtitle}
                </p>
              )}
            </div>
            <div className="divide-y divide-[var(--divider)] border-y border-[var(--divider)]">
              {block.items.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4"
                >
                  <div className="sm:w-[108px] shrink-0 pt-0.5">
                    <Badge tone={item.tone}>{item.label}</Badge>
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="text-[14px] leading-[1.7] text-[var(--text-primary)]">
                      {item.meaning}
                    </div>
                    <div className="text-[13px] leading-[1.6] text-[var(--text-muted)]">
                      {item.clickAction}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'table':
        return (
          <section key={blockIdx} className="space-y-3.5">
            {block.title && (
              <div>
                <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                  {block.title}
                </h2>
                {block.subtitle && (
                  <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                    {block.subtitle}
                  </p>
                )}
              </div>
            )}
            <div className="rounded-lg border border-[var(--card-border)] overflow-x-auto bg-[var(--card-bg)]">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr
                    className="border-b border-[var(--divider)]"
                    style={{ background: 'var(--card-subtle)' }}
                  >
                    {block.headers.map((h) => (
                      <th
                        key={h}
                        className="text-left px-4 py-3 font-semibold text-[var(--text-primary)] whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr
                      key={ri}
                      className="border-b border-[var(--divider)] last:border-b-0"
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className={`px-4 py-3 align-top leading-[1.65] ${
                            ci === 0
                              ? 'font-medium text-[var(--text-primary)] whitespace-nowrap'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case 'topics':
        return (
          <section key={blockIdx} className="divide-y divide-[var(--divider)]">
            {block.items.map((topic) => (
              <div key={topic.id} className="py-7 first:pt-0 last:pb-0 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                    {topic.title}
                  </h2>
                  {topic.targetTab && (
                    <button
                      type="button"
                      onClick={() => navigateApp(topic.targetTab!)}
                      className="fluent-btn text-[12px] py-1 px-2.5 text-[var(--accent)] shrink-0"
                    >
                      {topic.targetLabel || doc.meta.openPageBtn}
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
                <p className="text-[14.5px] leading-[1.8] text-[var(--text-secondary)]">
                  {topic.desc}
                </p>
                {topic.bullets && topic.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-[14px] leading-[1.75] text-[var(--text-secondary)]">
                    {topic.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {topic.tip && (
                  <div
                    className="pl-3.5 py-1.5 border-l-2 text-[13.5px] leading-[1.7] text-[var(--text-secondary)] flex items-start gap-2"
                    style={{ borderColor: 'var(--accent)' }}
                  >
                    <Lightbulb
                      size={14}
                      className="text-[var(--accent)] shrink-0 mt-1"
                    />
                    <span>{topic.tip}</span>
                  </div>
                )}
              </div>
            ))}
          </section>
        );

      case 'details': {
        const isOpen = q !== '' || expandedIds.has(`details-${currentChapter.id}-${blockIdx}`);
        return (
          <section
            key={blockIdx}
            className="rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggleExpand(`details-${currentChapter.id}-${blockIdx}`)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--card-subtle)] transition-colors"
            >
              <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                {block.title}
              </span>
              <ChevronDown
                size={15}
                className={`text-[var(--text-secondary)] shrink-0 transition-transform duration-150 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 py-3.5 border-t border-[var(--divider)] bg-[var(--card-subtle)]">
                <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] leading-[1.75] text-[var(--text-secondary)]">
                  {block.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        );
      }

      case 'templates': {
        const activeTpl =
          SKILL_TEMPLATES.find((tpl) => tpl.id === activeTplId) ?? SKILL_TEMPLATES[0];
        const tplDesc = locale === 'en-US' ? activeTpl.descEn : activeTpl.descZh;
        const copied = copiedId === activeTpl.id;
        return (
          <section key={blockIdx} className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
                {block.title}
              </h2>
              {block.subtitle && (
                <p className="text-[13.5px] text-[var(--text-secondary)] mt-1">
                  {block.subtitle}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {SKILL_TEMPLATES.map((tpl) => {
                  const selected = tpl.id === activeTpl.id;
                  const title = locale === 'en-US' ? tpl.titleEn : tpl.titleZh;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setActiveTplId(tpl.id)}
                      className="px-3 py-1.5 rounded-md text-[12.5px] font-medium border transition-colors cursor-pointer"
                      style={
                        selected
                          ? {
                              background: 'var(--accent-soft)',
                              color: 'var(--accent)',
                              borderColor: 'var(--accent-border)',
                            }
                          : {
                              background: 'var(--card-bg)',
                              color: 'var(--text-secondary)',
                              borderColor: 'var(--card-border)',
                            }
                      }
                    >
                      {title}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => void handleCopy(activeTpl.id, activeTpl.code)}
                className="fluent-btn fluent-btn-primary text-[12.5px] py-1.5 px-3"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? doc.meta.copiedText : doc.meta.copyBtn}
              </button>
            </div>

            <p className="text-[13.5px] text-[var(--text-secondary)]">{tplDesc}</p>

            <pre
              className="p-4 rounded-lg border border-[var(--card-border)] font-mono text-[12.5px] leading-[1.65] overflow-x-auto select-text text-[var(--text-primary)]"
              style={{ background: 'var(--card-subtle)', userSelect: 'text' }}
            >
              {activeTpl.code}
            </pre>
          </section>
        );
      }

      case 'modules':
        return (
          <section
            key={blockIdx}
            className="divide-y divide-[var(--divider)] border-y border-[var(--divider)]"
          >
            {block.items.map((m) => {
              const matchedBySearch = q !== '' && matchesQuery(getModuleSearchText(m), q);
              const isOpen = expandedIds.has(m.id) || matchedBySearch;
              return (
                <div key={m.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExpand(m.id)}
                      className="flex-1 min-w-[220px] text-left cursor-pointer group space-y-1"
                    >
                      <div className="text-[15.5px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {m.title}
                      </div>
                      <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
                        {m.summary}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigateApp(m.navTab)}
                        className="fluent-btn text-[12px] py-1 px-2.5"
                      >
                        {doc.meta.openPageBtn}
                        <ArrowRight size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleExpand(m.id)}
                        className="fluent-btn text-[12px] py-1 px-2.5 text-[var(--text-secondary)]"
                      >
                        <span>
                          {isOpen ? doc.meta.collapseDetails : doc.meta.expandDetails}
                        </span>
                        <ChevronDown
                          size={13}
                          className={`transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-3.5 border-t border-[var(--divider)] space-y-3">
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                        {m.controls.map((ctrl, idx) => (
                          <div key={idx} className="space-y-0.5">
                            <dt className="text-[13px] font-semibold text-[var(--text-primary)]">
                              {ctrl.name}
                            </dt>
                            <dd className="text-[13px] leading-[1.65] text-[var(--text-secondary)]">
                              {ctrl.desc}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {m.tip && (
                        <div
                          className="pl-3.5 py-1 border-l-2 text-[13px] leading-[1.65] text-[var(--text-secondary)]"
                          style={{ borderColor: 'var(--accent)' }}
                        >
                          <strong className="text-[var(--text-primary)]">
                            {doc.meta.tipPrefix}
                          </strong>
                          {m.tip}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        );

      case 'agents-table':
        return (
          <section key={blockIdx}>
            <div className="rounded-lg border border-[var(--card-border)] overflow-x-auto bg-[var(--card-bg)]">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr
                    className="border-b border-[var(--divider)]"
                    style={{ background: 'var(--card-subtle)' }}
                  >
                    {block.headers.map((h) => (
                      <th
                        key={h}
                        className="text-left px-3.5 py-3 font-semibold text-[var(--text-primary)] whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {BUILTIN_AGENTS_DOC.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-[var(--divider)] last:border-b-0"
                    >
                      <td className="px-3.5 py-3 font-semibold whitespace-nowrap text-[var(--text-primary)]">
                        {a.name}
                      </td>
                      <td className="px-3.5 py-3">
                        <code className="font-mono text-[12px] px-1.5 py-0.5 rounded bg-[var(--card-subtle)] border border-[var(--card-border)]">
                          {a.userSkillsDir}
                        </code>
                      </td>
                      <td className="px-3.5 py-3">
                        <code className="font-mono text-[12px] px-1.5 py-0.5 rounded bg-[var(--card-subtle)] border border-[var(--card-border)]">
                          {a.projectSkillsRelDir}
                        </code>
                      </td>
                      <td className="px-3.5 py-3">
                        <Badge tone="neutral">{formatDeployMode(a.defaultMode, t)}</Badge>
                      </td>
                      <td className="px-3.5 py-3 text-[var(--text-secondary)] leading-[1.6]">
                        {locale === 'en-US' ? a.detectNotesEn : a.detectNotesZh}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );

      case 'mechanisms':
        return (
          <section
            key={blockIdx}
            className="divide-y divide-[var(--divider)] border-y border-[var(--divider)]"
          >
            {block.items.map((mech) => {
              const matchedBySearch = q !== '' && matchesQuery(getMechanismSearchText(mech), q);
              const isOpen = expandedIds.has(mech.id) || matchedBySearch;
              const copied = copiedId === mech.id;
              return (
                <div key={mech.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => toggleExpand(mech.id)}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer group"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11.5px] font-semibold text-[var(--accent)]">
                          {mech.badge}
                        </span>
                        <span className="text-[15.5px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                          {mech.title}
                        </span>
                      </div>
                      <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
                        {mech.summary}
                      </p>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-[var(--text-secondary)] shrink-0 mt-1 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-4 pt-3.5 border-t border-[var(--divider)] space-y-3.5">
                      {mech.paragraphs.map((p, idx) => (
                        <p
                          key={idx}
                          className="text-[14px] leading-[1.75] text-[var(--text-secondary)]"
                        >
                          {p}
                        </p>
                      ))}

                      {mech.bullets && mech.bullets.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] leading-[1.75] text-[var(--text-secondary)]">
                          {mech.bullets.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      )}

                      {mech.table && (
                        <div className="rounded-lg border border-[var(--card-border)] overflow-x-auto bg-[var(--card-bg)]">
                          <table className="w-full border-collapse text-[13px]">
                            <thead>
                              <tr
                                className="border-b border-[var(--divider)]"
                                style={{ background: 'var(--card-subtle)' }}
                              >
                                {mech.table.headers.map((h) => (
                                  <th
                                    key={h}
                                    className="text-left px-3.5 py-2.5 font-semibold text-[var(--text-primary)]"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {mech.table.rows.map((r, ri) => (
                                <tr
                                  key={ri}
                                  className="border-b border-[var(--divider)] last:border-b-0"
                                >
                                  {r.map((col, ci) => (
                                    <td
                                      key={ci}
                                      className="px-3.5 py-2.5 align-top leading-[1.65] text-[var(--text-secondary)]"
                                    >
                                      {col}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {mech.codeBlock && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] font-medium text-[var(--text-muted)]">
                              {mech.codeBlock.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy(mech.id, mech.codeBlock!.code)}
                              className="fluent-btn text-[12px] py-1 px-2.5"
                            >
                              {copied ? <Check size={12} /> : <Copy size={12} />}
                              {copied ? doc.meta.copiedText : doc.meta.copyBtn}
                            </button>
                          </div>
                          <pre
                            className="p-3.5 rounded-lg border border-[var(--card-border)] font-mono text-[12.5px] leading-[1.6] overflow-x-auto select-text text-[var(--text-primary)]"
                            style={{ background: 'var(--card-subtle)', userSelect: 'text' }}
                          >
                            {mech.codeBlock.code}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        );
    }
  };

  return (
    <div ref={articleTopRef} className="max-w-6xl">
      <PageHeader
        title={doc.meta.pageTitle}
        subtitle={doc.meta.pageSubtitle}
        actions={
          <button
            type="button"
            disabled={openingBrowser}
            onClick={() => void handleOpenInBrowser()}
            className="fluent-btn"
          >
            <ExternalLink size={14} />
            {doc.meta.openBrowserBtn}
          </button>
        }
      />

      {/* Narrow Screen Compact Search & Chapter Selector */}
      <div className="lg:hidden mb-6 space-y-2.5">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
          />
          <input
            type="text"
            className="fluent-input w-full pl-8 pr-8"
            placeholder={doc.meta.searchPlaceholder}
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              title={doc.meta.clearSearch}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)]">
          <span className="shrink-0">{doc.meta.tocSelectLabel}:</span>
          <select
            className="fluent-input flex-1"
            value={currentChapter.id}
            onChange={(e) => goToChapter(e.target.value as DocChapterId)}
          >
            {doc.groups.map((g) => (
              <optgroup key={g.id} label={g.label}>
                {g.chapters.map((cid) => {
                  const ch = chapterMap.get(cid);
                  if (!ch) return null;
                  return (
                    <option key={cid} value={cid}>
                      {ch.navTitle}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      {/* Main Two-Column Reading Shell */}
      <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12">
        {/* Lightweight Desktop TOC Sidebar */}
        <aside className="hidden lg:block w-[232px] shrink-0 sticky top-0 max-h-[calc(100vh-140px)] overflow-y-auto fluent-scroll pr-5 border-r border-[var(--divider)]">
          <div className="relative mb-6">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            />
            <input
              type="text"
              className="fluent-input w-full pl-7 pr-7 py-1.5 text-[12.5px]"
              placeholder={doc.meta.searchPlaceholder}
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                title={doc.meta.clearSearch}
              >
                <X size={12} />
              </button>
            )}
          </div>

          <nav className="space-y-6 pb-4">
            {doc.groups.map((group) => (
              <div key={group.id} className="space-y-1">
                <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-[var(--text-muted)]">
                  {group.label}
                </div>
                {group.chapters.map((cid) => {
                  const ch = chapterMap.get(cid);
                  if (!ch) return null;
                  const active = !showingSearchResults && ch.id === currentChapter.id;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => goToChapter(ch.id, q !== '')}
                      className={`relative w-full text-left px-2.5 py-1.5 rounded-md text-[13px] leading-snug transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--accent)] font-semibold bg-[var(--accent-soft)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                      }`}
                    >
                      {active && (
                        <span
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
                          style={{ background: 'var(--accent)' }}
                        />
                      )}
                      <span className="block truncate">{ch.navTitle}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Centered Spacious Reading Canvas */}
        <div className="flex-1 min-w-0 w-full">
          <article className="max-w-[740px] mx-auto pb-16 select-text">
            {showingSearchResults ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--divider)]">
                  <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
                    {doc.meta.searchResultsTitle} ({searchResults.length})
                  </h2>
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="fluent-btn text-[12px] py-1 px-2.5"
                  >
                    {doc.meta.clearSearch}
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-[14px] text-[var(--text-secondary)]">
                      {doc.meta.noSearchMatches}
                    </p>
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="fluent-btn fluent-btn-primary"
                    >
                      {doc.meta.clearSearch}
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--divider)]">
                    {searchResults.map(({ chapter, groupLabel }) => (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => goToChapter(chapter.id, true)}
                        className="w-full py-4 text-left flex items-start justify-between gap-4 cursor-pointer group hover:bg-[var(--card-subtle)] px-3 -mx-3 rounded-lg transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="text-[11.5px] font-medium text-[var(--accent)]">
                            {groupLabel}
                          </div>
                          <div className="text-[15.5px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                            {chapter.title}
                          </div>
                          <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)] line-clamp-2">
                            {chapter.lead}
                          </p>
                        </div>
                        <ArrowRight
                          size={15}
                          className="text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0 mt-2"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {q !== '' && searchPickedChapter && (
                  <div
                    className="mb-6 px-3.5 py-2 rounded-lg border border-[var(--card-border)] flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
                    style={{ background: 'var(--card-subtle)' }}
                  >
                    <span className="text-[var(--text-secondary)]">
                      {doc.meta.searchActiveBanner}:{' '}
                      <strong className="text-[var(--text-primary)]">{search}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSearchPickedChapter(false)}
                        className="text-[var(--accent)] hover:underline cursor-pointer font-medium"
                      >
                        {doc.meta.searchBackBtn}
                      </button>
                      <span className="text-[var(--divider)]">|</span>
                      <button
                        type="button"
                        onClick={clearSearch}
                        className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {doc.meta.clearSearch}
                      </button>
                    </div>
                  </div>
                )}

                {/* Chapter Header */}
                <header className="pb-8 border-b border-[var(--divider)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-[12px] font-medium text-[var(--accent)]">
                        {currentChapter.eyebrow}
                        {currentChapter.readTime ? ` · ${currentChapter.readTime}` : ''}
                      </div>
                      <h1 className="text-[26px] font-semibold tracking-tight leading-[1.3] text-[var(--text-primary)]">
                        {currentChapter.title}
                      </h1>
                    </div>
                    {currentChapter.headerAction && (
                      <button
                        type="button"
                        onClick={() => navigateApp(currentChapter.headerAction!.targetTab)}
                        className="fluent-btn shrink-0 mt-1"
                      >
                        {currentChapter.headerAction.label}
                        <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                  <p className="text-[15px] leading-[1.8] text-[var(--text-secondary)] mt-3.5">
                    {currentChapter.lead}
                  </p>
                </header>

                {/* Chapter Content Blocks */}
                <div className="mt-9 space-y-11">
                  {currentChapter.blocks.map((block, idx) => renderBlock(block, idx))}
                </div>

                {/* Prev / Next Chapter Footer Navigation */}
                <footer className="mt-14 pt-8 border-t border-[var(--divider)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => goToChapter(prevChapter.id)}
                      className="fluent-card fluent-card-interactive px-4 py-3.5 text-left cursor-pointer space-y-1 group"
                    >
                      <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--text-muted)]">
                        <ArrowLeft size={12} />
                        {doc.meta.prevChapterLabel}
                      </div>
                      <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {prevChapter.navTitle}
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextChapter && (
                    <button
                      type="button"
                      onClick={() => goToChapter(nextChapter.id)}
                      className="fluent-card fluent-card-interactive px-4 py-3.5 text-right cursor-pointer space-y-1 group sm:col-start-2"
                    >
                      <div className="inline-flex items-center justify-end gap-1.5 w-full text-[11.5px] font-medium text-[var(--text-muted)]">
                        {doc.meta.nextChapterLabel}
                        <ArrowRight size={12} />
                      </div>
                      <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {nextChapter.navTitle}
                      </div>
                    </button>
                  )}
                </footer>
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
};
