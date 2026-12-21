import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  FolderKanban,
  LayoutDashboard,
  Link2,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { DashboardTab } from '../types';
import { MasarCodeLogo } from './MasarCodeLogo';

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  adminName: string;
  adminEmail: string;
}

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'الرئيسية والإحصائيات', Icon: LayoutDashboard },
  { id: 'users', label: 'إدارة الحسابات', Icon: Users },
  { id: 'categories', label: 'التصنيفات البرمجية', Icon: FolderKanban },
  { id: 'courses', label: 'إدارة الكورسات', Icon: BookOpen },
  { id: 'assignments', label: 'ربط العملية التعليمية', Icon: Link2 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
  adminName,
  adminEmail,
}) => {
  const handleNavClick = (tab: DashboardTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderSidebarBody = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] border-l border-[var(--border-color)]">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-[var(--border-color)]">
        <MasarCodeLogo size="md" subtitle="لوحة تحكم الإدارة" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="القائمة الرئيسية"
        className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto scrollbar-hidden"
      >
        <p className="px-3 pb-2 text-xs font-semibold text-[var(--text-secondary)]">
          إدارة المنصة
        </p>
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'text-[var(--color-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={
                    isMobileDrawer
                      ? 'sidebar-active-mobile'
                      : 'sidebar-active-desktop'
                  }
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-border)]"
                  aria-hidden="true"
                />
              )}
              <Icon
                className={`relative z-10 w-5 h-5 shrink-0 ${
                  isActive
                    ? 'text-[var(--color-accent)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              />
              <span className="relative z-10 truncate">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Theme Toggle & Admin Branding Footer */}
      <div className="p-4 border-t border-[var(--border-color)] space-y-3">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'
          }
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--color-warning)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--color-primary)]" />
            )}
            <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            {isDark ? 'داكن' : 'فاتح'}
          </span>
        </button>

        <div className="pt-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {adminName}
          </p>
          <p
            className="text-xs text-[var(--text-secondary)] font-mono-code truncate"
            dir="ltr"
          >
            {adminEmail}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 h-dvh z-30">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Collapsible RTL Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[var(--backdrop-overlay)]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-[280px] max-w-[85vw] h-full z-50"
            >
              {renderSidebarBody(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
