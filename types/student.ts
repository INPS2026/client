import { ApiResponse } from '@/types/api';
import { Parent } from './parent';
import { Enrollment } from './enrollment';

export type Student = {
  admissionNumber: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  nationality: string;
  state: string;
  lga: string;
  religion: string;
  healthInfo: string;
  sportHouse: string;
  address: string;
  status: string;
  intakeType: string;
  passportPhoto: string;
  admissionDocs: string[];
  biometricId: string;
  admissionDate: string;
  graduationDate: string;
  createdAt: string;
  updatedAt: string;
  parent: Parent;
  enrollments: Enrollment[];
};

export interface GetStudentsRequestParams {
  page?: number;
  limit?: number;
  search?: string;
}

export type GetStudentsResponse = ApiResponse<Student[]>;

export type CreateStudentResponse = ApiResponse<Student>;
