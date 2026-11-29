import React, { useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import {
  X,
  FolderOpen,
  ExternalLink,
  Save,
  Trash2,
  Eye,
  Edit3,
  Network,
  ArrowUpCircle,
} from 'lucide-react';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import type { SkillContent, SkillTraceItem } from '../../bindings/skillsman/internal/model/models';
import { useApp } from '../context/AppContext';
import {
  formatDeployMode,
  formatScope,
  formatSkillSource,
  formatStatus,
  formatTraceSource,
} from '../i18n/translations';
import { Badge } from './FluentUI';

function isSafeHttpUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  const normalized = val.replace(/[\u0000-\u0020]+/g, '');
  const lower = normalized.toLowerCase();
  return lower.startsWith('http://') || lower.startsWith('https://');
}

function classifyHref(raw: string): 'http' | 'mailto' | 'hash' | 'blocked' {
  const val = raw.trim();
  if (!val) return 'blocked';
  const normalized = val.replace(/[\u0000-\u0020]+/g, '');
  const lower = normalized.toLowerCase();
  if (lower.startsWith('http://') || lower.startsWith('https://')) return 'http';
  if (lower.startsWith('mailto:')) return 'mailto';
  if (lower.startsWith('#')) return 'hash';
  return 'blocked';
}

const BLOCKED_TAGS =
  'script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select, svg, math, noscript, template, noembed, noframes, xmp, plaintext, listing, video, audio, source, track, picture, portal, slot';

const STRIPPED_ATTRS = new Set([
  'style',
  'srcdoc',
  'formaction',
  'action',
  'poster',
  'srcset',
  'ping',
  'xlink:href',
  'background',
  'dynsrc',
  'lowsrc',
  'datasrc',
  'datafld',
  'dataformatas',
]);

function sanitizeRenderedHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  doc.body.querySelectorAll(BLOCKED_TAGS).forEach((node) => node.remove());

  const all = Array.from(doc.body.querySelectorAll('*'));
  for (const el of all) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || STRIPPED_ATTRS.has(name)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === 'href') {
        const kind = classifyHref(attr.value);
        if (kind === 'blocked') {
          el.removeAttribute('href');
          el.setAttribute('data-blocked-link', 'true');
        } else if (kind === 'http') {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      } else if (name === 'src') {
        if (!isSafeHttpUrl(attr.value)) {
          if (el.tagName === 'IMG') {
            el.remove();
            break;
          }
          el.removeAttribute('src');
        }
      }
    }
  }
  return doc.body.innerHTML;
}

