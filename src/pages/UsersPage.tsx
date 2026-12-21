import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { Modal } from '../components/Modal';
import { EDUCATION_LEVELS } from '../data/initialData';
import { PlatformState, User, UserRole } from '../types';
import {
  getUserAssignedCourseIds,
  UserFormInput,
  validateUserInput,
} from '../utils/platformLogic';

interface UsersPageProps {
  state: PlatformState;
  onAddUser: (input: UserFormInput) => void;
  onUpdateUser: (userId: number, input: UserFormInput) => void;
  onDeleteUser: (user: User) => void;
  openCreateSignal?: number;
}

type RoleFilter = 'all' | 'teacher' | 'student';

const EMPTY_FORM: UserFormInput = {
  name: '',
  email: '',
  password: '',
  role: 'student',
  education_level: EDUCATION_LEVELS[0],
};

export const UsersPage: React.FC<UsersPageProps> = ({
  state,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  openCreateSignal = 0,
}) => {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formState, setFormState] = useState<UserFormInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  useEffect(() => {
    if (openCreateSignal > 0) {
      openCreateModal();
    }
  }, [openCreateSignal]);

  const counts = useMemo(() => {
    const teachers = state.users.filter((u) => u.role === 'teacher').length;
    const students = state.users.filter((u) => u.role === 'student').length;
    return {
      all: teachers + students,
      teacher: teachers,
      student: students,
    };
  }, [state.users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.users
      .filter((u) => u.role !== 'admin')
      .filter((u) => (roleFilter === 'all' ? true : u.role === roleFilter))
      .filter((u) => {
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.education_level.toLowerCase().includes(q)
        );
      });
  }, [state.users, roleFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormState(EMPTY_FORM);
    setFormErrors({});
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFormState({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role === 'teacher' ? 'teacher' : 'student',
      education_level: user.education_level,
    });
    setFormErrors({});
    setShowPassword(false);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateUserInput(formState, state.users, editingUser?.id);
    if (!result.valid) {
      setFormErrors(result.errors);
      return;
    }

    if (editingUser) {
      onUpdateUser(editingUser.id, formState);
    } else {
      onAddUser(formState);
    }
    setIsModalOpen(false);
  };

  const renderRoleBadge = (role: UserRole) => {
    if (role === 'teacher') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--primary-soft)] text-[var(--color-primary)] border border-[var(--primary-border)] whitespace-nowrap">
          <UserCheck className="w-3.5 h-3.5" />
          <span>مدرّس</span>
        </span>
      );
    }
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--warning-soft)] text-[var(--color-warning)] border border-[var(--warning-border)] whitespace-nowrap">
          <Shield className="w-3.5 h-3.5" />
          <span>مدير</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[var(--success-soft)] text-[var(--color-success)] border border-[var(--success-border)] whitespace-nowrap">
        <GraduationCap className="w-3.5 h-3.5" />
        <span>طالب</span>
      </span>
    );
  };

  const filterTabs: Array<{ id: RoleFilter; label: string; count: number }> = [
    { id: 'all', label: 'الكل', count: counts.all },
    { id: 'teacher', label: 'المدرسون', count: counts.teacher },
    { id: 'student', label: 'الطلاب', count: counts.student },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            إدارة الحسابات: المدرسين والطلاب
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            إضافة وتعديل وحذف حسابات المدرسين والطلاب مع ربط المستوى التعليمي
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          style={{ boxShadow: 'var(--glow-primary)' }}
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة مستخدم</span>
        </button>
      </div>

      {/* Filter Tabs + Search Bar */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div
          role="tablist"
          aria-label="تصفية المستخدمين حسب الدور"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-app)] border border-[var(--border-color)] self-start"
        >
          {filterTabs.map((tab) => {
            const active = roleFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRoleFilter(tab.id)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="users-role-filter"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 text-xs font-mono-code text-[var(--text-secondary)] tabular-nums-clean">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالاسم، البريد، أو المستوى..."
            aria-label="البحث في الحسابات"
            className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--color-primary)]"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] text-[var(--color-primary)] flex items-center justify-center mx-auto">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              لا توجد نتائج مطابقة
            </h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              جرّب تغيير كلمة البحث أو التبويب المحدد، أو قم بإضافة مستخدم جديد
              للمنصة.
            </p>
            {(searchQuery || roleFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                }}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
              >
                إعادة تعيين البحث
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-app)] text-xs font-semibold text-[var(--text-secondary)]">
                  <th className="py-3.5 px-4 whitespace-nowrap">الاسم</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    البريد الإلكتروني
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap">الدور</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    المستوى التعليمي
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    الكورسات المرتبطة
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-left">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)] text-sm">
                {filteredUsers.map((user) => {
                  const linkedCourseIds = getUserAssignedCourseIds(
                    user,
                    state.courseTeachers,
                    state.courseStudents,
                  );
                  const linkedNames = linkedCourseIds
                    .map(
                      (cid) => state.courses.find((c) => c.id === cid)?.title,
                    )
                    .filter(Boolean);

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-[var(--bg-surface-hover)] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {user.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono-code text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        <span dir="ltr">{user.email}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {renderRoleBadge(user.role)}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {user.education_level}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code font-semibold text-[var(--text-primary)] tabular-nums-clean shrink-0">
                            {linkedCourseIds.length}
                          </span>
                          <span
                            dir="auto"
                            className="text-xs text-[var(--text-secondary)] truncate max-w-[210px]"
                          >
                            {linkedNames.length > 0
                              ? linkedNames.length === 1
                                ? linkedNames[0]
                                : `${linkedNames[0]} (+${linkedNames.length - 1})`
                              : 'غير مرتبط بعد'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            aria-label={`تعديل ${user.name}`}
                            className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--primary-border)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserToDelete(user)}
                            aria-label={`حذف ${user.name}`}
                            className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--color-danger)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد'}
        description={
          editingUser
            ? 'تحديث بيانات الحساب والدور والمستوى التعليمي'
            : 'أدخل بيانات المدرس أو الطالب لإضافته إلى منصة خطوة كود'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="user-name"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              الاسم الكامل *
            </label>
            <input
              id="user-name"
              type="text"
              value={formState.name}
              onChange={(e) => {
                setFormState((prev) => ({ ...prev, name: e.target.value }));
                setFormErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="مثال: د. طارق الحسن"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            />
            {formErrors.name && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="user-email"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              البريد الإلكتروني *
            </label>
            <input
              id="user-email"
              type="email"
              dir="ltr"
              value={formState.email}
              onChange={(e) => {
                setFormState((prev) => ({ ...prev, email: e.target.value }));
                setFormErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="name@stepcode.sy"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm font-mono-code text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            />
            {formErrors.email && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="user-password"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              كلمة المرور {editingUser ? '(اختياري عند التعديل)' : '*'}
            </label>
            <div className="relative">
              <input
                id="user-password"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                value={formState.password}
                onChange={(e) => {
                  setFormState((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder={
                  editingUser
                    ? 'اتركه فارغاً للإبقاء على كلمة المرور الحالية'
                    : '••••••••'
                }
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm font-mono-code text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {formErrors.password && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.password}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="user-role"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                الدور *
              </label>
              <select
                id="user-role"
                value={formState.role}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    role: e.target.value as 'teacher' | 'student',
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
              >
                <option value="student">طالب</option>
                <option value="teacher">مدرّس</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="user-level"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                المستوى التعليمي *
              </label>
              <select
                id="user-level"
                value={formState.education_level}
                onChange={(e) => {
                  setFormState((prev) => ({
                    ...prev,
                    education_level: e.target.value,
                  }));
                  setFormErrors((prev) => ({ ...prev, education_level: '' }));
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
              >
                {EDUCATION_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {formErrors.education_level && (
                <p className="text-xs font-medium text-[var(--color-danger)]">
                  {formErrors.education_level}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 transition-opacity cursor-pointer"
            >
              {editingUser ? 'حفظ التعديلات' : 'إضافة الحساب'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete User Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          if (userToDelete) {
            onDeleteUser(userToDelete);
            setUserToDelete(null);
          }
        }}
        title="تأكيد حذف المستخدم"
        message={
          userToDelete
            ? `هل أنت متأكد من حذف حساب "${userToDelete.name}"؟ سيتم إزالة جميع ارتباطاته بالكورسات تلقائياً ولا يمكن التراجع عن هذا الإجراء.`
            : ''
        }
      />
    </div>
  );
};
