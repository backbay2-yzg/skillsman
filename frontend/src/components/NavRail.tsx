import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  BookOpen,
  GitBranch,
  FolderGit2,
  Store,
  Bot,
  BookMarked,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { NavTab, useApp } from '../context/AppContext';

export interface NavItemDef {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  tone?: 'danger' | 'accent';
}

export function useNavItems(iconSize = 17): NavItemDef[] {
  const { snapshot, healthIssues, t } = useApp();
  const conflictCount = healthIssues.length;
  const repoUpdateCount =
    (snapshot?.state.repos ?? []).filter((r) => r.hasUpdate).length +
    (snapshot?.state.skills ?? []).filter((s) => s.hasUpdate).length;

  return [
    {
      id: 'dashboard',
      label: t.nav.dashboard,
      icon: <LayoutDashboard size={iconSize} />,
      badge: conflictCount > 0 ? conflictCount : undefined,
      tone: 'danger',
    },
    { id: 'matrix', label: t.nav.matrix, icon: <Grid3X3 size={iconSize} /> },
    { id: 'library', label: t.nav.library, icon: <BookOpen size={iconSize} /> },
    { id: 'workflows', label: t.nav.workflows, icon: <GitBranch size={iconSize} /> },
    { id: 'projects', label: t.nav.projects, icon: <FolderGit2 size={iconSize} /> },
    {
      id: 'repos',
      label: t.nav.repos,
      icon: <Store size={iconSize} />,
      badge: repoUpdateCount > 0 ? repoUpdateCount : undefined,
      tone: 'accent',
    },
    { id: 'agents', label: t.nav.agents, icon: <Bot size={iconSize} /> },
  ];
}

export interface NavRailProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export const NavRail: React.FC<NavRailProps> = ({ collapsed, onToggleCollapsed }) => {
  const { activeTab, setActiveTab, t } = useApp();
  const mainItems = useNavItems();

  const renderItem = (item: NavItemDef) => {
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveTab(item.id)}
        title={collapsed ? item.label : undefined}
        className={`relative w-full h-[38px] rounded-md flex items-center text-[13px] transition-colors cursor-pointer ${
          collapsed ? 'justify-center px-0' : 'px-2.5 gap-3'
        } ${
          active
            ? 'font-medium text-[var(--text-primary)] bg-[var(--card-bg)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
        }`}
      >
        {/* Magpie / Win11 3px active indicator pill */}
        {active && (
          <span
            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full"
            style={{ background: 'var(--accent)' }}
          />
        )}
        <span className={`shrink-0 ${active ? 'text-[var(--accent)]' : ''}`}>{item.icon}</span>
        {collapsed && item.badge !== undefined && (
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{
              background: item.tone === 'danger' ? 'var(--danger)' : 'var(--accent)',
            }}
          />
        )}
        {!collapsed && <span className="truncate flex-1 text-left">{item.label}</span>}
        {!collapsed && item.badge !== undefined && (
          <span
            className="px-1.5 py-0.5 text-[10.5px] font-semibold rounded-full leading-none"
            style={{
              background: item.tone === 'danger' ? 'var(--danger-soft)' : 'var(--accent-soft)',
              color: item.tone === 'danger' ? 'var(--danger)' : 'var(--accent)',
            }}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`shrink-0 min-h-0 flex flex-col justify-between py-2 px-2 transition-[width] duration-150 ${
        collapsed ? 'w-[54px]' : 'w-[206px]'
      }`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto fluent-scroll space-y-1">{mainItems.map(renderItem)}</div>

      <div className="shrink-0 pt-2 border-t border-[var(--divider)] space-y-1">
        {renderItem({
          id: 'docs',
          label: t.nav.docs,
          icon: <BookMarked size={17} />,
        })}
        {renderItem({
          id: 'settings',
          label: t.nav.settings,
          icon: <Settings size={17} />,
        })}
        <button
          type="button"
          data-testid="sidebar-collapse-btn"
          onClick={onToggleCollapsed}
          title={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
          aria-label={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
          className={`w-full h-[34px] rounded-md flex items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] transition-colors cursor-pointer ${
            collapsed ? 'justify-center px-0' : 'px-2.5 gap-3'
          }`}
        >
          <span className="shrink-0">
            {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </span>
          {!collapsed && (
            <span className="truncate flex-1 text-left text-[12.5px]">
              {t.nav.collapseSidebar}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};
