import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EyeOff, Globe, Check, AlertTriangle, Plus, SearchX } from 'lucide-react';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import type { MatrixCell, MatrixRow, MatrixSnapshot, SyncSummary } from '../../bindings/skillsman/internal/model/models';
import { useApp } from '../context/AppContext';
import { formatDeployMode, formatMsg, formatTraceSource } from '../i18n/translations';
import { Badge, EmptyState, PageHeader, SegmentedControl } from '../components/FluentUI';

export const MatrixPage: React.FC = () => {
  const { snapshot, openSkillDrawer, refresh, notify, setActiveTab, t } = useApp();
  const [scope, setScope] = useState<'global' | 'user' | 'project'>('global');
  const [projectId, setProjectId] = useState<string>('');
  const [kindFilter, setKindFilter] = useState<'all' | 'skill' | 'workflow'>('all');
  const [search, setSearch] = useState('');
  const [matrix, setMatrix] = useState<MatrixSnapshot | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const matrixSeqRef = useRef(0);

  const projects = snapshot?.state.projects ?? [];
  const selectedProjObj = useMemo(
    () => projects.find((p) => p.id === projectId) ?? projects[0],
    [projects, projectId]
  );

  useEffect(() => {
    if (projects.length === 0) {
      if (projectId) setProjectId('');
      return;
    }
    if (!projectId || !projects.some((p) => p.id === projectId)) {
      setProjectId(projects[0].id);
    }
  }, [projects, projectId]);

  const loadMatrix = useCallback(async () => {
    const seq = ++matrixSeqRef.current;
    try {
      const m = await SkillsService.GetMatrix(scope, selectedProjObj?.id ?? '');
      if (seq !== matrixSeqRef.current) return;
      setMatrix(m);
    } catch (err: any) {
      if (seq === matrixSeqRef.current) {
        notify(err?.message || String(err), 'error');
      }
    }
  }, [scope, selectedProjObj?.id, notify]);

  useEffect(() => {
    void loadMatrix();
  }, [loadMatrix, snapshot]);

  const allRows = matrix?.rows ?? [];
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((r) => {
      if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q);
    });
  }, [allRows, kindFilter, search]);

  const reportSyncSummary = (res: SyncSummary | undefined) => {
    if (res?.errors && res.errors.length > 0) {
      notify(
        formatMsg(t.common.syncPartialErrorsToast, {
          count: res.errors.length,
          first: res.errors[0],
        }),
        'error'
      );
    }
  };

  const handleGlobalRowToggle = async (row: MatrixRow) => {
    const key = `row-global-${row.kind}-${row.id}`;
    if (pendingKey) return;
    setPendingKey(key);
    try {
      const res =
        row.kind === 'workflow'
          ? await SkillsService.ToggleGlobalWorkflow(row.id, !row.globalBound)
          : await SkillsService.ToggleGlobalSkill(row.id, !row.globalBound);
      reportSyncSummary(res);
      await refresh();
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setPendingKey(null);
    }
  };

  const handleProjectWideToggle = async (row: MatrixRow) => {
    if (!selectedProjObj || pendingKey) return;
    const key = `row-proj-${row.kind}-${row.id}`;
    setPendingKey(key);
    try {
      const bound =
        row.kind === 'workflow'
          ? (selectedProjObj.workflowIds ?? []).includes(row.id)
          : (selectedProjObj.directSkillIds ?? []).includes(row.id);
      const res =
        row.kind === 'workflow'
          ? await SkillsService.ToggleProjectWorkflow(selectedProjObj.id, '', row.id, !bound)
          : await SkillsService.ToggleProjectSkill(selectedProjObj.id, '', row.id, !bound);
      reportSyncSummary(res);
      await refresh();
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setPendingKey(null);
    }
  };

  const handleCellClick = async (row: MatrixRow, cell: MatrixCell) => {
    const key = `cell-${row.kind}-${row.id}-${cell.agentId}`;
    if (pendingKey) return;
    setPendingKey(key);
    const sources = cell.sources ?? [];
    try {
      let res: SyncSummary | undefined;
      if (scope === 'global' || scope === 'user') {
        if (row.kind === 'workflow') {
          if (cell.muted) {
            res = await SkillsService.ToggleAgentGlobalWorkflowMute(cell.agentId, row.id, false);
          } else if (scope === 'user' && cell.direct) {
            res = await SkillsService.ToggleAgentUserWorkflow(cell.agentId, row.id, false);
          } else if (cell.inherited || row.globalBound) {
            res = await SkillsService.ToggleAgentGlobalWorkflowMute(cell.agentId, row.id, true);
          } else {
            res = await SkillsService.ToggleAgentUserWorkflow(cell.agentId, row.id, !cell.direct);
          }
        } else {
          const hasGlobalSource =
            row.globalBound ||
            sources.includes('global') ||
            sources.some((s) => s.startsWith('workflow:'));
          const hasUserWorkflowSource = sources.some((s) => s.startsWith('user-workflow:'));

          if (cell.muted) {
            res = await SkillsService.ToggleAgentGlobalMute(cell.agentId, row.id, false);
          } else if (scope === 'user' && cell.direct) {
            res = await SkillsService.ToggleAgentUserSkill(cell.agentId, row.id, false);
          } else if (scope === 'global' && hasGlobalSource) {
            res = await SkillsService.ToggleAgentGlobalMute(cell.agentId, row.id, true);
          } else if (scope === 'user' && hasGlobalSource && !cell.direct) {
            res = await SkillsService.ToggleAgentGlobalMute(cell.agentId, row.id, true);
          } else if (hasUserWorkflowSource && !cell.direct) {
            notify(t.matrix.userWorkflowHint, 'info');
            return;
          } else {
            res = await SkillsService.ToggleAgentUserSkill(cell.agentId, row.id, !cell.direct);
          }
        }
      } else if (scope === 'project' && selectedProjObj) {
        if (row.kind === 'workflow') {
          if (cell.muted) {
            res = await SkillsService.ToggleProjectWorkflowMute(selectedProjObj.id, cell.agentId, row.id, false);
          } else if (cell.direct) {
            res = await SkillsService.ToggleProjectWorkflow(selectedProjObj.id, cell.agentId, row.id, false);
          } else if (cell.inherited) {
            res = await SkillsService.ToggleProjectWorkflowMute(selectedProjObj.id, cell.agentId, row.id, true);
          } else {
            res = await SkillsService.ToggleProjectWorkflow(selectedProjObj.id, cell.agentId, row.id, true);
          }
        } else {
          const ov = selectedProjObj.agentOverrides?.[cell.agentId];
          const ovMutedSkill = (ov?.mutedSkillIds ?? []).includes(row.id);
          const hasProjectBaseSource =
            sources.includes('project-direct') || sources.some((s) => s.startsWith('workflow:'));
          const hasAgentWorkflowSource = sources.some((s) => s.startsWith('agent-workflow:'));

          if (cell.muted) {
            if (ovMutedSkill) {
              res = await SkillsService.ToggleProjectSkillMute(selectedProjObj.id, cell.agentId, row.id, false);
            } else {
              // Handles both project excludedSkillIds and agent mutedWorkflowIds overrides
              res = await SkillsService.ToggleProjectSkill(selectedProjObj.id, cell.agentId, row.id, true);
            }
          } else if (cell.direct) {
            res = await SkillsService.ToggleProjectSkill(selectedProjObj.id, cell.agentId, row.id, false);
          } else if (hasProjectBaseSource) {
            res = await SkillsService.ToggleProjectSkillMute(selectedProjObj.id, cell.agentId, row.id, true);
          } else if (hasAgentWorkflowSource) {
            notify(t.matrix.agentWorkflowHint, 'info');
            return;
          } else {
            res = await SkillsService.ToggleProjectSkill(selectedProjObj.id, cell.agentId, row.id, true);
          }
        }
      }
      reportSyncSummary(res);
      await refresh();
    } catch (err: any) {
      notify(err?.message || String(err), 'error');
    } finally {
      setPendingKey(null);
    }
  };

  const agents = matrix?.agents ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        title={t.matrix.title}
        subtitle={t.matrix.subtitle}
        actions={
          <SegmentedControl
            value={scope}
            onChange={(v) => setScope(v as 'global' | 'user' | 'project')}
            options={[
              { value: 'global', label: t.matrix.scopeGlobal },
              { value: 'user', label: t.matrix.scopeUser },
              { value: 'project', label: t.matrix.scopeProject },
            ]}
          />
        }
      />

      {/* Filter & Project Bar */}
      <div className="fluent-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <SegmentedControl
            value={kindFilter}
            onChange={(v) => setKindFilter(v as 'all' | 'skill' | 'workflow')}
            options={[
              { value: 'all', label: t.matrix.filterAll },
              { value: 'skill', label: t.matrix.filterSkills },
              { value: 'workflow', label: t.matrix.filterWorkflows },
            ]}
          />

          {scope === 'project' && (
            <select
              className="fluent-input text-[12.5px] min-w-[200px]"
              value={selectedProjObj?.id ?? ''}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <input
          className="fluent-input w-full sm:w-[240px]"
          placeholder={t.matrix.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {scope === 'project' && projects.length === 0 ? (
        <EmptyState
          icon={<Plus size={22} />}
          title={t.projects.title}
          description={t.matrix.noProjectTip}
          action={
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className="fluent-btn fluent-btn-primary"
            >
              {t.nav.projects}
            </button>
          }
        />
      ) : allRows.length === 0 ? (
        <EmptyState
          icon={<Globe size={22} />}
          title={t.matrix.title}
          description={t.matrix.noItems}
        />
      ) : filteredRows.length === 0 ? (
        <EmptyState
          icon={<SearchX size={22} />}
          title={t.common.noMatchingItems}
          description={t.matrix.searchPlaceholder}
          action={
            <button
              type="button"
              onClick={() => {
                setKindFilter('all');
                setSearch('');
              }}
              className="fluent-btn"
            >
              {t.common.clearFilters}
            </button>
          }
        />
      ) : (
        <div className="fluent-card overflow-hidden">
          <div className="overflow-x-auto fluent-scroll">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--divider)]" style={{ background: 'var(--card-subtle)' }}>
                  <th
                    className="sticky left-0 z-10 py-2.5 px-4 text-[12px] font-semibold text-[var(--text-secondary)] min-w-[230px] max-w-[280px] border-r border-[var(--divider)]"
                    style={{ background: 'var(--drawer-bg)' }}
                  >
                    {t.matrix.colItem}
                  </th>
                  {(scope === 'global' || scope === 'project') && (
                    <th className="py-2.5 px-3 text-[12px] font-semibold text-[var(--text-secondary)] text-center w-[96px]">
                      {scope === 'global' ? t.matrix.globalBound : t.matrix.projectCol}
                    </th>
                  )}
                  {agents.map((a) => (
                    <th
                      key={a.id}
                      className="py-2.5 px-3 text-[12px] font-semibold text-[var(--text-primary)] text-center min-w-[115px]"
                    >
                      <div className="truncate">{a.name}</div>
                      <div className="text-[10.5px] font-normal text-[var(--text-muted)]">
                        {formatDeployMode(a.defaultDeployMode, t)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const projectWideBound =
                    selectedProjObj &&
                    (row.kind === 'workflow'
                      ? (selectedProjObj.workflowIds ?? []).includes(row.id)
                      : (selectedProjObj.directSkillIds ?? []).includes(row.id));

                  return (
                    <tr
                      key={row.kind + '-' + row.id}
                      className="border-b border-[var(--divider)] last:border-b-0 hover:bg-[var(--card-subtle)] transition-colors"
                    >
                      <td
                        className="sticky left-0 z-10 py-2.5 px-4 max-w-[280px] border-r border-[var(--divider)]"
                        style={{ background: 'var(--drawer-bg)' }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {row.kind === 'workflow' ? (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ background: row.color || 'var(--accent)' }}
                            />
                          ) : null}
                          <button
                            type="button"
                            onClick={() => row.kind === 'skill' && openSkillDrawer(row.id)}
                            title={row.name}
                            className={`text-[13px] font-medium min-w-0 truncate text-left ${
                              row.kind === 'skill'
                                ? 'hover:text-[var(--accent)] cursor-pointer'
                                : 'cursor-default'
                            }`}
                          >
                            {row.name}
                          </button>
                          <Badge tone={row.kind === 'workflow' ? 'accent' : 'neutral'} className="shrink-0">
                            {row.kind === 'workflow' ? t.matrix.workflowBadge : row.slug}
                          </Badge>
                        </div>
                      </td>

                      {scope === 'global' && (
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            disabled={pendingKey !== null}
                            onClick={() => void handleGlobalRowToggle(row)}
                            className="px-2.5 py-1 rounded-md text-[11.5px] font-medium cursor-pointer transition-colors border disabled:opacity-60"
                            style={
                              row.globalBound
                                ? {
                                    background: 'var(--accent-soft)',
                                    color: 'var(--accent)',
                                    borderColor: 'var(--accent-border)',
                                  }
                                : {
                                    background: 'transparent',
                                    color: 'var(--text-muted)',
                                    borderColor: 'var(--card-border)',
                                  }
                            }
                          >
                            {row.globalBound ? t.matrix.globalBound : t.matrix.inactive}
                          </button>
                        </td>
                      )}

                      {scope === 'project' && (
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            disabled={pendingKey !== null}
                            onClick={() => void handleProjectWideToggle(row)}
                            className="px-2.5 py-1 rounded-md text-[11.5px] font-medium cursor-pointer transition-colors border disabled:opacity-60"
                            style={
                              projectWideBound
                                ? {
                                    background: 'var(--accent-soft)',
                                    color: 'var(--accent)',
                                    borderColor: 'var(--accent-border)',
                                  }
                                : {
                                    background: 'transparent',
                                    color: 'var(--text-muted)',
                                    borderColor: 'var(--card-border)',
                                  }
                            }
                          >
                            {projectWideBound ? t.matrix.direct : t.matrix.inactive}
                          </button>
                        </td>
                      )}

                      {(row.cells ?? []).map((cell) => {
                        let bg = 'transparent';
                        let fg = 'var(--text-muted)';
                        let border = 'var(--card-border)';
                        let label = t.matrix.inactive;
                        let icon: React.ReactNode = null;

                        if (cell.status === 'conflict') {
                          bg = 'var(--danger-soft)';
                          fg = 'var(--danger)';
                          border = 'transparent';
                          label = t.matrix.conflict;
                          icon = <AlertTriangle size={12} />;
                        } else if (cell.muted) {
                          bg = 'var(--warning-soft)';
                          fg = 'var(--warning)';
                          border = 'transparent';
                          label = t.matrix.muted;
                          icon = <EyeOff size={12} />;
                        } else if (cell.direct) {
                          bg = 'var(--accent-soft)';
                          fg = 'var(--accent)';
                          border = 'var(--accent-border)';
                          label = t.matrix.direct;
                          icon = <Check size={12} />;
                        } else if (cell.active) {
                          bg = 'var(--success-soft)';
                          fg = 'var(--success)';
                          border = 'transparent';
                          label = t.matrix.inherited;
                          icon = <Check size={12} />;
                        }

                        return (
                          <td key={cell.agentId} className="py-2 px-3 text-center">
                            <button
                              type="button"
                              disabled={pendingKey !== null}
                              title={
                                (cell.sources ?? [])
                                  .map((s) => formatTraceSource(s, t))
                                  .join(', ') || label
                              }
                              onClick={() => void handleCellClick(row, cell)}
                              className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-md text-[11.5px] font-medium border cursor-pointer min-w-[78px] transition-opacity hover:opacity-85 disabled:opacity-60"
                              style={{ background: bg, color: fg, borderColor: border }}
                            >
                              {icon}
                              <span>{label}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2.5 border-t border-[var(--divider)] text-[11.5px] text-[var(--text-muted)]">
            {t.matrix.legend}
          </div>
        </div>
      )}
    </div>
  );
};
