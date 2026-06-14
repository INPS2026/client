import { TermEnum } from '@/lib/constants';
import { ApiResponse } from '../../types';

export interface Assignment {
  id: string;
  sectionId: string;
  subjectId: string;
  teacherId: string;
  academicYear: string;
  term: TermEnum;
  createdAt: string;
  updatedAt: string;
}

export type CreateAssignmentPayload = Omit<
  Assignment,
  'id' | 'createdAt' | 'updatedAt'
>;
export type CreateAssignmentResponse = ApiResponse<Assignment>;
