import { ApiResponse } from '@/types/api';
import { Class, Section } from './class';
import { TermEnum } from '@/lib/constants';

export type Enrollment = {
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

export interface CreateEnrollmentPayload extends Omit<Enrollment, 'id'> {}
export interface UpdateEnrollmentPayload extends Omit<Enrollment, 'id'> {}

export type CreateEnrollmentResponse = ApiResponse<Enrollment>;
