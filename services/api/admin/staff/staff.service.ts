import { request } from '@/lib/axios';
import { CreateStaffResponse, GetAllStaffsResponse } from './types';
import { CreateStaffFormData } from '@/components/dashboard/create-staff-form';

export const getAllStaffs = async (): Promise<GetAllStaffsResponse> => {
  const response = await request({ url: '/admin/staff', method: 'GET' });
  return response;
};

export const createStaff = async (
  data: CreateStaffFormData,
): Promise<CreateStaffResponse> => {
  const response = await request({ url: '/admin/staff', method: 'POST', data });
  return response;
};
