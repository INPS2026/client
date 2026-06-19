import { ApiResponse } from '@/types/api';
import { Class, Section } from './class';
import { TermEnum } from '@/lib/constants';

export type Enrollment = {
  id: string;
  classId: string;
  sectionId: string;
  academicYear: string;
  term: TermEnum;
  status: string;
  transferredAt: string;
  previousSectionId: string;
  transferCount: number;
  createdAt: string;
  updatedAt: string;
  class: Class;
  section: Section;
};

export type CreateEnrollmentPayload = Pick<
  Enrollment,
  'sectionId' | 'term' | 'classId' | 'academicYear'
>;
export type UpdateEnrollmentPayload = Pick<
  Enrollment,
  'sectionId' | 'term' | 'classId' | 'academicYear'
>;

export type CreateEnrollmentResponse = ApiResponse<Enrollment>;
