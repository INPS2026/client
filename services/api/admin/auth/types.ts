import { Role } from '@/lib/mock-data';
import { Staff } from '../staffs/types';

type AuthStaff = Omit<
  Staff,
  | 'secondaryRole'
  | 'phone'
  | 'dateOfBirth'
  | 'address'
  | 'gender'
  | 'createdAt'
  | 'updatedAt'
>;

export interface AuthLoginFields {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  role: Role;
  user: AuthStaff;
}

export interface AuthCurrentStaffResponse {
  success: boolean;
  data: AuthStaff;
}

export interface RefreshStaffTokenResponse {
  success: boolean;
  token: string;
  refreshToken: string;
}
