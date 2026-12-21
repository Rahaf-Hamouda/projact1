import test from 'node:test';
import assert from 'node:assert/strict';
import { EDUCATION_LEVELS } from '../data/initialData';
import {
  applyUserUpdate,
  assignTeacherToCourse,
  canDeleteCategory,
  cascadeDeleteCourse,
  cascadeDeleteUser,
  computeDashboardStats,
  enrollStudentsInCourse,
  getCourseCompletionPercent,
  removeTeacherFromCourse,
  unenrollStudentFromCourse,
  validateCategoryInput,
  validateCourseInput,
  validateUserInput,
} from './platformLogic';
import { platformReducer } from './platformReducer';
import { TEST_PLATFORM_STATE } from './platformTestData';

const INITIAL_PLATFORM_STATE = TEST_PLATFORM_STATE;

test('computeDashboardStats computes counts and completion from lessons and lesson_progress', () => {
  const stats = computeDashboardStats(INITIAL_PLATFORM_STATE);
  assert.equal(stats.totalStudents, 8);
  assert.equal(stats.totalTeachers, 4);
  assert.equal(stats.totalCourses, 7);
  assert.equal(stats.totalCategories, 5);
  assert.equal(stats.totalEnrollments, 16);
  assert.equal(stats.averageCompletion, 75);
  assert.equal(stats.categoryBreakdown.length, 5);
  // Category 1 has 2 courses: 101 (80, 100, 60) and 102 (75, 50)
  assert.equal(stats.categoryBreakdown[0].averageCompletion, 73);
});

test('getCourseCompletionPercent calculates watched lessons over course lessons', () => {
  const { lessons, lessonProgress } = INITIAL_PLATFORM_STATE;
  // Student 6 watched all 5 lessons of course 101
  assert.equal(getCourseCompletionPercent(101, 6, lessons, lessonProgress), 100);
  // Student 8 watched 4 of 5 lessons of course 101
  assert.equal(getCourseCompletionPercent(101, 8, lessons, lessonProgress), 80);
  // No lessons in the course gives 0
  assert.equal(getCourseCompletionPercent(999, 6, lessons, lessonProgress), 0);
  // A student with no progress gives 0
  assert.equal(getCourseCompletionPercent(101, 13, lessons, lessonProgress), 0);
});

test('mock education levels and course target levels fit varchar(30)', () => {
  for (const level of EDUCATION_LEVELS) {
    assert.ok(level.length <= 30, `education level too long: ${level}`);
  }
  for (const user of INITIAL_PLATFORM_STATE.users) {
    assert.ok(
      user.education_level.length <= 30,
      `user education level too long: ${user.education_level}`,
    );
  }
  for (const course of INITIAL_PLATFORM_STATE.courses) {
    assert.ok(
      course.target_education_level.length <= 30,
      `course target level too long: ${course.target_education_level}`,
    );
  }
});

test('validateUserInput rejects empty or duplicate email and accepts valid input', () => {
  const invalid = validateUserInput(
    {
      name: '',
      email: 'tariq.hassan@damascus-univ.sy',
      password: '123',
      role: 'student',
      education_level: '',
    },
    INITIAL_PLATFORM_STATE.users,
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.education_level);

  const validCreate = validateUserInput(
    {
      name: 'زيدون العلي',
      email: 'zaidoun@student.sy',
      password: 'secure_password',
      role: 'student',
      education_level: 'السنة الثانية - معلوماتية',
    },
    INITIAL_PLATFORM_STATE.users,
  );
  assert.equal(validCreate.valid, true);

  const validEditNoPassword = validateUserInput(
    {
      name: 'د. طارق الحسن',
      email: 'tariq.hassan@damascus-univ.sy',
      password: '',
      role: 'teacher',
      education_level: 'ماجستير علوم حاسوب',
    },
    INITIAL_PLATFORM_STATE.users,
    2,
  );
  assert.equal(validEditNoPassword.valid, true);
});

