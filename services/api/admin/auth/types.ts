export type AuthLoginFields = {
  email: string;
  password: string;
};

export type Staff = {
  id: string;
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
};

export type AuthLoginResponse = {
  success: boolean;
  token: string;
  refreshToken: string;
  role: 'ADMIN';
  user: Staff;
};

export type AuthCurrentStaffResponse = {
  success: boolean;
  data: Staff;
};

export type RefreshStaffTokenResponse = {
  success: boolean;
  token: string;
  refreshToken: string;
};
