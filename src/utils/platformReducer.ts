import { Category, Course, PlatformState, User } from '../types';
import {
  applyUserUpdate,
  assignTeacherToCourse,
  cascadeDeleteCourse,
  cascadeDeleteUser,
  enrollStudentsInCourse,
  prependActivity,
  removeStudentCourseProgress,
  removeTeacherFromCourse,
  unenrollStudentFromCourse,
  UserFormInput,
} from './platformLogic';

export interface CourseInput {
  title: string;
  category_id: number;
  target_education_level: string;
}

export type PlatformAction =
  | { type: 'ADD_USER'; user: User }
  | { type: 'UPDATE_USER'; userId: number; input: UserFormInput }
  | { type: 'DELETE_USER'; user: User }
  | { type: 'ADD_CATEGORY'; category: Category }
  | { type: 'UPDATE_CATEGORY'; categoryId: number; name: string }
  | { type: 'DELETE_CATEGORY'; category: Category }
  | { type: 'ADD_COURSE'; course: Course }
  | { type: 'UPDATE_COURSE'; courseId: number; input: CourseInput }
  | { type: 'DELETE_COURSE'; course: Course }
  | { type: 'ASSIGN_TEACHER'; courseId: number; teacherId: number }
  | { type: 'REMOVE_TEACHER'; courseId: number; teacherId: number }
  | { type: 'ENROLL_STUDENTS'; courseId: number; studentIds: number[] }
  | { type: 'UNENROLL_STUDENT'; courseId: number; studentId: number };

export function platformReducer(
  state: PlatformState,
  action: PlatformAction,
): PlatformState {
  switch (action.type) {
    case 'ADD_USER': {
      const roleLabel =
        action.user.role === 'teacher' ? 'المدرّس' : 'الطالب';
      return {
        ...state,
        users: [action.user, ...state.users],
        activities: prependActivity(
          state.activities,
          'user',
          `تم إضافة ${roleLabel} ${action.user.name} (${action.user.education_level})`,
        ),
      };
    }

    case 'UPDATE_USER': {
      const { next, roleChanged } = applyUserUpdate(
        state,
        action.userId,
        action.input,
      );
      return {
        ...next,
        activities: prependActivity(
          state.activities,
          'user',
          `تم تحديث بيانات المستخدم ${action.input.name.trim()}${
            roleChanged ? ' وتغيير دوره وإزالة ارتباطاته السابقة' : ''
          }`,
        ),
      };
    }

    case 'DELETE_USER': {
      const cleaned = cascadeDeleteUser(state, action.user.id);
      return {
        ...cleaned,
        activities: prependActivity(
          state.activities,
          'delete',
          `تم حذف حساب ${action.user.name}`,
        ),
      };
    }

    case 'ADD_CATEGORY':
      return {
        ...state,
        categories: [...state.categories, action.category],
        activities: prependActivity(
          state.activities,
          'category',
          `تم إنشاء تصنيف برمجي جديد: ${action.category.name}`,
        ),
      };

    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.categoryId
            ? { ...c, name: action.name, updated_at: new Date().toISOString() }
            : c,
        ),
        activities: prependActivity(
          state.activities,
          'category',
          `تم تعديل اسم التصنيف إلى: ${action.name}`,
        ),
      };

    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter(
          (c) => c.id !== action.category.id,
        ),
        activities: prependActivity(
          state.activities,
          'delete',
          `تم حذف تصنيف ${action.category.name}`,
        ),
      };

    case 'ADD_COURSE':
      return {
        ...state,
        courses: [action.course, ...state.courses],
        activities: prependActivity(
          state.activities,
          'course',
          `تم إضافة كورس جديد: ${action.course.title}`,
        ),
      };

    case 'UPDATE_COURSE':
      return {
        ...state,
        courses: state.courses.map((c) =>
          c.id === action.courseId
            ? { ...c, ...action.input, updated_at: new Date().toISOString() }
            : c,
        ),
        activities: prependActivity(
          state.activities,
          'course',
          `تم تعديل بيانات كورس ${action.input.title}`,
        ),
      };

    case 'DELETE_COURSE': {
      const cleaned = cascadeDeleteCourse(state, action.course.id);
      return {
        ...cleaned,
        activities: prependActivity(
          state.activities,
          'delete',
          `تم حذف كورس ${action.course.title}`,
        ),
      };
    }

    case 'ASSIGN_TEACHER': {
      const course = state.courses.find((c) => c.id === action.courseId);
      const teacher = state.users.find((u) => u.id === action.teacherId);
      const { next, added } = assignTeacherToCourse(
        state.courseTeachers,
        action.courseId,
        action.teacherId,
      );
      if (!added || !course || !teacher) return state;
      return {
        ...state,
        courseTeachers: next,
        activities: prependActivity(
          state.activities,
          'link_teacher',
          `تم تعيين ${teacher.name} مدرساً لكورس ${course.title}`,
        ),
      };
    }

    case 'REMOVE_TEACHER': {
      const course = state.courses.find((c) => c.id === action.courseId);
      const teacher = state.users.find((u) => u.id === action.teacherId);
      return {
        ...state,
        courseTeachers: removeTeacherFromCourse(
          state.courseTeachers,
          action.courseId,
          action.teacherId,
        ),
        activities: prependActivity(
          state.activities,
          'delete',
          `تم إلغاء تعيين ${teacher?.name ?? 'المدرس'} من كورس ${
            course?.title ?? ''
          }`,
        ),
      };
    }

    case 'ENROLL_STUDENTS': {
      const course = state.courses.find((c) => c.id === action.courseId);
      if (!course || action.studentIds.length === 0) return state;

      const alreadyEnrolled = new Set(
        state.courseStudents
          .filter((cs) => cs.course_id === action.courseId)
          .map((cs) => cs.student_id),
      );
      const newlyAddedIds = action.studentIds.filter(
        (id) => !alreadyEnrolled.has(id),
      );
      const { next, addedCount } = enrollStudentsInCourse(
        state.courseStudents,
        action.courseId,
        action.studentIds,
      );
      if (addedCount === 0) return state;

      const message =
        addedCount === 1
          ? `تم تسجيل الطالب ${
              state.users.find((u) => u.id === newlyAddedIds[0])?.name ?? ''
            } في كورس ${course.title}`
          : `تم تسجيل ${addedCount} طلاب في كورس ${course.title}`;

      return {
        ...state,
        courseStudents: next,
        activities: prependActivity(state.activities, 'link_student', message),
      };
    }

    case 'UNENROLL_STUDENT': {
      const course = state.courses.find((c) => c.id === action.courseId);
      const student = state.users.find((u) => u.id === action.studentId);
      return {
        ...state,
        courseStudents: unenrollStudentFromCourse(
          state.courseStudents,
          action.courseId,
          action.studentId,
        ),
        lessonProgress: removeStudentCourseProgress(
          state.lessonProgress,
          state.lessons,
          action.courseId,
          action.studentId,
        ),
        activities: prependActivity(
          state.activities,
          'delete',
          `تم إلغاء تسجيل ${student?.name ?? 'الطالب'} من كورس ${
            course?.title ?? ''
          }`,
        ),
      };
    }

    default:
      return state;
  }
}