test('validation enforces the ERD varchar limits for education level and category name', () => {
  const tooLongLevel = 'ا'.repeat(31);
  const maxLevel = 'ا'.repeat(30);

  for (const educationLevel of [tooLongLevel, maxLevel]) {
    const userResult = validateUserInput(
      {
        name: 'زيدون العلي',
        email: 'zaidoun@student.sy',
        password: 'secure_password',
        role: 'student',
        education_level: educationLevel,
      },
      INITIAL_PLATFORM_STATE.users,
    );
    assert.equal(userResult.valid, educationLevel.length <= 30);
    if (educationLevel.length > 30) {
      assert.ok(userResult.errors.education_level);
    }

    const courseResult = validateCourseInput(
      { title: 'كورس تجريبي', category_id: 1, target_education_level: educationLevel },
      INITIAL_PLATFORM_STATE.categories,
    );
    assert.equal(courseResult.valid, educationLevel.length <= 30);
    if (educationLevel.length > 30) {
      assert.ok(courseResult.errors.target_education_level);
    }
  }

  const tooLongName = 'ا'.repeat(101);
  const maxName = 'ا'.repeat(100);

  const createRejected = validateCategoryInput(
    tooLongName,
    INITIAL_PLATFORM_STATE.categories,
  );
  assert.equal(createRejected.valid, false);
  assert.ok(createRejected.errors.name);

  const editRejected = validateCategoryInput(
    tooLongName,
    INITIAL_PLATFORM_STATE.categories,
    1,
  );
  assert.equal(editRejected.valid, false);
  assert.ok(editRejected.errors.name);

  const maxNameAccepted = validateCategoryInput(
    maxName,
    INITIAL_PLATFORM_STATE.categories,
  );
  assert.equal(maxNameAccepted.valid, true);
});

test('canDeleteCategory blocks deletion when linked courses exist', () => {
  const blocked = canDeleteCategory(1, INITIAL_PLATFORM_STATE.courses);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.linkedCoursesCount, 2);

  const allowed = canDeleteCategory(999, INITIAL_PLATFORM_STATE.courses);
  assert.equal(allowed.allowed, true);
  assert.equal(allowed.linkedCoursesCount, 0);
});

test('validateCategoryInput and validateCourseInput validate properly', () => {
  const dupCat = validateCategoryInput(
    'تطوير الويب',
    INITIAL_PLATFORM_STATE.categories,
  );
  assert.equal(dupCat.valid, false);

  const badCourse = validateCourseInput(
    { title: '', category_id: '', target_education_level: '' },
    INITIAL_PLATFORM_STATE.categories,
  );
  assert.equal(badCourse.valid, false);
  assert.ok(badCourse.errors.title);
  assert.ok(badCourse.errors.category_id);
  assert.ok(badCourse.errors.target_education_level);
});

test('teacher assignment and student enrollment prevent duplicates and support removal', () => {
  const dupTeacher = assignTeacherToCourse(
    INITIAL_PLATFORM_STATE.courseTeachers,
    101,
    2,
  );
  assert.equal(dupTeacher.added, false);

  const newTeacher = assignTeacherToCourse(
    INITIAL_PLATFORM_STATE.courseTeachers,
    101,
    5,
  );
  assert.equal(newTeacher.added, true);
  assert.equal(
    newTeacher.next.filter((ct) => ct.course_id === 101).length,
    2,
  );

  const afterRemoveTeacher = removeTeacherFromCourse(newTeacher.next, 101, 5);
  assert.equal(
    afterRemoveTeacher.filter((ct) => ct.course_id === 101).length,
    1,
  );

  const enrollRes = enrollStudentsInCourse(
    INITIAL_PLATFORM_STATE.courseStudents,
    101,
    [6, 7, 9],
  );
  assert.equal(enrollRes.addedCount, 2); // student 6 already enrolled in 101

  const afterUnenroll = unenrollStudentFromCourse(enrollRes.next, 101, 9);
  assert.equal(
    afterUnenroll.some((cs) => cs.course_id === 101 && cs.student_id === 9),
    false,
  );
});

