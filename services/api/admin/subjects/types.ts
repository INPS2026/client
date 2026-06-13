import type { Level as SchoolLevel } from '@/lib/constants';
import type { ApiResponse } from '@/services/api/types';

export const SUBJECT_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type SubjectStatus = (typeof SUBJECT_STATUSES)[number];

export interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
  isActive: boolean;
  createdAt: Date;
  deletedAt: null;
  levels: SchoolLevel[];
}

export interface GetSubjectsRequestParams {
  search?: string;
  level?: SchoolLevel;
  status?: SubjectStatus;
  page?: number;
  limit?: number;
}

export interface CreateSubjectPayload {
  subjectName: string;
  subjectCode: string;
  levels: SchoolLevel[];
}

export type UpdateSubjectPayload = Partial<CreateSubjectPayload>;

export interface ToggleSubjectStatusPayload {
  isActive: boolean;
}

export type GetSubjectsResponse = ApiResponse<Subject[]>;
export type GetSubjectResponse = ApiResponse<Subject>;
export type DeleteSubjectResponse = ApiResponse<null>;
export type ToggleSubjectStatusResponse = ApiResponse<
  Pick<Subject, 'isActive'>
>;
