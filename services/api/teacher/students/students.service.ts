import { request } from '@/lib/axios';
import {
  GetAttendanceRequestParams,
  MarkAttendancePayload,
} from '@/types/attendance';
import { GetStudentsRequestParams, GetStudentsResponse } from '@/types/student';

export interface SendEmailToParentsPayload {
  subject: string;
  title: string;
  body: string;
  footer: string;
}

// Get all students in assigned class (paginated)
export const getStudents = async (
  params?: GetStudentsRequestParams,
): Promise<GetStudentsResponse> => {
  const res = await request({
    url: '/teacher/students',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return res;
};

// Get total number of students in assigned class
export const getTotalStudents = async (): Promise<number> => {
  const res = await request({
    url: '/teacher/students/total',
    method: 'GET',
  });
  return res;
};

// Get pending tasks for authenticated teacher (dashboard widget)
export const getPendingTasks = async (): Promise<number> => {
  const res = await request({
    url: '/teacher/students/pending-tasks',
    method: 'GET ',
  });
  return res;
};

// Mark attendance for the class (class teacher only)
export const markAttendance = async (data: MarkAttendancePayload) => {
  const res = await request({
    url: '/teacher/students/attendance',
    method: 'POST',
    data,
  });
  return res;
};

// Get attendance records or summary for a class
export const getAttendance = async (params?: GetAttendanceRequestParams) => {
  const res = await request({
    url: '/teacher/students/attendance',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return res;
};

// Get teacher schedule by range
export const getTeacherSchedule = async (range: 'today' | 'week' | 'month') => {
  const res = await request({
    url: '/teacher/students/schedule',
    method: 'GET',
    params: { range },
  });
  return res;
};

// Send an email to all parents of students in the class
export const sendEmailToParents = async (data: SendEmailToParentsPayload) => {
  const res = await request({
    url: '/teacher/students/email/all',
    method: 'POST',
    data,
  });
  return res;
};

// Send an email to a specific parent
export const sendEmailToParent = async (
  admissionNumber: string,
  data: SendEmailToParentsPayload,
) => {
  const res = await request({
    url: `/teacher/students/email/${admissionNumber}`,
    method: 'POST',
    data,
  });
  return res;
};

// Get specific student details
export const getStudentDetails = async (admissionNumber: string) => {
  const res = await request({
    url: `/teacher/students/${admissionNumber}`,
    method: 'GET',
  });
  return res;
};
