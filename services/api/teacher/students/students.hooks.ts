import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getAttendance,
  getPendingTasks,
  getStudentDetails,
  getStudents,
  getTeacherSchedule,
  getTotalStudents,
  markAttendance,
  sendEmailToParent,
  sendEmailToParents,
  SendEmailToParentsPayload,
} from './students.service';
import { GetStudentsRequestParams } from '@/types/student';
import { GetAttendanceRequestParams } from '@/types/attendance';

const keys = {
  all: ['teacher_students'] as const,
  total: () => [...keys.all, 'total'] as const,
  list: (params?: GetStudentsRequestParams) =>
    [...keys.all, 'list', params] as const,
  pendingTasks: () => [...keys.all, 'pending_tasks'] as const,
  attendance: (params?: GetAttendanceRequestParams) =>
    [...keys.all, 'attendance', params] as const,
  teacherSchedule: (range: 'today' | 'week' | 'month') =>
    [...keys.all, 'teacher_schedule', range] as const,
  studentDetails: (admissionNumber: string) =>
    [...keys.all, 'student_details', admissionNumber] as const,
};

export const useStudents = (params?: GetStudentsRequestParams) =>
  useQuery({ queryKey: keys.list(params), queryFn: () => getStudents(params) });

export const useTotalStudents = () =>
  useQuery({ queryKey: keys.total(), queryFn: getTotalStudents });

export const usePendingTasks = () =>
  useQuery({ queryKey: keys.pendingTasks(), queryFn: getPendingTasks });

export const useMarkAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAttendance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.list() });
    },
  });
};

export const useGetAttendance = (params?: GetAttendanceRequestParams) =>
  useQuery({
    queryKey: keys.attendance(params),
    queryFn: () => getAttendance(params),
  });

export const useGetTeacherSchedule = (range: 'today' | 'week' | 'month') =>
  useQuery({
    queryKey: keys.teacherSchedule(range),
    queryFn: () => getTeacherSchedule(range),
  });

export const useSendEmailToParents = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SendEmailToParentsPayload) => sendEmailToParents(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useSendEmailToParent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      admissionNumber,
      data,
    }: {
      admissionNumber: string;
      data: SendEmailToParentsPayload;
    }) => sendEmailToParent(admissionNumber, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.list() });
    },
  });
};

export const useGetStudentDetails = (admissionNumber: string) =>
  useQuery({
    queryKey: keys.studentDetails(admissionNumber),
    queryFn: () => getStudentDetails(admissionNumber),
  });
