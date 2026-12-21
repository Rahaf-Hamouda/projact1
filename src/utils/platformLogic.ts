import {
  ActivityLog,
  ActivityType,
  Category,
  Course,
  CourseStudent,
  CourseTeacher,
  Lesson,
  LessonProgress,
  PlatformState,
  User,
  UserRole,
} from '../types';

export const MAX_EDUCATION_LEVEL_LENGTH = 30;
export const MAX_CATEGORY_NAME_LENGTH = 100;

export interface CategoryBreakdownItem {
  categoryId: number;
  categoryName: string;
  coursesCount: number;
  enrollmentsCount: number;
  averageCompletion: number;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalCategories: number;
  totalEnrollments: number;
  averageCompletion: number;
  categoryBreakdown: CategoryBreakdownItem[];
}

// Completion percentage = watched lessons / total lessons in the course.
export function getCourseCompletionPercent(
  courseId: number,
  studentId: number,
  lessons: Lesson[],
  lessonProgress: LessonProgress[],
): number {
  const courseLessonIds = new Set(
    lessons.filter((l) => l.course_id === courseId).map((l) => l.id),
  );
  if (courseLessonIds.size === 0) return 0;

  const watchedLessonIds = new Set(
    lessonProgress
      .filter(
        (lp) => lp.user_id === studentId && courseLessonIds.has(lp.lesson_id),
      )
      .map((lp) => lp.lesson_id),
  );

  return Math.round((watchedLessonIds.size / courseLessonIds.size) * 100);
}

export function computeDashboardStats(state: PlatformState): DashboardStats {
  const totalStudents = state.users.filter((u) => u.role === 'student').length;
  const totalTeachers = state.users.filter((u) => u.role === 'teacher').length;
  const totalCourses = state.courses.length;
  const totalCategories = state.categories.length;
  const totalEnrollments = state.courseStudents.length;

  const completionByEnrollment = state.courseStudents.map((cs) =>
    getCourseCompletionPercent(
      cs.course_id,
      cs.student_id,
      state.lessons,
      state.lessonProgress,
    ),
  );

  const averageCompletion =
    totalEnrollments > 0
      ? Math.round(
          completionByEnrollment.reduce((sum, value) => sum + value, 0) /
            totalEnrollments,
        )
      : 0;

  const categoryBreakdown: CategoryBreakdownItem[] = state.categories.map(
    (category) => {
      const categoryCourses = state.courses.filter(
        (c) => c.category_id === category.id,
      );
      const courseIds = new Set(categoryCourses.map((c) => c.id));
      const categoryEnrollments = state.courseStudents.filter((cs) =>
        courseIds.has(cs.course_id),
      );
      const catAvg =
        categoryEnrollments.length > 0
          ? Math.round(
              categoryEnrollments.reduce(
                (sum, cs) =>
                  sum +
                  getCourseCompletionPercent(
                    cs.course_id,
                    cs.student_id,
                    state.lessons,
                    state.lessonProgress,
                  ),
                0,
              ) / categoryEnrollments.length,
            )
          : 0;

      return {
        categoryId: category.id,
        categoryName: category.name,
        coursesCount: categoryCourses.length,
        enrollmentsCount: categoryEnrollments.length,
        averageCompletion: catAvg,
      };
    },
  );

  return {
    totalStudents,
    totalTeachers,
    totalCourses,
    totalCategories,
    totalEnrollments,
    averageCompletion,
    categoryBreakdown,
  };
}

