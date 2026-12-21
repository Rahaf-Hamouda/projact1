import { PlatformState } from '../types';

export const EDUCATION_LEVELS: string[] = [
  'السنة الأولى - هندسة معلوماتية',
  'السنة الثانية - معلوماتية',
  'السنة الثالثة - هندسة برمجيات',
  'السنة الرابعة - ذكاء اصطناعي',
  'السنة الخامسة - شبكات ونظم',
  'دبلوم تقاني حاسوب',
  'خريج جامعي',
  'ماجستير علوم حاسوب',
];

// The dashboard starts with empty data. The admin adds accounts, categories,
// and courses, and everything is saved in the browser (localStorage).
export const INITIAL_PLATFORM_STATE: PlatformState = {
  users: [],
  categories: [],
  courses: [],
  courseTeachers: [],
  courseStudents: [],
  lessons: [],
  lessonProgress: [],
  activities: [],
};
