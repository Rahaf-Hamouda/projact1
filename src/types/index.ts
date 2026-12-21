export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  education_level: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: number;
  title: string;
  category_id: number;
  target_education_level: string;
  created_at: string;
  updated_at: string;
}

export interface CourseTeacher {
  course_id: number;
  teacher_id: number;
}

export interface CourseStudent {
  course_id: number;
  student_id: number;
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  body: string;
  video_url: string | null;
  code: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface LessonProgress {
  user_id: number;
  lesson_id: number;
  watched_at: string;
}

export type ActivityType =
  | 'user'
  | 'course'
  | 'category'
  | 'link_teacher'
  | 'link_student'
  | 'delete';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  message: string;
  timestamp: string;
}

export type ToastType = 'success' | 'warning' | 'danger' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

export type DashboardTab =
  | 'overview'
  | 'users'
  | 'categories'
  | 'courses'
  | 'assignments';

export interface PlatformState {
  users: User[];
  categories: Category[];
  courses: Course[];
  courseTeachers: CourseTeacher[];
  courseStudents: CourseStudent[];
  lessons: Lesson[];
  lessonProgress: LessonProgress[];
  activities: ActivityLog[];
}
