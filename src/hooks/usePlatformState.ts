import { useCallback, useEffect, useReducer } from 'react';
import { INITIAL_PLATFORM_STATE } from '../data/initialData';
import { Category, Course, PlatformState, ToastType, User } from '../types';
import {
  assignTeacherToCourse,
  enrollStudentsInCourse,
  getNextNumericId,
  UserFormInput,
} from '../utils/platformLogic';
import { CourseInput, platformReducer } from '../utils/platformReducer';

const STORAGE_STATE_KEY = 'stepcode_admin_state_v2';

function loadInitialState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return INITIAL_PLATFORM_STATE;
    const parsed = JSON.parse(raw) as PlatformState;
    if (
      Array.isArray(parsed.users) &&
      Array.isArray(parsed.categories) &&
      Array.isArray(parsed.courses) &&
      Array.isArray(parsed.courseTeachers) &&
      Array.isArray(parsed.courseStudents) &&
      Array.isArray(parsed.lessons) &&
      Array.isArray(parsed.lessonProgress) &&
      Array.isArray(parsed.activities)
    ) {
      return parsed;
    }
    return INITIAL_PLATFORM_STATE;
  } catch {
    return INITIAL_PLATFORM_STATE;
  }
}

type ShowToast = (type: ToastType, message: string) => void;

export function usePlatformState(showToast: ShowToast) {
  const [state, dispatch] = useReducer(
    platformReducer,
    undefined,
    loadInitialState,
  );

  // Persist platform data in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Users Handlers
  const handleAddUser = useCallback(
    (input: UserFormInput) => {
      const now = new Date().toISOString();
      const newUser: User = {
        id: getNextNumericId(state.users),
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password.trim(),
        role: input.role,
        education_level: input.education_level,
        created_at: now,
        updated_at: now,
      };
      dispatch({ type: 'ADD_USER', user: newUser });
      showToast('success', 'تم إضافة المستخدم بنجاح');
    },
    [state.users, showToast],
  );

  const handleUpdateUser = useCallback(
    (userId: number, input: UserFormInput) => {
      dispatch({ type: 'UPDATE_USER', userId, input });
      showToast('success', 'تم تحديث بيانات المستخدم بنجاح');
    },
    [showToast],
  );

  const handleDeleteUser = useCallback(
    (user: User) => {
      dispatch({ type: 'DELETE_USER', user });
      showToast('danger', `تم حذف ${user.name}`);
    },
    [showToast],
  );

  // Categories Handlers
  const handleAddCategory = useCallback(
    (name: string) => {
      const now = new Date().toISOString();
      const newCategory: Category = {
        id: getNextNumericId(state.categories),
        name,
        created_at: now,
        updated_at: now,
      };
      dispatch({ type: 'ADD_CATEGORY', category: newCategory });
      showToast('success', 'تم إضافة التصنيف بنجاح');
    },
    [state.categories, showToast],
  );

  const handleUpdateCategory = useCallback(
    (categoryId: number, name: string) => {
      dispatch({ type: 'UPDATE_CATEGORY', categoryId, name });
      showToast('success', 'تم تحديث التصنيف بنجاح');
    },
    [showToast],
  );

  const handleDeleteCategory = useCallback(
    (category: Category) => {
      dispatch({ type: 'DELETE_CATEGORY', category });
      showToast('danger', 'تم حذف التصنيف');
    },
    [showToast],
  );

  // Courses Handlers
  const handleAddCourse = useCallback(
    (input: CourseInput) => {
      const now = new Date().toISOString();
      const newCourse: Course = {
        id: getNextNumericId(state.courses),
        title: input.title,
        category_id: input.category_id,
        target_education_level: input.target_education_level,
        created_at: now,
        updated_at: now,
      };
      dispatch({ type: 'ADD_COURSE', course: newCourse });
      showToast('success', 'تم إضافة الكورس بنجاح');
    },
    [state.courses, showToast],
  );

  const handleUpdateCourse = useCallback(
    (courseId: number, input: CourseInput) => {
      dispatch({ type: 'UPDATE_COURSE', courseId, input });
      showToast('success', 'تم تحديث بيانات الكورس بنجاح');
    },
    [showToast],
  );

  const handleDeleteCourse = useCallback(
    (course: Course) => {
      dispatch({ type: 'DELETE_COURSE', course });
      showToast('danger', 'تم حذف الكورس');
    },
    [showToast],
  );

  // Assignments & Linking Handlers
  const handleAssignTeacher = useCallback(
    (courseId: number, teacherId: number) => {
      const course = state.courses.find((c) => c.id === courseId);
      const teacher = state.users.find((u) => u.id === teacherId);
      if (!course || !teacher) return;

      const { added } = assignTeacherToCourse(
        state.courseTeachers,
        courseId,
        teacherId,
      );
      if (!added) {
        showToast('warning', `المدرس ${teacher.name} مرتبط بهذا الكورس مسبقاً`);
        return;
      }

      dispatch({ type: 'ASSIGN_TEACHER', courseId, teacherId });
      showToast('success', `تم ربط المدرس ${teacher.name} بالكورس`);
    },
    [state.courses, state.users, state.courseTeachers, showToast],
  );

  const handleRemoveTeacher = useCallback(
    (courseId: number, teacherId: number) => {
      dispatch({ type: 'REMOVE_TEACHER', courseId, teacherId });
      showToast('info', 'تم إزالة ارتباط المدرس بالكورس');
    },
    [showToast],
  );

  const handleEnrollStudents = useCallback(
    (courseId: number, studentIds: number[]) => {
      const course = state.courses.find((c) => c.id === courseId);
      if (!course || studentIds.length === 0) return;

      const alreadyEnrolled = new Set(
        state.courseStudents
          .filter((cs) => cs.course_id === courseId)
          .map((cs) => cs.student_id),
      );
      const newlyAddedIds = studentIds.filter(
        (id) => !alreadyEnrolled.has(id),
      );
      const { addedCount } = enrollStudentsInCourse(
        state.courseStudents,
        courseId,
        studentIds,
      );

      if (addedCount === 0) {
        showToast('info', 'الطلاب المحددون مسجلون في هذا الكورس مسبقاً');
        return;
      }

      dispatch({ type: 'ENROLL_STUDENTS', courseId, studentIds });

      if (addedCount === 1) {
        const studentName =
          state.users.find((u) => u.id === newlyAddedIds[0])?.name ?? '';
        showToast('success', `تم تسجيل الطالب ${studentName} في الكورس بنجاح`);
      } else {
        showToast(
          'success',
          `تم تسجيل ${addedCount} طلاب في الكورس بنجاح`,
        );
      }
    },
    [state.courses, state.users, state.courseStudents, showToast],
  );

  const handleUnenrollStudent = useCallback(
    (courseId: number, studentId: number) => {
      dispatch({ type: 'UNENROLL_STUDENT', courseId, studentId });
      showToast('info', 'تم إلغاء تسجيل الطالب من الكورس');
    },
    [showToast],
  );

  return {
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
  };
}
