import { Role } from '@/lib/mock-data';

export interface AuthLoginFields {
  email: string;
  password: string;
}

export interface Staff {
  id: string;
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface AuthLoginResponse {
  success: boolean;
  token: string;
  refreshToken: string;
  role: Role;
  user: Staff;
}

export interface AuthCurrentStaffResponse {
  success: boolean;
  data: Staff;
}

export interface RefreshStaffTokenResponse {
  success: boolean;
  token: string;
  refreshToken: string;
}
