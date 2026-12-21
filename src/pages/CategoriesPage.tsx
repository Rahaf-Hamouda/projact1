import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Edit3,
  FolderKanban,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { Modal } from '../components/Modal';
import { Category, PlatformState } from '../types';
import {
  canDeleteCategory,
  validateCategoryInput,
} from '../utils/platformLogic';

interface CategoriesPageProps {
  state: PlatformState;
  onAddCategory: (name: string) => void;
  onUpdateCategory: (categoryId: number, name: string) => void;
  onDeleteCategory: (category: Category) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  state,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [error, setError] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );

  const openCreateModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCategoryInput(
      categoryName,
      state.categories,
      editingCategory?.id,
    );
    if (!res.valid) {
      setError(res.errors.name || 'يرجى التحقق من اسم التصنيف');
      return;
    }
    if (editingCategory) {
      onUpdateCategory(editingCategory.id, categoryName.trim());
    } else {
      onAddCategory(categoryName.trim());
    }
    setIsModalOpen(false);
  };

  const deleteCheck = categoryToDelete
    ? canDeleteCategory(categoryToDelete.id, state.courses)
    : { allowed: true, linkedCoursesCount: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            إدارة التصنيفات البرمجية
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            تنظيم المسارات والتخصصات التقنية ومتابعة الكورسات المرتبطة بكل تصنيف
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          style={{ boxShadow: 'var(--glow-primary)' }}
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف</span>
        </button>
      </div>

      {state.categories.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] py-14 px-6 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] text-[var(--color-primary)] flex items-center justify-center mx-auto">
            <FolderKanban className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            لا توجد تصنيفات بعد
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            ابدأ بإضافة أول تصنيف برمجي لتنظيم الكورسات داخل المنصة.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.categories.map((category, idx) => {
            const categoryCourses = state.courses.filter(
              (c) => c.category_id === category.id,
            );
            const courseIds = new Set(categoryCourses.map((c) => c.id));
            const enrolledCount = state.courseStudents.filter((cs) =>
              courseIds.has(cs.course_id),
            ).length;

            return (
              <motion.article
                key={category.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: idx * 0.035,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="kpi-card-hover rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                        {category.name}
                      </h3>
                      <span className="mt-1 inline-block text-xs font-mono-code text-[var(--text-secondary)]">
                        #{category.id}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(category)}
                      aria-label={`تعديل تصنيف ${category.name}`}
                      className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--primary-border)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryToDelete(category)}
                      aria-label={`حذف تصنيف ${category.name}`}
                      className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--color-danger)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)] tabular-nums-clean">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    <span>
                      <strong className="text-[var(--text-primary)]">
                        {categoryCourses.length}
                      </strong>{' '}
                      كورسات
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--color-success)]" />
                    <span>
                      <strong className="text-[var(--text-primary)]">
                        {enrolledCount}
                      </strong>{' '}
                      تسجيل طالب
                    </span>
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'تعديل التصنيف' : 'إضافة تصنيف برمجي جديد'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="category-name"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              اسم التصنيف *
            </label>
            <input
              id="category-name"
              type="text"
              value={categoryName}
              onChange={(e) => {
                setCategoryName(e.target.value);
                setError('');
              }}
              placeholder="مثال: هندسة البرمجيات"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            />
            {error && (
              <p className="text-xs font-medium text-[var(--color-danger)]">
                {error}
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
              {editingCategory ? 'حفظ التعديل' : 'إضافة التصنيف'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirmation with Protection Notice */}
      <ConfirmDeleteModal
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={() => {
          if (categoryToDelete && deleteCheck.allowed) {
            onDeleteCategory(categoryToDelete);
            setCategoryToDelete(null);
          }
        }}
        title="حذف التصنيف البرمجي"
        blockedMessage={
          categoryToDelete && !deleteCheck.allowed
            ? `تنبيه حماية البيانات: لا يمكن حذف تصنيف "${categoryToDelete.name}" لأنه يحتوي على ${deleteCheck.linkedCoursesCount} كورسات مرتبطة به. يرجى نقل الكورسات إلى تصنيف آخر أو حذفها أولاً.`
            : undefined
        }
        message={
          categoryToDelete
            ? `هل أنت متأكد من حذف تصنيف "${categoryToDelete.name}"؟`
            : ''
        }
      />
    </div>
  );
};
