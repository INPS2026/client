import { request } from '@/lib/axios';
import { CreateSchedulePayload } from '@/types/schedule';

export const createSchedule = async (payload: CreateSchedulePayload) => {
  const res = await request({
    url: '/admin/schedules',
    method: 'POST',
    data: payload,
  });
  return res;
};

export const getScheduleForSection = async (sectionId: string) => {
  const res = await request({
    url: `/admin/schedules/section/${sectionId}`,
    method: 'GET',
  });
  return res;
};

export const getScheduleForTeacher = async (teacherId: string) => {
  const res = await request({
    url: `/admin/schedules/teacher/${teacherId}`,
    method: 'GET',
  });
  return res;
};

export const deleteSchedule = async (scheduleId: string) => {
  const res = await request({
    url: `/admin/schedules/${scheduleId}`,
    method: 'DELETE',
  });
  return res;
};
