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
export type TransferEnrollmentPayload = {
  newSectionId: string;
};
export type AssignStudentToSectionPayload = {
  sectionId: string;
};

export type CreateAssignmentResponse = ApiResponse<Assignment>;
export type VerifyPromotionResponse = ApiResponse<{
  canPromote: boolean;
  total: number;
  verified: number;
  withIssues: number;
}>;
export type RunPromotionResponse = ApiResponse<{
  promotionRunId: string;
  session: string;
  processed: number;
  promoted: number;
  repeating: number;
}>;
