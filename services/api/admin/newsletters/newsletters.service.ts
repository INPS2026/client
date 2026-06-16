import { request } from '@/lib/axios';
import {
  CreateNewsLetterPayload,
  GetNewsLettersRequestParams,
  GetNewsLettersResponse,
  Newsletter,
  UpdateNewsletterPayload,
} from '../../../../types/newsletter';
import { ApiResponse } from '../../../../types/api';

export const getNewsLetters = async (
  params?: GetNewsLettersRequestParams,
): Promise<GetNewsLettersResponse> => {
  const res = await request({
    url: '/admin/newsletters',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return res;
};

export const createNewsLetter = async (
  payload: CreateNewsLetterPayload,
): Promise<ApiResponse<Newsletter>> => {
  const res = await request({
    url: '/admin/newsletters',
    method: 'POST',
    data: payload,
  });
  return res;
};

export const updateNewsletter = async (
  id: string,
  payload: UpdateNewsletterPayload,
): Promise<ApiResponse<Newsletter>> => {
  const res = await request({
    url: `/admin/newsletters/${id}`,
    method: 'PUT',
    data: payload,
  });
  return res;
};

export const deleteNewsletter = async (
  id: string,
): Promise<ApiResponse<null>> => {
  const res = await request({
    url: `/admin/newsletters/${id}`,
    method: 'DELETE',
  });
  return res;
};

export const publishNewsletter = async (
  id: string,
): Promise<ApiResponse<Newsletter>> => {
  const res = await request({
    url: `/admin/newsletters/${id}/publish`,
    method: 'PATCH',
  });
  return res;
};

export const sendNewsletter = async (
  id: string,
): Promise<ApiResponse<Newsletter>> => {
  const res = await request({
    url: `/admin/newsletters/${id}/send`,
    method: 'PATCH',
  });
  return res;
};
