import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createStaff,
  deactivateStaff,
  getAllStaffs,
  reactivateStaff,
  resetStaffPassword,
  updateStaff,
} from './staff.service';
import { GetAllStaffsRequestParams, Staff, TeacherStaff } from '@/types/staff';
import { Role, ROLES } from '@/lib/constants';
import { useMemo } from 'react';

const keys = {
  all: ['admin_staffs'] as const,
  list: (params?: GetAllStaffsRequestParams) => [...keys.all, params] as const,
  role: (role: Role, params?: Omit<GetAllStaffsRequestParams, 'role'>) =>
    [...keys.all, 'role', role, params] as const,
};

export const useGetAllStaffs = (params?: GetAllStaffsRequestParams) => {
  return useQuery({
    queryKey: keys.list(params),
    queryFn: () => getAllStaffs(params),
  });
};

export const useCreateStaffMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createStaff,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useUpdateStaffMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStaff,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useResetStaffPasswordMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetStaffPassword,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useDeactivateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateStaff,
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: keys.all,
      });
    },
  });
};

export const useReactivateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reactivateStaff,
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: keys.all,
      });
    },
  });
};

const teacherRoles = ROLES.filter((role) => role.includes('TEACHER')) as Role[];

export const useGetTeachers = (
  params?: Omit<GetAllStaffsRequestParams, 'role'>,
) => {
  const queries = useQueries({
    queries: teacherRoles.map((role) => ({
      queryKey: keys.role(role, params),
      queryFn: () => getAllStaffs({ role, ...params }),
    })),
  });

  const isLoading = queries.some((query) => query.isLoading);
  const error = queries.find((query) => query.isError)?.error as
    | { message?: string }
    | undefined;

  const allTeachers = useMemo(() => {
    const merged = queries.flatMap((query, idx) => {
      const role = teacherRoles[idx];
      return (query.data?.data ?? [])
        .filter((staff) => staff.role.includes('TEACHER'))
        .map((staff) => ({ ...staff, sourceRole: role }));
    });

    const uniqueByStaffId = new Map<string, TeacherStaff>();
    for (const teacher of merged) {
      uniqueByStaffId.set(teacher.staffId, teacher);
    }
    return Array.from(uniqueByStaffId.values());
  }, [queries]);

  return { isLoading, error, allTeachers };
};
