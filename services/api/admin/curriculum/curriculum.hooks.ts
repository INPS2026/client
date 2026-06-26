import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  assignSubjectToClass,
  deleteSubjectFromCurriculum,
  getAssignedSubjectsForClass,
} from './curriculum.service';

const keys = {
  all: ['admin_curriculum'] as const,
  assigned_subjects: (classId: string) =>
    [...keys.all, 'assigned_subjects', classId] as const,
};

export const useGetAssignedSubjectsForClass = (classId: string) => {
  return useQuery({
    queryKey: keys.assigned_subjects(classId),
    queryFn: () => getAssignedSubjectsForClass(classId),
    enabled: !!classId,
  });
};

export const useAssignSubjectToClass = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      classId,
      subjectId,
      termId,
    }: {
      classId: string;
      subjectId: string;
      termId: string;
    }) => assignSubjectToClass(classId, subjectId, termId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useDeleteSubjectFromCurriculum = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      classId,
      subjectId,
    }: {
      classId: string;
      subjectId: string;
    }) => deleteSubjectFromCurriculum(classId, subjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
