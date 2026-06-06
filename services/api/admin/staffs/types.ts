import type { Staff as AuthStaff } from '../auth/types';

export interface Staff extends Omit<AuthStaff, 'id'> {
  secondaryRole?: 'CLASS_TEACHER' | 'SUBJECT_TEACHER';
  phone: string;
  gender: 'MALE' | 'FEMALE';
  dateOfBirth: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllStaffsResponse {
  success: boolean;
  data: Staff[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateStaffResponse {
  success: boolean;
  message: string;
  data: Staff;
}
