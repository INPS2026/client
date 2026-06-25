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

export type TeacherStaff = GetAllStaffsResponse['data'][number] & {
  id?: string;
  sourceRole: Role;
};

export type GetAllStaffsResponse = ApiResponse<Staff[]>;
export type CreateStaffResponse = ApiResponse<Staff>;
export type GetAllStaffsRequestParams = Pick<Staff, 'role'>;
