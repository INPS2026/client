'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentStaff, staffLogin } from './auth.service';
import TokenService from '@/services/token-service';

export const useStaffLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['staff_login'],
    mutationFn: staffLogin,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['current_staff'] });
    },
  });
};

export const useCurrentStaff = () => {
  return useQuery({
    queryKey: ['current_staff'],
    queryFn: getCurrentStaff,
    enabled: !!TokenService.getAccessToken(),
  });
};
