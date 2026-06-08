import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getAllStudents,
  getStudentResults,
  registerStudent,
  updateStudent,
} from './students.service';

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

export const useUpdateStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['update_student'],
    mutationFn: updateStudent,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['all_students'] });
    },
  });
};

export const useStudentResults = () => {
  return useQuery({
    queryKey: ['student_results'],
    queryFn: getStudentResults,
  });
};
