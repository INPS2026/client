import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSubject,
  deleteSubject,
  getSubject,
  getSubjects,
  toggleSubjectStatus,
  updateSubject,
} from './subjects.service';
import {
  CreateSubjectPayload,
  GetSubjectsRequestParams,
  ToggleSubjectStatusPayload,
  UpdateSubjectPayload,
} from './types';

const keys = {
  all: ['admin_subjects'] as const,
  list: (params?: GetSubjectsRequestParams) => [...keys.all, params] as const,
  detail: (id: string) => [...keys.all, id] as const,
};

export const useSubjects = (params?: GetSubjectsRequestParams) =>
  useQuery({
    queryKey: keys.list(params),
    queryFn: () => getSubjects(params),
  });

export const useSubject = (id: string) =>
  useQuery({
    queryKey: keys.detail(id),
    queryFn: () => getSubject(id),
    enabled: !!id,
  });

export const useCreateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubjectPayload) => createSubject(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useUpdateSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSubjectPayload }) =>
      updateSubject(id, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.detail(vars.id) });
    },
  });
};

export const useDeleteSubject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSubject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useToggleSubjectStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ToggleSubjectStatusPayload;
    }) => toggleSubjectStatus(id, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.detail(vars.id) });
    },
  });
};
