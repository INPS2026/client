import { request } from '@/lib/axios';
import {
  AuthCurrentStaffResponse,
  AuthLoginFields,
  AuthLoginResponse,
  RefreshStaffTokenResponse,
} from '../../../../types/auth';

export const staffLogin = async (
  data: AuthLoginFields,
): Promise<AuthLoginResponse> => {
  const response = await request({ url: '/staff/login', method: 'POST', data });
  return response;
};

export const getCurrentStaff = async (): Promise<AuthCurrentStaffResponse> => {
  const response = await request({ url: '/staff/me', method: 'GET' });
  return response;
};

export const refreshStaffToken = async (
  refreshToken: string,
): Promise<RefreshStaffTokenResponse> => {
  const response = await request({
    url: '/staff/refresh-token',
    method: 'POST',
    data: { refreshToken },
  });
  return response;
};
