import { academicConfigStore } from '@/lib/academic-config-store';
import {
  AcademicCalendar,
  CreateCalendarPayload,
  CreateHolidayPayload,
  CreatePromotionPolicyPayload,
  CreateSessionPayload,
  CreateTermPayload,
  ChangeTermStatusPayload,
  GetCalendarsResponse,
  PromotionPoliciesParams,
  GetPromotionPoliciesResponse,
  Holiday,
  PromotionPolicy,
  Session,
  SessionWithTerms,
  Term,
  UpdateCalendarPayload,
  UpdateHolidayPayload,
  UpdatePromotionPolicyPayload,
  UpdateSessionPayload,
  UpdateTermPayload,
} from '../../../../types/school-config';
import { request } from '@/lib/axios';
import { ApiResponse } from '../../../../types/api';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

async function wrap<T>(data: T, message?: string): Promise<ApiResponse<T>> {
  await delay();
  return { success: true, data, message };
}

async function run<T>(fn: () => T, message?: string): Promise<ApiResponse<T>> {
  await delay();
  try {
    return { success: true, data: fn(), message };
  } catch (err) {
    throw {
      message: err instanceof Error ? err.message : 'Request failed',
      status: 400,
    };
  }
}

export const getSessions = async (): Promise<
  ApiResponse<SessionWithTerms[]>
> => {
  const response = await request({
    url: '/admin/config/sessions',
    method: 'GET',
  });
  return response;
};

export const createSession = async (
  data: CreateSessionPayload,
): Promise<ApiResponse<Session>> => {
  const response = await request({
    url: '/admin/config/sessions',
    method: 'POST',
    data,
  });
  return response;
};

export const updateSession = (id: string, data: UpdateSessionPayload) =>
  run(() => academicConfigStore.updateSession(id, data), 'Session updated');

export const deleteSession = (id: string) =>
  run(() => {
    academicConfigStore.deleteSession(id);
    return null;
  }, 'Session deleted');

export const setActiveSession = (id: string) =>
  run(() => academicConfigStore.setActiveSession(id), 'Active session updated');

export const createTerm = async (data: CreateTermPayload) => {
  const response = await request({
    url: '/admin/config/terms',
    method: 'POST',
    data,
  });
  return response;
};

export const updateTerm = (id: string, data: UpdateTermPayload) =>
  run(() => academicConfigStore.updateTerm(id, data), 'Term updated');

export const changeTermStatus = async (
  id: string,
  data: ChangeTermStatusPayload,
) => {
  const response = await request({
    url: `/admin/config/terms/${id}/status`,
    method: 'PATCH',
    data,
  });
  return response;
};

export const deleteTerm = (id: string) =>
  run(() => {
    academicConfigStore.deleteTerm(id);
    return null;
  }, 'Term deleted');

export const getCalendars = async (): Promise<GetCalendarsResponse> => {
  const response = await request({
    url: '/admin/config/calendars',
    method: 'GET',
  });
  return response;
};

export const getCalendar = (sessionId: string, termId: string) =>
  run(() => academicConfigStore.getCalendar(sessionId));

export const createCalendar = async (data: CreateCalendarPayload) => {
  const res = await request({
    url: '/admin/config/calendars',
    method: 'POST',
    data,
  });
  return res;
};

export const updateCalendar = (id: string, data: UpdateCalendarPayload) =>
  run(() => academicConfigStore.updateCalendar(id, data), 'Calendar updated');

export const deleteCalendar = (id: string) =>
  run(() => {
    academicConfigStore.deleteCalendar(id);
    return null;
  }, 'Calendar deleted');

export const createHoliday = async (data: CreateHolidayPayload) => {
  const res = await request({
    url: '/admin/config/calendars/holidays',
    method: 'POST',
    data,
  });
  return res;
};

export const updateHoliday = (id: string, data: UpdateHolidayPayload) =>
  run(() => academicConfigStore.updateHoliday(id, data), 'Holiday updated');

export const deleteHoliday = async (id: string) => {
  const res = await request({
    url: `/admin/config/calendars/holidays/${id}`,
    method: 'DELETE',
  });
  return res;
};

export const getPromotionPolicies = async (
  params?: PromotionPoliciesParams,
): Promise<GetPromotionPoliciesResponse> => {
  const res = await request({
    url: '/admin/config/policy',
    method: 'GET',
    ...(params ? { params } : {}),
  });
  return res;
};

export const createPromotionPolicy = async (
  data: CreatePromotionPolicyPayload,
) => {
  const res = await request({
    url: '/admin/config/policy',
    method: 'POST',
    data,
  });
  return res;
};

export const updatePromotionPolicy = async (
  params: PromotionPoliciesParams,
  data: UpdatePromotionPolicyPayload,
) => {
  const res = await request({
    url: `/admin/config/policy/${encodeURIComponent(params.academicYear)}/${encodeURIComponent(params.term)}`,
    method: 'PATCH',
    data,
  });
  return res;
};
export const deletePromotionPolicy = (id: string) =>
  run(() => {
    academicConfigStore.deletePromotionPolicy(id);
    return null;
  }, 'Promotion policy deleted');
