import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createClass,
  createSection,
  deleteClass,
  deleteSection,
  getClass,
  getClasses,
  updateClass,
  updateSection,
} from './classes.service';
import {
  CreateClassPayload,
  CreateSectionPayload,
  UpdateClassPayload,
  UpdateSectionPayload,
} from '@/types/class';

const keys = {
  all: ['admin_classes'] as const,
  single: (id: string) => ['admin_classes', id] as const,
};

export const useClasses = () =>
  useQuery({
    queryKey: keys.all,
    queryFn: getClasses,
  });

export const useActiveSections = () => {
  const { data: classesData, isLoading } = useClasses();
  const classes = classesData?.data ?? [];
  const sections = classes.flatMap((klass) => {
    const section = klass.sections.find(
      (section) => section.status === 'ACTIVE',
    );
    if (section) {
      return {
        className: klass.name,
        ...section,
      };
    }
    return [];
  });
  return { data: sections, isLoading };
};

export const useClass = (id: string) =>
  useQuery({
    queryKey: keys.single(id),
    queryFn: () => getClass(id),
    enabled: !!id,
  });

export const useCreateClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateClassPayload) => createClass(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useUpdateClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateClassPayload;
    }) => updateClass(id, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.single(vars.id) });
    },
  });
};

export const useDeleteClass = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteClass(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useCreateSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSectionPayload) => createSection(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useUpdateSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSectionPayload;
    }) => updateSection(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useDeleteSection = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteSection(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
};
