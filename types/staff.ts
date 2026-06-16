import { Role } from '@/lib/constants';
import { ApiResponse } from '@/types/api';

export interface Staff {
  id: string;
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
  secondaryRole?: 'CLASS_TEACHER' | 'SUBJECT_TEACHER';
  phone: string;
  gender: 'MALE' | 'FEMALE';
  dateOfBirth: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export type GetAllStaffsResponse = ApiResponse<Omit<Staff, 'id'>[]>;
export type CreateStaffResponse = ApiResponse<Staff>;
export type GetAllStaffsRequestParams = Pick<Staff, 'role'>;
