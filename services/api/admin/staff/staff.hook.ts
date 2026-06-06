import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createStaff, getAllStaffs, updateStaff } from './staff.service';

export const useAllStaffsQuery = () => {
  return useQuery({ queryKey: ['all_staffs'], queryFn: getAllStaffs });
};

export const useCreateStaffMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create_staff'],
    mutationFn: createStaff,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['all_staffs'] });
    },
  });
};

export const useUpdateStaffMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['update_staff'],
    mutationFn: updateStaff,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['all_staffs'] });
    },
  });
};
