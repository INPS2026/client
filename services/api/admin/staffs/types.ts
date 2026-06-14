import { Role } from '@/lib/constants';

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

export interface GetAllStaffsResponse {
  success: boolean;
  data: Omit<Staff, 'id'>[];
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

export type GetAllStaffsRequestParams = Pick<Staff, 'role'>;
