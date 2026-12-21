import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CheckSquare,
  GraduationCap,
  Link2,
  Search,
  Square,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { PlatformState } from '../types';
import { getCourseCompletionPercent } from '../utils/platformLogic';

interface AssignmentsPageProps {
  state: PlatformState;
  onAssignTeacher: (courseId: number, teacherId: number) => void;
  onRemoveTeacher: (courseId: number, teacherId: number) => void;
  onEnrollStudents: (courseId: number, studentIds: number[]) => void;
  onUnenrollStudent: (courseId: number, studentId: number) => void;
}

type AssignmentTab = 'teachers' | 'students';

interface LinkTarget {
  id: number;
  name: string;
}

export const AssignmentsPage: React.FC<AssignmentsPageProps> = ({
  state,
  onAssignTeacher,
  onRemoveTeacher,
  onEnrollStudents,
  onUnenrollStudent,
}) => {
  const [subTab, setSubTab] = useState<AssignmentTab>('teachers');
  const [selectedCourseId, setSelectedCourseId] = useState<number>(
    state.courses[0]?.id ?? 0,
  );
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | ''>('');
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [teacherToRemove, setTeacherToRemove] = useState<LinkTarget | null>(
    null,
  );
  const [studentToUnenroll, setStudentToUnenroll] =
    useState<LinkTarget | null>(null);

  useEffect(() => {
    if (
      state.courses.length > 0 &&
      !state.courses.some((c) => c.id === selectedCourseId)
    ) {
      setSelectedCourseId(state.courses[0].id);
    }
  }, [state.courses, selectedCourseId]);

  const teachers = useMemo(
    () => state.users.filter((u) => u.role === 'teacher'),
    [state.users],
  );
  const students = useMemo(
    () => state.users.filter((u) => u.role === 'student'),
    [state.users],
  );

  const selectedCourse = state.courses.find((c) => c.id === selectedCourseId);
  const selectedCategoryName = selectedCourse
    ? state.categories.find((cat) => cat.id === selectedCourse.category_id)
        ?.name
    : '';

  const assignedTeachers = useMemo(() => {
    const teacherIds = new Set(
      state.courseTeachers
        .filter((ct) => ct.course_id === selectedCourseId)
        .map((ct) => ct.teacher_id),
    );
    return teachers.filter((t) => teacherIds.has(t.id));
  }, [state.courseTeachers, teachers, selectedCourseId]);

  const availableTeachers = useMemo(() => {
    const assignedIds = new Set(assignedTeachers.map((t) => t.id));
    return teachers.filter((t) => !assignedIds.has(t.id));
  }, [teachers, assignedTeachers]);

  useEffect(() => {
    if (availableTeachers.length > 0) {
      setSelectedTeacherId(availableTeachers[0].id);
    } else {
      setSelectedTeacherId('');
    }
  }, [availableTeachers, selectedCourseId]);

  const enrolledStudents = useMemo(() => {
    const enrolledIds = new Set(
      state.courseStudents
        .filter((cs) => cs.course_id === selectedCourseId)
        .map((cs) => cs.student_id),
    );
    return students
      .filter((s) => enrolledIds.has(s.id))
      .map((s) => ({
        ...s,
        progress: getCourseCompletionPercent(
          selectedCourseId,
          s.id,
          state.lessons,
          state.lessonProgress,
        ),
      }));
  }, [
    state.courseStudents,
    state.lessons,
    state.lessonProgress,
    students,
    selectedCourseId,
  ]);

  const unenrolledStudents = useMemo(() => {
    const enrolledIds = new Set(enrolledStudents.map((s) => s.id));
    const q = studentSearch.trim().toLowerCase();
    return students
      .filter((s) => !enrolledIds.has(s.id))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.education_level.toLowerCase().includes(q)
        );
      });
  }, [students, enrolledStudents, studentSearch]);

  useEffect(() => {
    setSelectedStudentIds([]);
  }, [selectedCourseId]);

  const handleAssignTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || selectedTeacherId === '') return;
    onAssignTeacher(selectedCourseId, Number(selectedTeacherId));
  };

  const toggleStudentSelection = (studentId: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId],
    );
  };

  const handleEnrollSelected = () => {
    if (!selectedCourseId || selectedStudentIds.length === 0) return;
    onEnrollStudents(selectedCourseId, selectedStudentIds);
    setSelectedStudentIds([]);
  };

  const toggleSelectAllUnenrolled = () => {
    const visibleIds = unenrolledStudents.map((s) => s.id);
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedStudentIds.includes(id));

    if (allSelected) {
      setSelectedStudentIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id)),
      );
    } else {
      setSelectedStudentIds((prev) =>
        Array.from(new Set([...prev, ...visibleIds])),
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          ربط أطراف العملية التعليمية
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          إدارة ارتباط المدرسين بالكورسات وتسجيل الطلاب في المسارات التدريبية
        </p>
      </div>

      {/* Course Selector + Workflow Sub-Tabs */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7 space-y-1.5">
            <label
              htmlFor="assignment-course-select"
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              اختر الكورس المستهدف
            </label>
            <select
              id="assignment-course-select"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
            >
              {state.courses.length === 0 ? (
                <option value={0}>لا توجد كورسات مسجلة</option>
              ) : (
                state.courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedCourse && (
            <div className="lg:col-span-5 flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-accent)]">
                <BookOpen className="w-3.5 h-3.5" />
                {selectedCategoryName}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selectedCourse.target_education_level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums-clean font-semibold text-[var(--text-primary)]">
                {assignedTeachers.length} مدرّس / {enrolledStudents.length} طالب
              </span>
            </div>
          )}
        </div>

        {/* Two Clean Workflow Tabs */}
        <div
          role="tablist"
          aria-label="أنواع الربط"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-app)] border border-[var(--border-color)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'teachers'}
            onClick={() => setSubTab('teachers')}
            className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'teachers'
                ? 'text-[var(--color-primary)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {subTab === 'teachers' && (
              <motion.span
                layoutId="assignments-subtab"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--primary-border)]"
                aria-hidden="true"
              />
            )}
            <UserCheck className="relative z-10 w-4 h-4" />
            <span className="relative z-10">تعيين مدرس لكورس</span>
            <span className="relative z-10 font-mono-code text-xs tabular-nums-clean">
              ({assignedTeachers.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'students'}
            onClick={() => setSubTab('students')}
            className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'students'
                ? 'text-[var(--color-accent)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {subTab === 'students' && (
              <motion.span
                layoutId="assignments-subtab"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--primary-border)]"
                aria-hidden="true"
              />
            )}
            <GraduationCap className="relative z-10 w-4 h-4" />
            <span className="relative z-10">تسجيل الطلاب في الكورسات</span>
            <span className="relative z-10 font-mono-code text-xs tabular-nums-clean">
              ({enrolledStudents.length})
            </span>
          </button>
        </div>
      </div>

      {!selectedCourse ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] py-12 text-center text-sm text-[var(--text-secondary)]">
          يرجى إنشاء كورس واحد على الأقل للبدء بربط المدرسين والطلاب.
        </div>
      ) : subTab === 'teachers' ? (
        <motion.div
          key="tab-teachers"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Assign Teacher Form */}
          <section className="lg:col-span-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--color-primary)] flex items-center justify-center">
                <Link2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  ربط مدرس بالكورس
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  اختر مدرساً لتعيينه مسؤولاً عن هذا الكورس
                </p>
              </div>
            </div>

            {availableTeachers.length === 0 ? (
              <div className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-secondary)]">
                تم ربط جميع المدرسين المتاحين بهذا الكورس، أو لا يوجد مدرسون
                إضافيون حالياً.
              </div>
            ) : (
              <form onSubmit={handleAssignTeacherSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="select-teacher"
                    className="block text-sm font-medium text-[var(--text-primary)]"
                  >
                    اختر المدرس
                  </label>
                  <select
                    id="select-teacher"
                    value={selectedTeacherId}
                    onChange={(e) =>
                      setSelectedTeacherId(
                        e.target.value ? Number(e.target.value) : '',
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    {availableTeachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name} — {teacher.education_level}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={selectedTeacherId === ''}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 disabled:opacity-50 transition-opacity cursor-pointer"
                  style={{ boxShadow: 'var(--glow-primary)' }}
                >
                  <Link2 className="w-4 h-4" />
                  <span>ربط المدرس</span>
                </button>
              </form>
            )}
          </section>

          {/* Assigned Teachers List */}
          <section className="lg:col-span-7 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                المدرسون المعينون حالياً
              </h3>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums-clean">
                {assignedTeachers.length} مدرّس
              </span>
            </div>

            {assignedTeachers.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-[var(--border-color)] text-sm text-[var(--text-secondary)]">
                لا يوجد مدرس معيّن لهذا الكورس حتى الآن.
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-color)]">
                {assignedTeachers.map((teacher) => (
                  <li
                    key={teacher.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {teacher.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="font-mono-code" dir="ltr">
                          {teacher.email}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{teacher.education_level}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setTeacherToRemove({
                          id: teacher.id,
                          name: teacher.name,
                        })
                      }
                      aria-label={`إلغاء تعيين ${teacher.name}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--color-danger)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-soft)] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>إزالة الارتباط</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </motion.div>
      ) : (
        <motion.div
          key="tab-students"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Multi-select Unenrolled Students Checklist */}
          <section className="lg:col-span-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  إضافة طلاب إلى الكورس
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  حدد طالباً أو أكثر ثم اضغط على تسجيل الطلاب
                </p>
              </div>
              {unenrolledStudents.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAllUnenrolled}
                  className="text-xs font-semibold text-[var(--color-primary)] hover:underline whitespace-nowrap cursor-pointer"
                >
                  {unenrolledStudents.every((s) =>
                    selectedStudentIds.includes(s.id),
                  )
                    ? 'إلغاء تحديد الكل'
                    : 'تحديد الكل'}
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-secondary)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="ابحث عن طالب بالاسم أو المستوى..."
                aria-label="البحث عن طالب للتسجيل"
                className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            {unenrolledStudents.length === 0 ? (
              <div className="py-8 text-center rounded-xl border border-dashed border-[var(--border-color)] text-sm text-[var(--text-secondary)]">
                {studentSearch
                  ? 'لا توجد نتائج مطابقة لبحثك'
                  : 'جميع الطلاب مسجلون بالفعل في هذا الكورس.'}
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-color)] rounded-xl border border-[var(--border-color)] bg-[var(--bg-app)]">
                {unenrolledStudents.map((student) => {
                  const checked = selectedStudentIds.includes(student.id);
                  return (
                    <label
                      key={student.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[var(--primary-soft)]'
                          : 'hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStudentSelection(student.id)}
                          className="sr-only"
                        />
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)] truncate">
                            {student.education_level}
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-mono-code text-[var(--text-secondary)] hidden sm:inline"
                        dir="ltr"
                      >
                        {student.email}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={handleEnrollSelected}
              disabled={selectedStudentIds.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--color-on-brand)] brand-gradient-bg hover:opacity-95 disabled:opacity-45 transition-opacity cursor-pointer"
              style={{ boxShadow: 'var(--glow-primary)' }}
            >
              <UserPlus className="w-4 h-4" />
              <span>
                تسجيل الطلاب المحددين ({selectedStudentIds.length})
              </span>
            </button>
          </section>

          {/* Enrolled Students List */}
          <section className="lg:col-span-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                الطلاب المسجلون في الكورس
              </h3>
              <span className="text-xs font-semibold text-[var(--color-success)] tabular-nums-clean">
                {enrolledStudents.length} طالب مسجّل
              </span>
            </div>

            {enrolledStudents.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-[var(--border-color)] text-sm text-[var(--text-secondary)]">
                لم يتم تسجيل أي طالب في هذا الكورس بعد.
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-color)]">
                {enrolledStudents.map((student) => (
                  <li
                    key={student.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                          {student.name}
                        </p>
                        <span className="text-xs font-mono-code text-[var(--color-accent)] tabular-nums-clean shrink-0">
                          إنجاز {student.progress}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] truncate">
                        {student.education_level}
                      </p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg-app)] border border-[var(--border-color)] overflow-hidden">
                        <div
                          className="h-full rounded-full brand-progress-bg"
                          style={{ width: `${student.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setStudentToUnenroll({
                            id: student.id,
                            name: student.name,
                          })
                        }
                        aria-label={`إلغاء تسجيل ${student.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--color-danger)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-soft)] transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>إلغاء التسجيل</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </motion.div>
      )}

      {/* Confirm removing a teacher */}
      <ConfirmDeleteModal
        isOpen={teacherToRemove !== null}
        onClose={() => setTeacherToRemove(null)}
        onConfirm={() => {
          if (selectedCourse && teacherToRemove) {
            onRemoveTeacher(selectedCourse.id, teacherToRemove.id);
          }
          setTeacherToRemove(null);
        }}
        title="إزالة ارتباط المدرس"
        message={
          teacherToRemove
            ? `هل أنت متأكد من إزالة ارتباط المدرس ${teacherToRemove.name} عن كورس ${
                selectedCourse?.title ?? ''
              }؟`
            : ''
        }
        confirmLabel="إزالة الارتباط"
      />

      {/* Confirm unenrolling a student */}
      <ConfirmDeleteModal
        isOpen={studentToUnenroll !== null}
        onClose={() => setStudentToUnenroll(null)}
        onConfirm={() => {
          if (selectedCourse && studentToUnenroll) {
            onUnenrollStudent(selectedCourse.id, studentToUnenroll.id);
          }
          setStudentToUnenroll(null);
        }}
        title="إلغاء تسجيل الطالب"
        message={
          studentToUnenroll
            ? `هل أنت متأكد من إلغاء تسجيل الطالب ${studentToUnenroll.name} من كورس ${
                selectedCourse?.title ?? ''
              }؟ سيتم حذف سجل تقدّمه في هذا الكورس أيضاً.`
            : ''
        }
        confirmLabel="إلغاء التسجيل"
      />

    </div>
  );
};
