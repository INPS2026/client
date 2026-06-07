import { request } from '@/lib/axios';
import { GetAllStudentsResponse } from './types';

export const getAllStudents = async (): Promise<GetAllStudentsResponse> => {
  const response = await request({
    url: '/admin/students',
    method: 'GET',
  });
  console.log(response);
  return response;
};
