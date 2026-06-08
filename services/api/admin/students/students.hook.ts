import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAllStudents, registerStudent } from './students.service';

export const useStudents = () => {
  return useQuery({
    queryKey: ['all_students'],
    queryFn: getAllStudents,
  });
};

export const useRegisterStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['register_students'],
    mutationFn: registerStudent,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['all_students'] });
    },
  });
};
