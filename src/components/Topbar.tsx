import React from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { DashboardTab } from '../types';
import { MasarCodeLogo } from './MasarCodeLogo';

interface TopbarProps {
  activeTab: DashboardTab;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<DashboardTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'الرئيسية والإحصائيات',
    subtitle: 'نظرة عامة على مؤشرات المنصة ونشاط العملية التعليمية',
  },
  users: {
    title: 'إدارة الحسابات',
    subtitle: 'إدارة بيانات المدرسين والطلاب والمستويات التعليمية',
  },
  categories: {
    title: 'التصنيفات البرمجية',
    subtitle: 'تنظيم المسارات والتخصصات التقنية في المنصة',
  },
  courses: {
    title: 'إدارة الكورسات',
    subtitle: 'إنشاء وتعديل الدورات التدريبية وتحديد مستوياتها',
  },
  assignments: {
    title: 'ربط أطراف العملية التعليمية',
    subtitle: 'تعيين المدرسين وتسجيل الطلاب في الكورسات',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeTab,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
}) => {
  const meta = TAB_TITLES[activeTab];

  return (
    <header className="z-20 shrink-0 bg-[var(--bg-surface)] border-b border-[var(--border-color)]">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        {/* Right side in RTL: Mobile Drawer Trigger + Mobile Logo + Desktop Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="فتح القائمة الجانبية"
            className="lg:hidden p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Official MasarCode Logo on Mobile Topbar */}
          <div className="lg:hidden">
            <MasarCodeLogo size="sm" />
          </div>

          {/* Contextual Title on Desktop */}
          <div className="hidden lg:flex items-center gap-2.5 min-w-0">
            <span className="text-sm text-[var(--text-secondary)] whitespace-nowrap">
              خطوة كود
            </span>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              /
            </span>
            <h1 className="text-base font-bold text-[var(--text-primary)] truncate">
              {meta.title}
            </h1>
          </div>
        </div>

        {/* Left side in RTL: Theme Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            className="p-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--color-warning)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--color-primary)]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