test('applyUserUpdate keeps links when role is unchanged and removes them when role changes', () => {
  const unchanged = applyUserUpdate(INITIAL_PLATFORM_STATE, 2, {
    name: 'د. طارق الحسن',
    email: 'tariq.hassan@damascus-univ.sy',
    password: '',
    role: 'teacher',
    education_level: 'ماجستير علوم حاسوب',
  });
  assert.equal(unchanged.roleChanged, false);
  assert.equal(
    unchanged.next.courseTeachers.filter((ct) => ct.teacher_id === 2).length,
    2,
  );
  // An empty password must keep the old one
  assert.equal(
    unchanged.next.users.find((u) => u.id === 2)?.password,
    'hashed_teacher_1',
  );

  const changed = applyUserUpdate(INITIAL_PLATFORM_STATE, 2, {
    name: 'د. طارق الحسن',
    email: 'tariq.hassan@damascus-univ.sy',
    password: 'new_password',
    role: 'student',
    education_level: 'ماجستير علوم حاسوب',
  });
  assert.equal(changed.roleChanged, true);
  assert.equal(
    changed.next.courseTeachers.some((ct) => ct.teacher_id === 2),
    false,
  );
  assert.equal(changed.next.users.find((u) => u.id === 2)?.role, 'student');
  assert.equal(
    changed.next.users.find((u) => u.id === 2)?.password,
    'new_password',
  );
});

test('enrolling and unenrolling students keeps course_student as course_id and student_id only', () => {
  const enrolled = enrollStudentsInCourse(
    INITIAL_PLATFORM_STATE.courseStudents,
    101,
    [9],
  );
  assert.equal(enrolled.addedCount, 1);
  assert.deepEqual(enrolled.next[enrolled.next.length - 1], {
    course_id: 101,
    student_id: 9,
  });
});

test('unenroll removes the student links and their lesson progress in that course only', () => {
  const next = platformReducer(INITIAL_PLATFORM_STATE, {
    type: 'UNENROLL_STUDENT',
    courseId: 101,
    studentId: 6,
  });
  const course101LessonIds = new Set(
    INITIAL_PLATFORM_STATE.lessons
      .filter((l) => l.course_id === 101)
      .map((l) => l.id),
  );
  assert.equal(
    next.courseStudents.some(
      (cs) => cs.course_id === 101 && cs.student_id === 6,
    ),
    false,
  );
  assert.equal(
    next.lessonProgress.some(
      (lp) => lp.user_id === 6 && course101LessonIds.has(lp.lesson_id),
    ),
    false,
  );
  // Progress in other courses stays
  assert.ok(
    next.lessonProgress.some((lp) => lp.user_id === 6 && lp.lesson_id === 6),
  );
  assert.equal(
    next.activities.length,
    INITIAL_PLATFORM_STATE.activities.length + 1,
  );
});

test('platformReducer adds an activity on category add', () => {
  const now = '2026-12-01T10:00:00Z';
  const withCategory = platformReducer(INITIAL_PLATFORM_STATE, {
    type: 'ADD_CATEGORY',
    category: { id: 6, name: 'تصنيف تجريبي', created_at: now, updated_at: now },
  });
  assert.equal(withCategory.categories.length, 6);
  assert.equal(
    withCategory.activities.length,
    INITIAL_PLATFORM_STATE.activities.length + 1,
  );
});

test('cascadeDeleteUser and cascadeDeleteCourse clean up links, lessons and lesson progress', () => {
  const withoutTeacher = cascadeDeleteUser(INITIAL_PLATFORM_STATE, 2);
  assert.equal(
    withoutTeacher.courseTeachers.some((ct) => ct.teacher_id === 2),
    false,
  );

  const withoutStudent = cascadeDeleteUser(INITIAL_PLATFORM_STATE, 6);
  assert.equal(
    withoutStudent.courseStudents.some((cs) => cs.student_id === 6),
    false,
  );
  assert.equal(
    withoutStudent.lessonProgress.some((lp) => lp.user_id === 6),
    false,
  );

  const withoutCourse = cascadeDeleteCourse(INITIAL_PLATFORM_STATE, 101);
  assert.equal(
    withoutCourse.courseTeachers.some((ct) => ct.course_id === 101),
    false,
  );
  assert.equal(
    withoutCourse.courseStudents.some((cs) => cs.course_id === 101),
    false,
  );
  assert.equal(
    withoutCourse.lessons.some((l) => l.course_id === 101),
    false,
  );
  assert.equal(
    withoutCourse.lessonProgress.some((lp) => lp.lesson_id <= 5),
    false,
  );
  // Lessons and progress of other courses stay
  assert.equal(withoutCourse.lessons.length, INITIAL_PLATFORM_STATE.lessons.length - 5);
  assert.ok(withoutCourse.lessonProgress.some((lp) => lp.lesson_id === 6));
});
