import {
  CreateSubjectPayload,
  DeleteSubjectResponse,
  GetSubjectResponse,
  GetSubjectsRequestParams,
  GetSubjectsResponse,
  ToggleSubjectStatusResponse,
  UpdateSubjectPayload,
} from '../../../../types/subject';
import { request } from '@/lib/axios';

export const getSubjects = async (
  params?: GetSubjectsRequestParams,
): Promise<GetSubjectsResponse> => {
  const res = await request({
    url: '/admin/subjects',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return res;
};

export const getSubject = async (id: string): Promise<GetSubjectResponse> => {
  const res = await request({ url: `/admin/subjects/${id}`, method: 'GET' });
  return res;
};

export const createSubject = async (
  payload: CreateSubjectPayload,
): Promise<GetSubjectResponse> => {
  const res = await request({
    url: '/admin/subjects',
    method: 'POST',
    data: payload,
  });
  return res;
};

export const updateSubject = async (
  id: string,
  payload: UpdateSubjectPayload,
): Promise<GetSubjectResponse> => {
  const res = await request({
    url: `/admin/subjects/${id}`,
    method: 'PATCH',
    data: payload,
  });
  return res;
};

export const deleteSubject = async (
  id: string,
): Promise<DeleteSubjectResponse> => {
  const res = await request({
    url: `/admin/subjects/${id}`,
    method: 'DELETE',
  });
  return res;
};

export const toggleSubjectStatus = async (
  id: string,
): Promise<ToggleSubjectStatusResponse> => {
  const res = await request({
    url: `/admin/subjects/${id}/toggle-active`,
    method: 'PATCH',
  });
  return res;
};
