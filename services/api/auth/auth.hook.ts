'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentStaff, staffLogin } from './auth.service';
import TokenService from '@/services/token-service';

export const useStaffLoginMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['staff-login'],
    mutationFn: staffLogin,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['current-staff'] });
    },
  });
};

export const useCurrentStaff = () => {
  return useQuery({
    queryKey: ['current-staff'],
    queryFn: getCurrentStaff,
    enabled: !!TokenService.getAccessToken(),
  });
};