export function getNextNumericId(items: Array<{ id: number }>): number {
  if (items.length === 0) return 1;
  return Math.max(...items.map((item) => item.id)) + 1;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export interface UserFormInput {
  name: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'teacher' | 'student'>;
  education_level: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateUserInput(
  input: UserFormInput,
  existingUsers: User[],
  editingUserId?: number,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.name.trim()) {
    errors.name = 'الاسم الكامل مطلوب';
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  if (!normalizedEmail) {
    errors.email = 'البريد الإلكتروني مطلوب';
  } else if (!isValidEmail(normalizedEmail)) {
    errors.email = 'صيغة البريد الإلكتروني غير صحيحة';
  } else {
    const duplicate = existingUsers.some(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.id !== editingUserId,
    );
    if (duplicate) {
      errors.email = 'هذا البريد الإلكتروني مسجل مسبقاً';
    }
  }

  if (editingUserId === undefined && !input.password.trim()) {
    errors.password = 'كلمة المرور مطلوبة عند إنشاء حساب جديد';
  } else if (input.password.trim() && input.password.trim().length < 6) {
    errors.password = 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل';
  }

  if (!input.education_level.trim()) {
    errors.education_level = 'المستوى التعليمي مطلوب';
  } else if (
    input.education_level.trim().length > MAX_EDUCATION_LEVEL_LENGTH
  ) {
    errors.education_level = `المستوى التعليمي يجب ألا يتجاوز ${MAX_EDUCATION_LEVEL_LENGTH} حرفاً`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateCategoryInput(
  name: string,
  existingCategories: Category[],
  editingCategoryId?: number,
): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmed = name.trim();

  if (!trimmed) {
    errors.name = 'اسم التصنيف مطلوب';
  } else if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) {
    errors.name = `اسم التصنيف يجب ألا يتجاوز ${MAX_CATEGORY_NAME_LENGTH} حرفاً`;
  } else if (
    existingCategories.some(
      (c) => c.name.trim() === trimmed && c.id !== editingCategoryId,
    )
  ) {
    errors.name = 'يوجد تصنيف بنفس الاسم مسبقاً';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function canDeleteCategory(
  categoryId: number,
  courses: Course[],
): { allowed: boolean; linkedCoursesCount: number } {
  const linkedCoursesCount = courses.filter(
    (c) => c.category_id === categoryId,
  ).length;
  return {
    allowed: linkedCoursesCount === 0,
    linkedCoursesCount,
  };
}

export interface CourseFormInput {
  title: string;
  category_id: number | '';
  target_education_level: string;
}

export function validateCourseInput(
  input: CourseFormInput,
  categories: Category[],
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) {
    errors.title = 'عنوان الكورس مطلوب';
  }

  if (
    input.category_id === '' ||
    !categories.some((c) => c.id === Number(input.category_id))
  ) {
    errors.category_id = 'يرجى اختيار تصنيف صحيح';
  }

  if (!input.target_education_level.trim()) {
    errors.target_education_level = 'المستوى التعليمي المستهدف مطلوب';
  } else if (
    input.target_education_level.trim().length > MAX_EDUCATION_LEVEL_LENGTH
  ) {
    errors.target_education_level = `المستوى التعليمي المستهدف يجب ألا يتجاوز ${MAX_EDUCATION_LEVEL_LENGTH} حرفاً`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function assignTeacherToCourse(
  courseTeachers: CourseTeacher[],
  courseId: number,
  teacherId: number,
): { next: CourseTeacher[]; added: boolean } {
  const exists = courseTeachers.some(
    (ct) => ct.course_id === courseId && ct.teacher_id === teacherId,
  );
  if (exists) {
    return { next: courseTeachers, added: false };
  }
  return {
    next: [...courseTeachers, { course_id: courseId, teacher_id: teacherId }],
    added: true,
  };
}

export function removeTeacherFromCourse(
  courseTeachers: CourseTeacher[],
  courseId: number,
  teacherId: number,
): CourseTeacher[] {
  return courseTeachers.filter(
    (ct) => !(ct.course_id === courseId && ct.teacher_id === teacherId),
  );
}

export function enrollStudentsInCourse(
  courseStudents: CourseStudent[],
  courseId: number,
  studentIds: number[],
): { next: CourseStudent[]; addedCount: number } {
  const existingForCourse = new Set(
    courseStudents
      .filter((cs) => cs.course_id === courseId)
      .map((cs) => cs.student_id),
  );

  const additions: CourseStudent[] = [];
  for (const studentId of studentIds) {
    if (!existingForCourse.has(studentId)) {
      existingForCourse.add(studentId);
      additions.push({
        course_id: courseId,
        student_id: studentId,
      });
    }
  }

  if (additions.length === 0) {
    return { next: courseStudents, addedCount: 0 };
  }

  return {
    next: [...courseStudents, ...additions],
    addedCount: additions.length,
  };
}

export function unenrollStudentFromCourse(
  courseStudents: CourseStudent[],
  courseId: number,
  studentId: number,
): CourseStudent[] {
  return courseStudents.filter(
    (cs) => !(cs.course_id === courseId && cs.student_id === studentId),
  );
}

export function cascadeDeleteUser(
  state: PlatformState,
  userId: number,
): PlatformState {
  return {
    ...state,
    users: state.users.filter((u) => u.id !== userId),
    courseTeachers: state.courseTeachers.filter(
      (ct) => ct.teacher_id !== userId,
    ),
    courseStudents: state.courseStudents.filter(
      (cs) => cs.student_id !== userId,
    ),
    lessonProgress: state.lessonProgress.filter(
      (lp) => lp.user_id !== userId,
    ),
  };
}

export function cascadeDeleteCourse(
  state: PlatformState,
  courseId: number,
): PlatformState {
  const remainingLessons = state.lessons.filter(
    (l) => l.course_id !== courseId,
  );
  const remainingLessonIds = new Set(remainingLessons.map((l) => l.id));
  return {
    ...state,
    courses: state.courses.filter((c) => c.id !== courseId),
    courseTeachers: state.courseTeachers.filter(
      (ct) => ct.course_id !== courseId,
    ),
    courseStudents: state.courseStudents.filter(
      (cs) => cs.course_id !== courseId,
    ),
    lessons: remainingLessons,
    lessonProgress: state.lessonProgress.filter((lp) =>
      remainingLessonIds.has(lp.lesson_id),
    ),
  };
}

export function removeStudentCourseProgress(
  lessonProgress: LessonProgress[],
  lessons: Lesson[],
  courseId: number,
  studentId: number,
): LessonProgress[] {
  const courseLessonIds = new Set(
    lessons.filter((l) => l.course_id === courseId).map((l) => l.id),
  );
  return lessonProgress.filter(
    (lp) =>
      !(lp.user_id === studentId && courseLessonIds.has(lp.lesson_id)),
  );
}

export interface UserUpdateResult {
  next: PlatformState;
  roleChanged: boolean;
}

export function applyUserUpdate(
  state: PlatformState,
  userId: number,
  input: UserFormInput,
): UserUpdateResult {
  const previousUser = state.users.find((u) => u.id === userId);
  const roleChanged =
    previousUser !== undefined && previousUser.role !== input.role;

  const users = state.users.map((u) =>
    u.id === userId
      ? {
          ...u,
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          password: input.password.trim()
            ? input.password.trim()
            : u.password,
          role: input.role,
          education_level: input.education_level,
          updated_at: new Date().toISOString(),
        }
      : u,
  );

  return {
    roleChanged,
    next: {
      ...state,
      users,
      // If the role changed, remove links that belong to the old role
      courseTeachers: roleChanged
        ? state.courseTeachers.filter((ct) => ct.teacher_id !== userId)
        : state.courseTeachers,
      courseStudents: roleChanged
        ? state.courseStudents.filter((cs) => cs.student_id !== userId)
        : state.courseStudents,
    },
  };
}

export function prependActivity(
  activities: ActivityLog[],
  type: ActivityType,
  message: string,
): ActivityLog[] {
  const entry: ActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    message,
    timestamp: 'الآن',
  };
  return [entry, ...activities].slice(0, 15);
}

export function getUserAssignedCourseIds(
  user: User,
  courseTeachers: CourseTeacher[],
  courseStudents: CourseStudent[],
): number[] {
  if (user.role === 'teacher') {
    return courseTeachers
      .filter((ct) => ct.teacher_id === user.id)
      .map((ct) => ct.course_id);
  }
  if (user.role === 'student') {
    return courseStudents
      .filter((cs) => cs.student_id === user.id)
      .map((cs) => cs.course_id);
  }
  return [];
}
