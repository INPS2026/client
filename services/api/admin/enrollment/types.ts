import { TermEnum } from '@/lib/constants';
import { ApiResponse } from '../../types';

export interface Enrollment {
  id: string;
  studentId: string;
  classId: string;
  sectionId: string;
  academicYear: string;
  term: TermEnum;
}

export interface CreateEnrollmentPayload extends Omit<Enrollment, 'id'> {}
export interface UpdateEnrollmentPayload extends Omit<Enrollment, 'id'> {}

export type CreateEnrollmentResponse = ApiResponse<Enrollment>;
