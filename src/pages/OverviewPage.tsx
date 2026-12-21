import React from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Link2,
  Plus,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { DashboardTab, PlatformState } from '../types';
import { computeDashboardStats } from '../utils/platformLogic';

interface OverviewPageProps {
  state: PlatformState;
  onNavigate: (tab: DashboardTab) => void;
  onQuickAddUser: () => void;
  onQuickAddCourse: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  state,
  onNavigate,
  onQuickAddUser,
  onQuickAddCourse,
}) => {
  const stats = computeDashboardStats(state);

  const kpiCards = [
    {
      id: 'students',
      label: 'إجمالي الطلاب',
      value: stats.totalStudents,
      suffix: 'طالب',
      meta: `${stats.totalEnrollments} تسجيل فعّال في الكورسات`,
      Icon: GraduationCap,
      iconColor: 'text-[var(--color-primary)]',
      iconBg: 'bg-[var(--primary-soft)]',
    },
    {
      id: 'teachers',
      label: 'إجمالي المدرسين',
      value: stats.totalTeachers,
      suffix: 'مدرّس',
      meta: `${state.courseTeachers.length} ارتباط تدريسي نشط`,
      Icon: UserCheck,
      iconColor: 'text-[var(--color-accent)]',
      iconBg: 'bg-[var(--accent-soft)]',
    },
    {
      id: 'courses',
      label: 'إجمالي الكورسات',
      value: stats.totalCourses,
      suffix: 'كورس',
      meta: `موزعة على ${stats.totalCategories} تصنيفات برمجية`,
      Icon: BookOpen,
      iconColor: 'text-[var(--color-success)]',
      iconBg: 'bg-[var(--success-soft)]',
    },
    {
      id: 'completion',
      label: 'متوسط نسبة الإنجاز',
      value: `${stats.averageCompletion}%`,
      suffix: '',
      meta: 'معدل إتمام المسارات التعليمية',
      Icon: TrendingUp,
      iconColor: 'text-[var(--color-warning)]',
      iconBg: 'bg-[var(--warning-soft)]',
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user':
        return {
          Icon: UserPlus,
          bg: 'bg-[var(--primary-soft)]',
          color: 'text-[var(--color-primary)]',
        };
      case 'course':
        return {
          Icon: BookOpen,
          bg: 'bg-[var(--accent-soft)]',
          color: 'text-[var(--color-accent)]',
        };
      case 'category':
        return {
          Icon: FolderKanban,
          bg: 'bg-[var(--warning-soft)]',
          color: 'text-[var(--color-warning)]',
        };
      case 'link_teacher':
      case 'link_student':
        return {
          Icon: Link2,
          bg: 'bg-[var(--success-soft)]',
          color: 'text-[var(--color-success)]',
        };
      case 'delete':
        return {
          Icon: Trash2,
          bg: 'bg-[var(--danger-soft)]',
          color: 'text-[var(--color-danger)]',
        };
      default:
        return {
          Icon: CheckCircle2,
          bg: 'bg-[var(--primary-soft)]',
          color: 'text-[var(--color-primary)]',
        };
    }
  };

  const formatCoursesCount = (count: number) => {
    if (count === 0) return 'لا توجد كورسات';
    if (count === 1) return 'كورس واحد';
    if (count === 2) return 'كورسان';
    if (count <= 10) return `${count} كورسات`;
    return `${count} كورس`;
  };

  const formatEnrollmentsCount = (count: number) => {
    if (count === 0) return 'لا يوجد تسجيل';
    if (count === 1) return 'تسجيل واحد';
    if (count === 2) return 'تسجيلان';
    if (count <= 10) return `${count} تسجيلات`;
    return `${count} تسجيل`;
  };

  const formatLogsCount = (count: number) => {
    if (count === 1) return 'سجل واحد';
    if (count === 2) return 'سجلان';
    if (count <= 10) return `${count} سجلات`;
    return `${count} سجل`;
  };

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions Bar */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            لوحة المتابعة والإحصائيات
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            ملخص مباشر لأداء منصة خطوة كود والارتباطات الأكاديمية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onQuickAddUser}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            style={{ boxShadow: 'var(--glow-primary)' }}
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة مستخدم</span>
          </button>

          <button
            type="button"
            onClick={onQuickAddCourse}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[var(--color-accent)]" />
            <span>إضافة كورس</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('assignments')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Link2 className="w-4 h-4 text-[var(--color-primary)]" />
            <span>ربط مدرس / طالب</span>
          </button>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section
        aria-label="المؤشرات الرئيسية"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {kpiCards.map((card, idx) => {
          const Icon = card.Icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.24,
                delay: idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="kpi-card-hover rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              style={{ boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {card.label}
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[var(--text-primary)] tabular-nums-clean">
                      {card.value}
                    </span>
                    {card.suffix && (
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        {card.suffix}
                      </span>
                    )}
                  </div>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                {card.meta}
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Category Progress Chart + Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Category Enrollment & Completion Bars */}
        <section className="lg:col-span-7 h-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  التسجيل ونسبة الإنجاز حسب التصنيف
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  توزيع الطلاب المسجلين ومتوسط الإنجاز في كل مسار برمجي
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="text-xs font-semibold text-[var(--color-accent)] hover:underline whitespace-nowrap cursor-pointer"
              >
                إدارة التصنيفات
              </button>
            </div>

            {stats.categoryBreakdown.length === 0 ? (
              <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                لا توجد تصنيفات مسجلة حالياً
              </div>
            ) : (
              <div className="space-y-4">
                {stats.categoryBreakdown.map((item) => (
                  <div key={item.categoryId} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-[var(--text-primary)] truncate">
                        {item.categoryName}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] shrink-0 tabular-nums-clean">
                        <span>{formatCoursesCount(item.coursesCount)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatEnrollmentsCount(item.enrollmentsCount)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {item.averageCompletion}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[var(--bg-app)] border border-[var(--border-color)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.max(
                            item.averageCompletion,
                            item.coursesCount > 0 ? 4 : 0,
                          )}%`,
                        }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full brand-progress-bg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Overall Platform Bar */}
          <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--color-primary)]" />
              إجمالي الحسابات النشطة:{' '}
              <strong className="text-[var(--text-primary)] tabular-nums-clean">
                {state.users.length}
              </strong>
            </span>
            <span className="tabular-nums-clean">
              متوسط الإنجاز العام:{' '}
              <strong className="text-[var(--color-accent)]">
                {stats.averageCompletion}%
              </strong>
            </span>
          </div>
        </section>

        {/* Recent Activity Feed */}
        <section className="lg:col-span-5 h-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[var(--color-accent)]" />
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  آخر العمليات
                </h3>
              </div>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums-clean">
                {formatLogsCount(state.activities.length)}
              </span>
            </div>

            {state.activities.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                لم يتم تسجيل أي عمليات بعد
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-color)]">
                {state.activities.slice(0, 6).map((act) => {
                  const { Icon, bg, color } = getActivityIcon(act.type);
                  return (
                    <li
                      key={act.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-start gap-3"
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${bg} ${color}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-[var(--text-primary)] leading-snug">
                          {act.message}
                        </p>
                        <span className="mt-1 block text-xs text-[var(--text-secondary)]">
                          {act.timestamp}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>تحديث تلقائي فوري</span>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              إدارة الارتباطات
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
