import { useQuery } from '@tanstack/react-query';
import { getAllStaffs } from './staff.service';

export const useAllStaffsQuery = () => {
  return useQuery({ queryKey: ['all_staffs'], queryFn: getAllStaffs });
};
