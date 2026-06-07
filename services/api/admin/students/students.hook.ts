import { useQuery } from '@tanstack/react-query';
import { getAllStudents } from './students.service';

export const useStudents = () => {
  return useQuery({
    queryKey: ['all_students'],
    queryFn: getAllStudents,
  });
};
