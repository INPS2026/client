import { request } from '@/lib/axios';
import { GetAllStaffsResponse } from './types';

export const getAllStaffs = async (): Promise<GetAllStaffsResponse> => {
  const response = await request({ url: '/admin/staff', method: 'GET' });
  return response;
};
