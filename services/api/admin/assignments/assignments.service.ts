import { ApiResponse } from '../../../../types/api';
import {
  Assignment,
  CreateAssignmentPayload,
  CreateAssignmentResponse,
} from '../../../../types/assignment';
import { request } from '@/lib/axios';

export const createAssignment = async (
  payload: CreateAssignmentPayload,
): Promise<CreateAssignmentResponse> => {
  const res = await request({
    url: '/admin/assignments',
    method: 'POST',
    data: payload,
  });
  return res;
};

export const getAssignmentsByTeacherId = async (
  id: string,
): Promise<ApiResponse<Assignment[]>> => {
  const res = await request({
    url: `/admin/assignments/teacher/${id}`,
    method: 'GET',
  });
  return res;
};

export const getAssignmentsBySectionId = async (
  id: string,
): Promise<ApiResponse<Assignment[]>> => {
  const res = await request({
    url: `/admin/assignments/section/${id}`,
    method: 'GET',
  });
  return res;
};

export const deleteAssignment = async (
  id: string,
): Promise<ApiResponse<null>> => {
  const res = await request({
    url: `/admin/assignments/${id}`,
    method: 'DELETE',
  });
  return res;
};
