import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createStaff,
  deactivateStaff,
  getAllStaffs,
  reactivateStaff,
  resetStaffPassword,
  updateStaff,
} from './staff.service';
import { GetAllStaffsRequestParams } from '../../../../types/staff';

export const useAllStaffsQuery = (params?: GetAllStaffsRequestParams) => {
  return useQuery({
    queryKey: ['all_staffs', params],
    queryFn: () => getAllStaffs(params),
  });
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

export const useResetStaffPasswordMutation = () => {
  return useMutation({
    mutationKey: ['reset_staff_password'],
    mutationFn: resetStaffPassword,
  });
};

export const useDeactivateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deactivate_staff'],
    mutationFn: deactivateStaff,
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: ['all_staffs'],
      });
    },
  });
};

export const useReactivateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reactivate_staff'],
    mutationFn: reactivateStaff,
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: ['all_staffs'],
      });
    },
  });
};
