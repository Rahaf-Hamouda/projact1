import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { Topbar } from './components/Topbar';
import { usePlatformState } from './hooks/usePlatformState';
import { DashboardTab, ToastItem, ToastType } from './types';

const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((module) => ({
    default: module.OverviewPage,
  })),
);
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((module) => ({
    default: module.UsersPage,
  })),
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((module) => ({
    default: module.CategoriesPage,
  })),
);
const CoursesPage = lazy(() =>
  import('./pages/CoursesPage').then((module) => ({
    default: module.CoursesPage,
  })),
);
const AssignmentsPage = lazy(() =>
  import('./pages/AssignmentsPage').then((module) => ({
    default: module.AssignmentsPage,
  })),
);

const STORAGE_THEME_KEY = 'stepcode_admin_theme_v1';

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'light') return false;
    return true; // Dark Mode is default
  } catch {
    return true;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [userCreateSignal, setUserCreateSignal] = useState(0);
  const [courseCreateSignal, setCourseCreateSignal] = useState(0);

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const {
    state,
    handleAddUser,
    handleUpdateUser,
    handleDeleteUser,
    handleAddCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    handleAddCourse,
    handleUpdateCourse,
    handleDeleteCourse,
    handleAssignTeacher,
    handleRemoveTeacher,
    handleEnrollStudents,
    handleUnenrollStudent,
  } = usePlatformState(showToast);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(STORAGE_THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(STORAGE_THEME_KEY, 'light');
    }
  }, [isDark]);

  const adminUser = state.users.find((u) => u.role === 'admin') ?? {
    name: 'مدير المنصة',
    email: 'admin@stepcode.sy',
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir="rtl"
        className="h-dvh overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] flex"
      >
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          adminName={adminUser.name}
          adminEmail={adminUser.email}
        />

        <div className="flex-1 min-w-0 flex flex-col h-dvh overflow-hidden">
          <Topbar
            activeTab={activeTab}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hidden">
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <Suspense
                fallback={
                  <div className="py-24 text-center text-sm text-[var(--text-secondary)]">
                    جارٍ تحميل الصفحة...
                  </div>
                }
              >
                {activeTab === 'overview' && (
                  <OverviewPage
                    state={state}
                    onNavigate={setActiveTab}
                    onQuickAddUser={() => {
                      setActiveTab('users');
                      setUserCreateSignal((n) => n + 1);
                    }}
                    onQuickAddCourse={() => {
                      setActiveTab('courses');
                      setCourseCreateSignal((n) => n + 1);
                    }}
                  />
                )}

                {activeTab === 'users' && (
                  <UsersPage
                    state={state}
                    onAddUser={handleAddUser}
                    onUpdateUser={handleUpdateUser}
                    onDeleteUser={handleDeleteUser}
                    openCreateSignal={userCreateSignal}
                  />
                )}

                {activeTab === 'categories' && (
                  <CategoriesPage
                    state={state}
                    onAddCategory={handleAddCategory}
                    onUpdateCategory={handleUpdateCategory}
                    onDeleteCategory={handleDeleteCategory}
                  />
                )}

                {activeTab === 'courses' && (
                  <CoursesPage
                    state={state}
                    onAddCourse={handleAddCourse}
                    onUpdateCourse={handleUpdateCourse}
                    onDeleteCourse={handleDeleteCourse}
                    openCreateSignal={courseCreateSignal}
                  />
                )}

                {activeTab === 'assignments' && (
                  <AssignmentsPage
                    state={state}
                    onAssignTeacher={handleAssignTeacher}
                    onRemoveTeacher={handleRemoveTeacher}
                    onEnrollStudents={handleEnrollStudents}
                    onUnenrollStudent={handleUnenrollStudent}
                  />
                )}
              </Suspense>
            </motion.div>
            </div>
          </main>
        </div>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}
