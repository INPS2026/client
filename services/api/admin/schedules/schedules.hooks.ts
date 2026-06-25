import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSchedule,
  deleteSchedule,
  getScheduleForSection,
  getScheduleForTeacher,
} from './schedules.service';

const keys = {
  all: ['admin_schedules'] as const,
  section: (id: string) => [...keys.all, 'section', id] as const,
  teacher: (id: string) => [...keys.all, 'teacher', id] as const,
};

export const useCreateSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useGetScheduleForSection = (sectionId: string) => {
  return useQuery({
    queryKey: keys.section(sectionId),
    queryFn: () => getScheduleForSection(sectionId),
    enabled: !!sectionId,
  });
};

export const useGetScheduleForTeacher = (teacherId: string) => {
  return useQuery({
    queryKey: keys.teacher(teacherId),
    queryFn: () => getScheduleForTeacher(teacherId),
    enabled: !!teacherId,
  });
};

export const useDeleteSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
