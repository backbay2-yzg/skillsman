import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Minus,
  Square,
  X,
  Search,
  RefreshCw,
  BookMarked,
  Settings,
  PanelTop,
  PanelLeft,
  MoreHorizontal,
  Sun,
  Moon,
} from 'lucide-react';
import * as SkillsService from '../../bindings/skillsman/internal/service/skillsservice';
import { NavPosition } from '../../bindings/skillsman/internal/model/models';
import { NavTab, useApp } from '../context/AppContext';
import { Badge } from './FluentUI';
import { NavItemDef, useNavItems } from './NavRail';

const DRAG_RESERVE_PX = 24;
const NAV_ITEM_GAP_PX = 2;
const MORE_BTN_WIDTH = 34;
const NAV_BTN_BASE_CLASS =
  'relative h-[30px] px-2 rounded-md flex items-center gap-1.5 text-[12px] whitespace-nowrap shrink-0 transition-colors cursor-pointer';

export const TitleBar: React.FC = () => {
  const {
    snapshot,
    syncing,
    runSyncAll,
    setCommandOpen,
    commandOpen,
    activeTab,
    setActiveTab,
    navPosition,
    setNavPosition,
    isDark,
    toggleLanguage,
    toggleTheme,
    t,
  } = useApp();

  const isTopNav = navPosition === NavPosition.NavTop;
  const mainItems = useNavItems(15);

  const navRegionRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);

  const [visibleCount, setVisibleCount] = useState<number>(mainItems.length);
  const [moreOpen, setMoreOpen] = useState(false);

  const badgeKey = mainItems.map((item) => item.badge ?? '').join(',');

  const recalculate = useCallback(() => {
    if (!isTopNav) return;
    const region = navRegionRef.current;
    const measure = measureRef.current;
    if (!region || !measure) return;

    const available = region.clientWidth - DRAG_RESERVE_PX;
    const children = Array.from(measure.children) as HTMLElement[];
    if (children.length === 0) return;

    const widths = children.map((el) => Math.ceil(el.getBoundingClientRect().width));
    const totalAll =
      widths.reduce((sum, w) => sum + w, 0) +
      Math.max(0, widths.length - 1) * NAV_ITEM_GAP_PX;

    if (totalAll <= available) {
      setVisibleCount(widths.length);
      return;
    }

    const budgetWithMore = Math.max(0, available - MORE_BTN_WIDTH);
    let used = 0;
    let count = 0;
    for (let i = 0; i < widths.length; i++) {
      const nextUsed = used + (i > 0 ? NAV_ITEM_GAP_PX : 0) + widths[i];
      if (nextUsed <= budgetWithMore) {
        used = nextUsed;
        count++;
      } else {
        break;
      }
    }
    setVisibleCount(Math.max(1, count));
  }, [isTopNav]);

  useLayoutEffect(() => {
    if (!isTopNav) return;
    recalculate();

    const region = navRegionRef.current;
    if (!region) return;

    const ro = new ResizeObserver(() => {
      recalculate();
    });
    ro.observe(region);

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) recalculate();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [isTopNav, recalculate, badgeKey, t.nav, snapshot?.portable]);

  const clampedVisibleCount = Math.min(visibleCount, mainItems.length);
  const visibleItems = mainItems.slice(0, clampedVisibleCount);
  const overflowItems = mainItems.slice(clampedVisibleCount);
  const overflowHasActive = overflowItems.some((item) => item.id === activeTab);
  const overflowBadgeTone = overflowItems.some(
    (item) => item.badge !== undefined && item.tone === 'danger'
  )
    ? 'danger'
    : overflowItems.some((item) => item.badge !== undefined)
    ? 'accent'
    : null;

  useEffect(() => {
    if (!isTopNav || commandOpen || overflowItems.length === 0) {
      setMoreOpen(false);
    }
  }, [isTopNav, commandOpen, overflowItems.length]);

  useEffect(() => {
    if (!moreOpen) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  const utilityItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'docs', label: t.nav.docs, icon: <BookMarked size={15} /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings size={15} /> },
  ];

  const renderTopNavItem = (item: NavItemDef) => {
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setActiveTab(item.id);
          setMoreOpen(false);
        }}
        className={`${NAV_BTN_BASE_CLASS} ${
          active
            ? 'font-medium text-[var(--text-primary)] bg-[var(--card-bg)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
        }`}
      >
        {active && (
          <span
            className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full"
            style={{ background: 'var(--accent)' }}
          />
        )}
        <span className={`shrink-0 ${active ? 'text-[var(--accent)]' : ''}`}>{item.icon}</span>
        <span>{item.label}</span>
        {item.badge !== undefined && (
          <span
            className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full leading-none"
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
    <header
      className="relative z-30 h-[42px] shrink-0 flex items-center pl-3.5 pr-0 select-none wails-drag"
      onDoubleClick={() => void SkillsService.WindowToggleMaximize()}
    >
      {/* Hidden off-screen measurement strip for accurate top-nav overflow calculation */}
      {isTopNav && (
        <div
          ref={measureRef}
          aria-hidden="true"
          className="fixed -top-[9999px] left-0 invisible pointer-events-none flex items-center gap-0.5 whitespace-nowrap"
        >
          {mainItems.map((item) => (
            <div key={item.id} className={`${NAV_BTN_BASE_CLASS} font-medium`}>
              <span className="shrink-0">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full leading-none">
                  {item.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Left brand */}
      <div
        className="shrink-0 flex items-center gap-2 min-w-0"
        title={snapshot?.portable ? `${t.appName} (${t.portable})` : t.appName}
      >
        <img src="/appicon.png" alt="SkillsMan" className="w-5 h-5 rounded-sm shrink-0" />
        <span className="text-[12.5px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
          {t.appName}
        </span>
        {snapshot?.portable && (
          <Badge tone="accent" className="shrink-0 whitespace-nowrap">
            {t.portable}
          </Badge>
        )}
      </div>

      {/* Middle region: continuous drag space in Left mode, or single-row nav + remaining drag space in Top mode */}
      {isTopNav ? (
        <nav
          ref={navRegionRef}
          aria-label={t.window.primaryNav}
          className="flex-1 min-w-0 h-full mx-2.5 flex items-center"
        >
          <div
            className="flex items-center gap-0.5 h-full wails-no-drag"
            onDoubleClick={(e) => e.stopPropagation()}
          >
            {visibleItems.map(renderTopNavItem)}

            {overflowItems.length > 0 && (
              <div ref={dropdownContainerRef} className="relative flex items-center h-full shrink-0">
                <button
                  type="button"
                  data-testid="top-nav-more-btn"
                  aria-haspopup="menu"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((o) => !o)}
                  title={t.nav.more}
                  aria-label={t.nav.more}
                  className={`relative w-[32px] h-[30px] rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                    moreOpen || overflowHasActive
                      ? 'text-[var(--accent)] bg-[var(--card-bg)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                  }`}
                >
                  {overflowHasActive && (
                    <span
                      className="absolute left-1.5 right-1.5 bottom-0 h-[2.5px] rounded-full"
                      style={{ background: 'var(--accent)' }}
                    />
                  )}
                  {overflowBadgeTone && (
                    <span
                      className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                      style={{
                        background:
                          overflowBadgeTone === 'danger' ? 'var(--danger)' : 'var(--accent)',
                      }}
                    />
                  )}
                  <MoreHorizontal size={15} />
                </button>

                {moreOpen && (
                  <div
                    role="menu"
                    data-testid="top-nav-more-menu"
                    className="absolute left-0 top-[calc(100%+2px)] z-40 min-w-[180px] py-1.5 px-1.5 rounded-lg border border-[var(--card-border)] shadow-xl flex flex-col gap-0.5"
                    style={{ background: 'var(--drawer-bg)', backdropFilter: 'blur(16px)' }}
                  >
                    {overflowItems.map((item) => {
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          role="menuitem"
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setMoreOpen(false);
                          }}
                          className={`relative w-full h-[34px] px-2.5 rounded-md flex items-center gap-2.5 text-[12.5px] transition-colors cursor-pointer ${
                            active
                              ? 'font-medium text-[var(--text-primary)] bg-[var(--card-bg)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                          }`}
                        >
                          {active && (
                            <span
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
                              style={{ background: 'var(--accent)' }}
                            />
                          )}
                          <span className={`shrink-0 ${active ? 'text-[var(--accent)]' : ''}`}>
                            {item.icon}
                          </span>
                          <span className="flex-1 text-left whitespace-nowrap">{item.label}</span>
                          {item.badge !== undefined && (
                            <span
                              className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full leading-none"
                              style={{
                                background:
                                  item.tone === 'danger'
                                    ? 'var(--danger-soft)'
                                    : 'var(--accent-soft)',
                                color:
                                  item.tone === 'danger' ? 'var(--danger)' : 'var(--accent)',
                              }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>
      ) : (
        <div className="flex-1 min-w-0" />
      )}

      {/* Right actions + single fixed layout toggle + Win11 caption controls */}
      <div
        className="shrink-0 flex items-center h-full wails-no-drag"
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          data-testid="titlebar-search-btn"
          onClick={() => setCommandOpen(true)}
          title={t.searchShortcutHint}
          aria-label={t.searchShortcutHint}
          className={
            isTopNav
              ? 'mr-1.5 h-[28px] px-2 rounded-md border border-[var(--card-border)] flex items-center gap-1.5 text-[11.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-bg)] transition-colors cursor-pointer'
              : 'mr-2 h-[28px] px-2.5 rounded-md border border-[var(--card-border)] flex items-center gap-2 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-bg)] transition-colors cursor-pointer'
          }
          style={{ background: 'var(--card-subtle)' }}
        >
          <Search size={13} className="shrink-0 opacity-75" />
          {!isTopNav && (
            <span className="hidden lg:inline truncate max-w-[130px]">{t.searchShort}</span>
          )}
          <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] rounded bg-[var(--card-bg)] border border-[var(--card-border)] leading-none">
            Ctrl+K
          </kbd>
        </button>

        {isTopNav ? (
          <>
            <button
              type="button"
              onClick={() => void runSyncAll()}
              disabled={syncing}
              title={syncing ? t.syncing : t.syncAll}
              aria-label={t.syncAll}
              className="mr-1 w-[28px] h-[28px] rounded-md flex items-center justify-center border border-[var(--card-border)] bg-[var(--card-bg)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={syncing ? 'animate-spin text-[var(--accent)]' : 'text-[var(--accent)]'}
              />
            </button>

            <div className="flex items-center gap-0.5">
              {utilityItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative w-[28px] h-[28px] rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--accent)] bg-[var(--card-bg)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)]'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute left-1.5 right-1.5 bottom-0 h-[2.5px] rounded-full"
                        style={{ background: 'var(--accent)' }}
                      />
                    )}
                    {item.icon}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void runSyncAll()}
            disabled={syncing}
            title={t.syncAll}
            className="h-[28px] px-2.5 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5 border border-[var(--card-border)] bg-[var(--card-bg)] hover:bg-[var(--card-hover)] text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={syncing ? 'animate-spin text-[var(--accent)]' : 'text-[var(--accent)]'}
            />
            <span className="hidden md:inline">{syncing ? t.syncing : t.syncAll}</span>
          </button>
        )}

        <span className="h-4 w-px bg-[var(--divider)] mx-1.5" />

        <div className="flex items-center gap-0.5 mr-1.5">
          <button
            type="button"
            data-testid="titlebar-lang-toggle"
            onClick={() => void toggleLanguage()}
            title={t.window.switchLanguage}
            aria-label={t.window.switchLanguage}
            className="w-[28px] h-[28px] rounded-md flex items-center justify-center text-[11px] font-semibold tracking-tight text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] transition-colors cursor-pointer"
          >
            {t.window.langToggleLabel}
          </button>

          <button
            type="button"
            data-testid="titlebar-theme-toggle"
            onClick={() => void toggleTheme()}
            title={isDark ? t.window.switchToLight : t.window.switchToDark}
            aria-label={isDark ? t.window.switchToLight : t.window.switchToDark}
            className="w-[28px] h-[28px] rounded-md flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] transition-colors cursor-pointer"
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            data-testid="nav-layout-toggle"
            onClick={() => void setNavPosition(isTopNav ? NavPosition.NavLeft : NavPosition.NavTop)}
            title={isTopNav ? t.nav.switchToLeft : t.nav.switchToTop}
            aria-label={isTopNav ? t.nav.switchToLeft : t.nav.switchToTop}
            className="w-[28px] h-[28px] rounded-md flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--card-subtle)] transition-colors cursor-pointer"
          >
            {isTopNav ? <PanelLeft size={15} /> : <PanelTop size={15} />}
          </button>
        </div>

        <button
          type="button"
          aria-label={t.window.minimize}
          onClick={() => void SkillsService.WindowMinimize()}
          className="w-[46px] h-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--card-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          aria-label={t.window.maximize}
          onClick={() => void SkillsService.WindowToggleMaximize()}
          className="w-[46px] h-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--card-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <Square size={11} />
        </button>
        <button
          type="button"
          aria-label={t.window.close}
          onClick={() => void SkillsService.WindowHideOrClose()}
          className="w-[46px] h-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[#C42B1C] hover:text-white transition-colors cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>
    </header>
  );
};
