export const ROLES = [
  'ADMIN',
  'BURSARY',
  'CLASS_TEACHER',
  'HEAD_TEACHER',
  'STOREKEEPER',
  'SUBJECT_TEACHER',
  'SUPPORT',
] as const;
export type Role = (typeof ROLES)[number];

export const TEACHER_ROLES = ['CLASS_TEACHER', 'SUBJECT_TEACHER'] as const;
export type TeacherRole = (typeof TEACHER_ROLES)[number];

export const GENDERS = ['MALE', 'FEMALE'] as const;
export type Gender = (typeof GENDERS)[number];

export const TERM_ENUMS = ['FIRST_TERM', 'SECOND_TERM', 'THIRD_TERM'] as const;
export type TermEnum = (typeof TERM_ENUMS)[number];

export const LEVELS = [
  'DAYCARE',
  'PRENURSERY',
  'NURSERY_1',
  'NURSERY_2',
  'NURSERY_3',
  'PRIMARY_1',
  'PRIMARY_2',
  'PRIMARY_3',
  'PRIMARY_4',
  'PRIMARY_5',
  'PRIMARY_6',
] as const;
export type Level = (typeof LEVELS)[number];

export const STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type Status = (typeof STATUSES)[number];

export const DAYS_OF_WEEK = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];