export const SkillDrawer: React.FC = () => {
  const { drawerSkillId, closeSkillDrawer, commandOpen, snapshot, refresh, notify, t } = useApp();
  const [tab, setTab] = useState<'preview' | 'edit' | 'trace'>('preview');
  const [content, setContent] = useState<SkillContent | null>(null);
  const [trace, setTrace] = useState<SkillTraceItem[]>([]);
  const [loadingContent, setLoadingContent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [author, setAuthor] = useState('');
  const [version, setVersion] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [body, setBody] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const skill = useMemo(
    () => (snapshot?.state.skills ?? []).find((s) => s.id === drawerSkillId) ?? null,
    [snapshot?.state.skills, drawerSkillId]
  );

  const applyContentFields = (c: SkillContent) => {
    setContent(c);
    setName(c.name || '');
    setDesc(c.description || '');
    setAuthor(c.author || '');
    setVersion(c.version || '');
    setTagsStr((c.tags ?? []).join(', '));
    setBody(c.body || '');
  };

  useEffect(() => {
    if (!drawerSkillId) {
      setContent(null);
      setTrace([]);
      setName('');
      setDesc('');
      setAuthor('');
      setVersion('');
      setTagsStr('');
      setBody('');
      setLoadingContent(false);
      setConfirmDelete(false);
      setDeleting(false);
      return;
    }

    let cancelled = false;
    setTab('preview');
    setConfirmDelete(false);
    setDeleting(false);
    setContent(null);
    setTrace([]);
    setName('');
    setDesc('');
    setAuthor('');
    setVersion('');
    setTagsStr('');
    setBody('');
    setLoadingContent(true);

    void (async () => {
      try {
        const [c, tr] = await Promise.all([
          SkillsService.ReadSkillContent(drawerSkillId),
          SkillsService.TraceSkill(drawerSkillId),
        ]);
        if (cancelled) return;
        applyContentFields(c);
        setTrace(tr ?? []);
      } catch (err: any) {
        if (!cancelled) {
          notify(err?.message || String(err), 'error');
        }
      } finally {
        if (!cancelled) {
          setLoadingContent(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [drawerSkillId, notify]);

  useEffect(() => {
    if (!drawerSkillId || commandOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSkillDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerSkillId, commandOpen, closeSkillDrawer]);

  const renderedHtml = useMemo(() => {
    if (!body) return '';
    const raw = marked.parse(body, { async: false }) as string;
    return sanitizeRenderedHtml(raw);
  }, [body]);

  if (!drawerSkillId || !skill) return null;

  const handleMarkdownClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement | null)?.closest('a');
    if (!anchor) return;
    if (anchor.getAttribute('data-blocked-link') === 'true') {
      e.preventDefault();
      return;
    }
    const href = anchor.getAttribute('href') || '';
    const kind = classifyHref(href);
    if (kind === 'blocked') {
      e.preventDefault();
    } else if (kind === 'hash') {
      e.preventDefault();
      const targetId = href.slice(1);
      if (targetId) {
        const targetEl = e.currentTarget.querySelector(`[id="${CSS.escape(targetId)}"]`);
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const tags = tagsStr
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
      await SkillsService.SaveSkillContent(skill.id, name, desc, author, version, tags, body);
      await refresh();
      const updatedContent = await SkillsService.ReadSkillContent(skill.id);
      applyContentFields(updatedContent);
      notify(t.settings.savedToast, 'success');
      setTab('preview');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateRemote = async () => {
    setSaving(true);
    try {
      await SkillsService.UpdateInstalledSkill(skill.id);
      await refresh();
      const c = await SkillsService.ReadSkillContent(skill.id);
      applyContentFields(c);
      notify(t.drawer.updatedToast, 'success');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const deletedName = skill.name;
      await SkillsService.DeleteSkill(skill.id);
      closeSkillDrawer();
      await refresh();
      notify(`${t.drawer.deletedToast} ${deletedName}`, 'info');
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      style={{ background: 'rgba(0, 0, 0, 0.28)' }}
      onClick={closeSkillDrawer}
    >
      <div
        className="w-full max-w-[600px] h-full flex flex-col border-l border-[var(--card-border)] shadow-2xl"
        style={{ background: 'var(--drawer-bg)', backdropFilter: 'blur(20px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--divider)] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[17px] font-semibold text-[var(--text-primary)] truncate">
                {skill.name}
              </h2>
              <Badge tone="neutral">{skill.slug}</Badge>
              <Badge tone="accent">{formatSkillSource(skill.sourceType, t)}</Badge>
              {skill.hasUpdate && <Badge tone="warning">{t.library.updateAvailable}</Badge>}
            </div>
            {skill.description && (
              <p className="text-[12.5px] text-[var(--text-secondary)] mt-1 line-clamp-2">
                {skill.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeSkillDrawer}
            aria-label={t.window.close}
            className="p-1.5 rounded-md hover:bg-[var(--card-subtle)] text-[var(--text-secondary)] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Action & Tab Strip */}
        <div className="px-5 py-2.5 border-b border-[var(--divider)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {[
              { id: 'preview' as const, label: t.drawer.preview, icon: <Eye size={13} /> },
              { id: 'edit' as const, label: t.drawer.edit, icon: <Edit3 size={13} /> },
              { id: 'trace' as const, label: `${t.drawer.trace} (${trace.length})`, icon: <Network size={13} /> },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--card-subtle)]'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {skill.hasUpdate && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleUpdateRemote()}
                className="fluent-btn fluent-btn-primary text-[12px] py-1 px-2.5"
              >
                <ArrowUpCircle size={13} />
                {t.library.updateNow}
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                void SkillsService.OpenSkillFolder(skill.id).catch((err: any) =>
                  notify(err?.message || String(err), 'error')
                )
              }
              className="fluent-btn text-[12px] py-1 px-2.5"
              title={t.drawer.openFolder}
              aria-label={t.drawer.openFolder}
            >
              <FolderOpen size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                void SkillsService.OpenSkillEditor(skill.id).catch((err: any) =>
                  notify(err?.message || String(err), 'error')
                )
              }
              className="fluent-btn text-[12px] py-1 px-2.5"
              title={t.drawer.openExternal}
              aria-label={t.drawer.openExternal}
            >
              <ExternalLink size={13} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto fluent-scroll p-5">
          {loadingContent ? (
            <div className="fluent-card p-6 text-center text-[13px] text-[var(--text-secondary)]">
              {t.drawer.loading}
            </div>
          ) : tab === 'preview' && (
            <div className="space-y-4">
              {(skill.tags ?? []).length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(skill.tags ?? []).map((tag) => (
                    <Badge key={tag} tone="neutral">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div
                className="md-body fluent-card p-4"
                onClick={handleMarkdownClick}
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />

              {content && (content.files ?? []).length > 0 && (
                <div className="fluent-card p-3.5">
                  <div className="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">
                    {t.common.filesLabel} ({content.files?.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(content.files ?? []).map((f) => (
                      <code
                        key={f}
                        className="text-[11.5px] px-2 py-0.5 rounded bg-[var(--card-subtle)] border border-[var(--card-border)]"
                      >
                        {f}
                      </code>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!loadingContent && tab === 'edit' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                    {t.drawer.name}
                  </label>
                  <input
                    className="fluent-input w-full"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                    {t.drawer.tags}
                  </label>
                  <input
                    className="fluent-input w-full"
                    value={tagsStr}
                    onChange={(e) => setTagsStr(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                    {t.drawer.author}
                  </label>
                  <input
                    className="fluent-input w-full"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                    {t.drawer.version}
                  </label>
                  <input
                    className="fluent-input w-full"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                  {t.drawer.description}
                </label>
                <input
                  className="fluent-input w-full"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[12px] text-[var(--text-secondary)] block mb-1">
                  {t.drawer.markdownBody}
                </label>
                <textarea
                  rows={14}
                  className="fluent-input w-full font-mono text-[12.5px]"
                  style={{ userSelect: 'text' }}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>
            </div>
          )}

          {!loadingContent && tab === 'trace' && (
            <div className="space-y-2.5">
              {trace.length === 0 ? (
                <div className="fluent-card p-6 text-center text-[13px] text-[var(--text-secondary)]">
                  {t.drawer.noTrace}
                </div>
              ) : (
                trace.map((item, idx) => (
                  <div key={idx} className="fluent-card p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone={item.scope === 'project' ? 'accent' : 'neutral'}>
                          {formatScope(item.scope, t)}
                        </Badge>
                        <span className="font-medium text-[13px]">{item.agentName}</span>
                        {item.projectName && (
                          <span className="text-[12px] text-[var(--text-secondary)]">
                            / {item.projectName}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge tone="neutral">{formatDeployMode(item.deployMode, t)}</Badge>
                        {item.muted ? (
                          <Badge tone="warning">{t.matrix.muted}</Badge>
                        ) : item.status === 'conflict' ? (
                          <Badge tone="danger">{formatStatus(item.status, t)}</Badge>
                        ) : item.active ? (
                          <Badge tone="success">{formatStatus(item.status, t)}</Badge>
                        ) : (
                          <Badge tone="neutral">{formatStatus(item.status, t)}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-[11.5px] text-[var(--text-muted)] font-mono truncate">
                      {item.targetPath}
                    </div>
                    {(item.sources ?? []).length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        {(item.sources ?? []).map((s) => (
                          <Badge key={s} tone="neutral">
                            {formatTraceSource(s, t)}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[var(--divider)] flex items-center justify-between gap-2">
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                disabled={deleting || saving}
                onClick={() => setConfirmDelete(true)}
                className="fluent-btn text-[12.5px] text-[var(--danger)]"
              >
                <Trash2 size={13} />
                {t.drawer.delete}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11.5px] text-[var(--danger)]">{t.drawer.deleteConfirm}</span>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="fluent-btn text-[12px]"
                  style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}
                >
                  {t.drawer.delete}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="fluent-btn text-[12px]"
                >
                  {t.common.cancel}
                </button>
              </div>
            )}
          </div>

          {!loadingContent && tab === 'edit' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="fluent-btn fluent-btn-primary"
            >
              <Save size={14} />
              {t.drawer.save}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
