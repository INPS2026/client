import { Role } from './mock-data';

export const ROLES = [
  'ADMIN',
  'BURSARY',
  'CLASS_TEACHER',
  'HEAD_TEACHER',
  'STOREKEEPER',
  'SUBJECT_TEACHER',
  'SUPPORT',
] as const;

export const TEACHER_ROLES = ['CLASS_TEACHER', 'SUBJECT_TEACHER'] as const;

export const GENDERS = ['MALE', 'FEMALE'] as const;
