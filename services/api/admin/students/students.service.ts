import { request } from '@/lib/axios';
import {
  CreateStudentResponse,
  GetStudentsResponse,
  GetStudentResultsResponse,
} from '@/types/student';

export const getAllStudents = async (): Promise<GetStudentsResponse> => {
  const response = await request({
    url: '/admin/students',
    method: 'GET',
  });
  return response;
};

export const registerStudent = async (
  data: FormData,
): Promise<CreateStudentResponse> => {
  const response = await request({
    url: '/admin/students',
    method: 'POST',
    data,
  });
  return response;
};

export type UpdateStudentArgs = {
  admissionNumber: string;
  data: FormData;
};

export const updateStudent = async ({
  admissionNumber,
  data,
}: UpdateStudentArgs): Promise<CreateStudentResponse> => {
  const response = await request({
    url: `/admin/students/${admissionNumber}`,
    method: 'PATCH',
    data,
  });
  return response;
};

export const getStudentResults =
  async (): Promise<GetStudentResultsResponse> => {
    const response = await request({
      url: '/admin/students/results',
      method: 'GET',
    });
    return response;
  };
