import { academicConfigStore } from '@/lib/academic-config-store';
import {
  AcademicCalendar,
  ApiResponse,
  CreateCalendarPayload,
  CreateHolidayPayload,
  CreatePromotionPolicyPayload,
  CreateSessionPayload,
  CreateTermPayload,
  Holiday,
  PromotionPolicy,
  SessionWithTerms,
  Term,
  UpdateCalendarPayload,
  UpdateHolidayPayload,
  UpdatePromotionPolicyPayload,
  UpdateSessionPayload,
  UpdateTermPayload,
} from './type';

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

export const getSessions = () => run(() => academicConfigStore.getSessions());

export const createSession = (data: CreateSessionPayload) =>
  run(() => academicConfigStore.createSession(data), 'Session created');

export const updateSession = (id: string, data: UpdateSessionPayload) =>
  run(() => academicConfigStore.updateSession(id, data), 'Session updated');

export const deleteSession = (id: string) =>
  run(() => {
    academicConfigStore.deleteSession(id);
    return null;
  }, 'Session deleted');

export const setActiveSession = (id: string) =>
  run(() => academicConfigStore.setActiveSession(id), 'Active session updated');

export const createTerm = (data: CreateTermPayload) =>
  run(() => academicConfigStore.createTerm(data), 'Term created');

export const updateTerm = (id: string, data: UpdateTermPayload) =>
  run(() => academicConfigStore.updateTerm(id, data), 'Term updated');

export const deleteTerm = (id: string) =>
  run(() => {
    academicConfigStore.deleteTerm(id);
    return null;
  }, 'Term deleted');

export const getCalendars = (sessionId?: string, termId?: string) =>
  run(() => academicConfigStore.getCalendars(sessionId, termId));

export const getCalendar = (sessionId: string, termId: string) =>
  run(() => academicConfigStore.getCalendar(sessionId, termId));

export const createCalendar = (data: CreateCalendarPayload) =>
  run(() => academicConfigStore.createCalendar(data), 'Calendar created');

export const updateCalendar = (id: string, data: UpdateCalendarPayload) =>
  run(() => academicConfigStore.updateCalendar(id, data), 'Calendar updated');

export const deleteCalendar = (id: string) =>
  run(() => {
    academicConfigStore.deleteCalendar(id);
    return null;
  }, 'Calendar deleted');

export const createHoliday = (data: CreateHolidayPayload) =>
  run(() => academicConfigStore.createHoliday(data), 'Holiday created');

export const updateHoliday = (id: string, data: UpdateHolidayPayload) =>
  run(() => academicConfigStore.updateHoliday(id, data), 'Holiday updated');

export const deleteHoliday = (id: string) =>
  run(() => {
    academicConfigStore.deleteHoliday(id);
    return null;
  }, 'Holiday deleted');

export const getPromotionPolicies = (sessionId?: string, termId?: string) =>
  run(() => academicConfigStore.getPromotionPolicies(sessionId, termId));

export const createPromotionPolicy = (data: CreatePromotionPolicyPayload) =>
  run(
    () => academicConfigStore.createPromotionPolicy(data),
    'Promotion policy created',
  );

export const updatePromotionPolicy = (
  id: string,
  data: UpdatePromotionPolicyPayload,
) =>
  run(
    () => academicConfigStore.updatePromotionPolicy(id, data),
    'Promotion policy updated',
  );

export const deletePromotionPolicy = (id: string) =>
  run(() => {
    academicConfigStore.deletePromotionPolicy(id);
    return null;
  }, 'Promotion policy deleted');
