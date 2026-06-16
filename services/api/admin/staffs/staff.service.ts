import { request } from '@/lib/axios';
import {
  CreateStaffResponse,
  GetAllStaffsRequestParams,
  GetAllStaffsResponse,
} from '../../../../types/staff';
import { CreateStaffFormData } from '@/components/dashboard/create-staff-form';

export const getAllStaffs = async (
  params?: GetAllStaffsRequestParams,
): Promise<GetAllStaffsResponse> => {
  const response = await request({
    url: '/admin/staff',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return response;
};

export const createStaff = async (
  data: CreateStaffFormData,
): Promise<CreateStaffResponse> => {
  const response = await request({ url: '/admin/staff', method: 'POST', data });
  return response;
};

export type UpdateStaffArgs = {
  staffId: string;
  data: CreateStaffFormData;
};

export const updateStaff = async ({
  staffId,
  data,
}: UpdateStaffArgs): Promise<CreateStaffResponse> => {
  const response = await request({
    url: `/admin/staff/${staffId}`,
    method: 'PATCH',
    data,
  });
  return response;
};

export const resetStaffPassword = async (
  staffId: string,
): Promise<{ message: string; success: boolean }> => {
  const response = await request({
    url: `/admin/staff/${staffId}/reset-password`,
    method: 'PATCH',
  });
  return response;
};

export const deactivateStaff = async (
  staffId: string,
): Promise<{ message: string; success: boolean }> => {
  const response = await request({
    url: `/admin/staff/${staffId}/deactivate`,
    method: 'PATCH',
  });
  return response;
};

export const reactivateStaff = async (
  staffId: string,
): Promise<{ message: string; success: boolean }> => {
  const response = await request({
    url: `/admin/staff/${staffId}/reactivate`,
    method: 'PATCH',
  });
  return response;
};
