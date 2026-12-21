import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { Modal } from '../components/Modal';
import { EDUCATION_LEVELS } from '../data/initialData';
import { Course, PlatformState } from '../types';
import { CourseFormInput, validateCourseInput } from '../utils/platformLogic';

interface CoursesPageProps {
  state: PlatformState;
  onAddCourse: (input: {
    title: string;
    category_id: number;
    target_education_level: string;
  }) => void;
  onUpdateCourse: (
    courseId: number,
    input: {
      title: string;
      category_id: number;
      target_education_level: string;
    },
  ) => void;
  onDeleteCourse: (course: Course) => void;
  openCreateSignal?: number;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({
  state,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  openCreateSignal = 0,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formState, setFormState] = useState<CourseFormInput>({
    title: '',
    category_id: state.categories[0]?.id ?? '',
    target_education_level: EDUCATION_LEVELS[0],
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  useEffect(() => {
    if (openCreateSignal > 0) {
      openCreateModal();
    }
  }, [openCreateSignal]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.courses.filter((course) => {
      if (
        categoryFilter !== 'all' &&
        course.category_id !== Number(categoryFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const catName =
        state.categories.find((c) => c.id === course.category_id)?.name ?? '';
      return (
        course.title.toLowerCase().includes(q) ||
        course.target_education_level.toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q)
      );
    });
  }, [state.courses, state.categories, categoryFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingCourse(null);
    setFormState({
      title: '',
      category_id: state.categories[0]?.id ?? '',
      target_education_level: EDUCATION_LEVELS[0],
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setFormState({
      title: course.title,
      category_id: course.category_id,
      target_education_level: course.target_education_level,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCourseInput(formState, state.categories);
    if (!res.valid) {
      setFormErrors(res.errors);
      return;
    }

    const payload = {
      title: formState.title.trim(),
      category_id: Number(formState.category_id),
      target_education_level: formState.target_education_level,
    };

    if (editingCourse) {
      onUpdateCourse(editingCourse.id, payload);
    } else {
      onAddCourse(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            إدارة الكورسات التدريبية
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            استعراض وإدارة الدورات البرمجية وتصنيفاتها والمدرسين المسؤولين
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          style={{ boxShadow: 'var(--glow-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>إضافة كورس</span>
        </button>
      </div>

      {/* Search + Category Dropdown Filter */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث باسم الكورس أو المستوى التعليمي..."
            aria-label="البحث في الكورسات"
            className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--color-primary)]"
          />
        </div>

        <div className="w-full md:w-64">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="تصفية حسب التصنيف"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="all">جميع التصنيفات ({state.categories.length})</option>
            {state.categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Courses Table */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden">
        {filteredCourses.length === 0 ? (
          <div className="py-14 px-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--color-accent)] flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              لا توجد كورسات مطابقة
            </h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              لم يتم العثور على كورسات وفق معايير البحث الحالية.
            </p>
            {(searchQuery || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                }}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
              >
                عرض جميع الكورسات
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-app)] text-xs font-semibold text-[var(--text-secondary)]">
                  <th className="py-3.5 px-4 whitespace-nowrap">اسم الكورس</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">التصنيف</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    المستوى التعليمي المستهدف
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    المدرس المسؤول
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap">
                    الطلاب المسجلون
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-left">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)] text-sm">
                {filteredCourses.map((course) => {
                  const categoryName =
                    state.categories.find((c) => c.id === course.category_id)
                      ?.name ?? 'غير مصنف';

                  const assignedTeacherNames = state.courseTeachers
                    .filter((ct) => ct.course_id === course.id)
                    .map(
                      (ct) =>
                        state.users.find((u) => u.id === ct.teacher_id)?.name,
                    )
                    .filter(Boolean);

                  const enrolledStudentsCount = state.courseStudents.filter(
                    (cs) => cs.course_id === course.id,
                  ).length;

                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-[var(--bg-surface-hover)] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">
                        {course.title}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--color-accent)] font-medium whitespace-nowrap">
                        {categoryName}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] whitespace-nowrap">
                        {course.target_education_level}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {assignedTeacherNames.length > 0 ? (
                          <span className="text-[var(--text-primary)] font-medium">
                            {assignedTeacherNames.join('، ')}
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--color-warning)] font-medium">
                            لم يعيّن مدرس بعد
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono-code font-semibold text-[var(--text-primary)] tabular-nums-clean whitespace-nowrap">
                        {enrolledStudentsCount} طالب
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(course)}
                            aria-label={`تعديل كورس ${course.title}`}
                            className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--primary-border)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCourseToDelete(course)}
                            aria-label={`حذف كورس ${course.title}`}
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

      {/* Add / Edit Course Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCourse ? 'تعديل بيانات الكورس' : 'إضافة كورس جديد'}
        description="تحديد عنوان الكورس، التصنيف البرمجي، والمستوى الأكاديمي المستهدف"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="course-title"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              عنوان الكورس *
            </label>
            <input
              id="course-title"
              type="text"
              value={formState.title}
              onChange={(e) => {
                setFormState((prev) => ({ ...prev, title: e.target.value }));
                setFormErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="مثال: برمجة الواجهات الحديثة باستخدام React"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            />
            {formErrors.title && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.title}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="course-category"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              التصنيف البرمجي *
            </label>
            <select
              id="course-category"
              value={formState.category_id}
              onChange={(e) => {
                setFormState((prev) => ({
                  ...prev,
                  category_id: e.target.value ? Number(e.target.value) : '',
                }));
                setFormErrors((prev) => ({ ...prev, category_id: '' }));
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            >
              {state.categories.length === 0 ? (
                <option value="">لا توجد تصنيفات متاحة</option>
              ) : (
                state.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
            {formErrors.category_id && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.category_id}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="course-level"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              المستوى التعليمي المستهدف *
            </label>
            <select
              id="course-level"
              value={formState.target_education_level}
              onChange={(e) => {
                setFormState((prev) => ({
                  ...prev,
                  target_education_level: e.target.value,
                }));
                setFormErrors((prev) => ({
                  ...prev,
                  target_education_level: '',
                }));
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            >
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {formErrors.target_education_level && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {formErrors.target_education_level}
              </p>
            )}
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
              {editingCourse ? 'حفظ التعديلات' : 'إنشاء الكورس'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Course Confirmation */}
      <ConfirmDeleteModal
        isOpen={Boolean(courseToDelete)}
        onClose={() => setCourseToDelete(null)}
        onConfirm={() => {
          if (courseToDelete) {
            onDeleteCourse(courseToDelete);
            setCourseToDelete(null);
          }
        }}
        title="تأكيد حذف الكورس"
        message={
          courseToDelete
            ? `هل أنت متأكد من حذف كورس "${courseToDelete.title}"؟ سيتم إلغاء ارتباط المدرسين والطلاب المسجلين بهذا الكورس.`
            : ''
        }
      />
    </div>
  );
};
