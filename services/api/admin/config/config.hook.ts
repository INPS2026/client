import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  changeTermStatus,
  createCalendar,
  createHoliday,
  createPromotionPolicy,
  createSession,
  createTerm,
  deleteCalendar,
  deleteHoliday,
  deletePromotionPolicy,
  deleteSession,
  deleteTerm,
  getCalendar,
  getCalendars,
  getPromotionPolicies,
  getSessions,
  setActiveSession,
  updateCalendar,
  updateHoliday,
  updatePromotionPolicy,
  updateSession,
  updateTerm,
} from './config.service';
import {
  CreateCalendarPayload,
  CreateHolidayPayload,
  CreatePromotionPolicyPayload,
  CreateSessionPayload,
  CreateTermPayload,
  ChangeTermStatusPayload,
  PromotionPoliciesParams,
  UpdateCalendarPayload,
  UpdateHolidayPayload,
  UpdatePromotionPolicyPayload,
  UpdateSessionPayload,
  UpdateTermPayload,
} from '../../../../types/school-config';
import { TermEnum } from '@/lib/constants';
import { useMemo } from 'react';

const keys = {
  sessions: ['academic_config', 'sessions'] as const,
  calendars: (sessionId?: string, termId?: string) =>
    ['academic_config', 'calendars', sessionId, termId] as const,
  calendar: (sessionId: string, termId: string) =>
    ['academic_config', 'calendar', sessionId, termId] as const,
  allPolicies: ['academic_config', 'policies', 'all'] as const,
  policy: (session: string, term?: TermEnum) =>
    ['academic_config', 'policy', session, term] as const,
};

function invalidateAcademicConfig(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  queryClient.invalidateQueries({ queryKey: ['academic_config'] });
}

export const useSessions = () =>
  useQuery({ queryKey: keys.sessions, queryFn: getSessions });

export const useCreateSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSessionPayload) => createSession(data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useUpdateSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSessionPayload }) =>
      updateSession(id, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useDeleteSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSession(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useSetActiveSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => setActiveSession(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useTerms = () => {
  const { data: sessionData, isFetching } = useSessions();
  const sessions = sessionData?.data ?? [];

  const terms = useMemo(() => {
    return sessions.flatMap((session) =>
      session.terms.map((term) => ({ session: session.session, ...term })),
    );
  }, [sessions]);

  return {
    data: terms,
    isFetching,
  };
};

export const useCreateTerm = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTermPayload) => createTerm(data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useUpdateTerm = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTermPayload }) =>
      updateTerm(id, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useChangeTermStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ChangeTermStatusPayload }) =>
      changeTermStatus(id, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useDeleteTerm = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTerm(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useCalendars = (sessionId?: string, termId?: string) =>
  useQuery({
    queryKey: keys.calendars(sessionId, termId),
    queryFn: () => getCalendars(),
    enabled: !!sessionId && !!termId,
  });

export const useCalendar = (sessionId?: string, termId?: string) =>
  useQuery({
    queryKey: keys.calendar(sessionId ?? '', termId ?? ''),
    queryFn: () => getCalendar(sessionId!, termId!),
    enabled: !!sessionId && !!termId,
  });

export const useCreateCalendar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCalendarPayload) => createCalendar(data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useUpdateCalendar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCalendarPayload }) =>
      updateCalendar(id, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useDeleteCalendar = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCalendar(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useCreateHoliday = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateHolidayPayload) => createHoliday(data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useUpdateHoliday = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateHolidayPayload }) =>
      updateHoliday(id, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useDeleteHoliday = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHoliday(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const usePromotionPolicies = () =>
  useQuery({
    queryKey: keys.allPolicies,
    queryFn: () => getPromotionPolicies(),
  });

export const usePromotionPolicy = (session: string, term?: TermEnum) =>
  useQuery({
    queryKey: keys.policy(session, term),
    queryFn: () => {
      if (!term) {
        throw new Error('Term is required');
      }
      return getPromotionPolicies({ academicYear: session, term });
    },
    enabled: !!session && !!term,
  });

export const useCreatePromotionPolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePromotionPolicyPayload) =>
      createPromotionPolicy(data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useUpdatePromotionPolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      params,
      data,
    }: {
      params: PromotionPoliciesParams;
      data: UpdatePromotionPolicyPayload;
    }) => updatePromotionPolicy(params, data),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};

export const useDeletePromotionPolicy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePromotionPolicy(id),
    onSuccess: () => invalidateAcademicConfig(qc),
  });
};
