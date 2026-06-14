import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAssignment,
  deleteAssignment,
  getAssignmentsBySectionId,
  getAssignmentsByTeacherId,
} from './assignments.service';

const keys = {
  all: ['admin_assignments'] as const,
  teacher: (id: string) => [...keys.all, 'teacher', id] as const,
  section: (id: string) => [...keys.all, 'section', id] as const,
};

export const useCreateAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useAssignmentsByTeacherId = (id: string) =>
  useQuery({
    queryKey: keys.teacher(id),
    queryFn: () => getAssignmentsByTeacherId(id),
    enabled: !!id,
  });

export const useAssignmentsBySectionId = (id: string) =>
  useQuery({
    queryKey: keys.section(id),
    queryFn: () => getAssignmentsBySectionId(id),
    enabled: !!id,
  });

export const useDeleteAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAssignment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
