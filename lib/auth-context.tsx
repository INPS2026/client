'use client';

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { type Role } from '@/lib/mock-data';
import TokenService from '@/services/token-service';
import { useCurrentStaff } from '@/services/api/admin/auth/auth.hook';
import {
  QueryObserverResult,
  RefetchOptions,
  useQueryClient,
} from '@tanstack/react-query';
import { Staff } from '@/services/api/admin/auth/types';

export const roleLabels: Record<Role, string> = {
  CLASS_TEACHER: 'Class Teacher',
  SUBJECT_TEACHER: 'Subject Teacher',
  ADMIN: 'Administrator',
  HEAD_TEACHER: 'Head Teacher',
  BURSARY: 'Bursary',
  STOREKEEPER: 'Storekeeper',
  SUPPORT: 'Support Staff',
};

export const roleColors: Record<Role, string> = {
  HEAD_TEACHER: 'bg-violet-100 text-violet-700',
  ADMIN: 'bg-blue-100 text-blue-700',
  CLASS_TEACHER: 'bg-teal-100 text-teal-700',
  SUBJECT_TEACHER: 'bg-emerald-100 text-emerald-700',
  BURSARY: 'bg-amber-100 text-amber-700',
  STOREKEEPER: 'bg-orange-100 text-orange-700',
  SUPPORT: 'bg-slate-100 text-slate-700',
};

// Role-based nav access
export const roleNav: Record<Role, string[]> = {
  HEAD_TEACHER: [
    'overview',
    'students',
    'staff',
    'attendance',
    'gradebook',
    'timetable',
    'fees',
    'store',
    'communication',
    'academic-config',
  ],
  ADMIN: [
    'overview',
    'students',
    'staff',
    'attendance',
    'timetable',
    'fees',
    'communication',
    'academic-config',
  ],
  CLASS_TEACHER: [
    'overview',
    'students',
    'attendance',
    'gradebook',
    'timetable',
    'communication',
  ],
  SUBJECT_TEACHER: [
    'overview',
    'students',
    'gradebook',
    'timetable',
    'communication',
  ],
  BURSARY: ['overview', 'students', 'fees', 'communication'],
  STOREKEEPER: ['overview', 'store', 'communication'],
  SUPPORT: ['overview', 'communication'],
};

interface StaffAuthContextValue {
  user: (Staff & { name: string }) | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetchUser: (
    options?: RefetchOptions | undefined,
  ) => Promise<QueryObserverResult<any, Error>>;
  logout: () => void;
  onLoginSuccess: (token: string) => void;
}

const StaffAuthContext = createContext<StaffAuthContextValue | null>(null);

export function StaffAuthProvider({ children }: { children: ReactNode }) {
  const [storedToken, setStoredToken] = useState<string | null>(
    () => TokenService.getAccessToken() ?? null,
  );
  const { data: user, isLoading, isError, error, refetch } = useCurrentStaff();
  const queryClient = useQueryClient();

  const logout = useCallback(() => {
    TokenService.clear();
    setStoredToken(null);
    queryClient.removeQueries({ queryKey: ['current-staff'] });
  }, [queryClient]);

  const value: StaffAuthContextValue = {
    user: user?.data
      ? {
          ...user?.data,
          name: (user?.data?.firstName ?? '').concat(
            ' ',
            user?.data?.lastName ?? '',
          ),
        }
      : null,
    isAuthenticated: !!storedToken,
    isLoading,
    isError,
    error,
    refetchUser: refetch,
    logout,
    onLoginSuccess(token) {
      setStoredToken(token);
    },
  };

  return (
    <StaffAuthContext.Provider value={value}>
      {children}
    </StaffAuthContext.Provider>
  );
}

export function useStaffAuth() {
  const ctx = useContext(StaffAuthContext);
  if (!ctx)
    throw new Error('useStaffAuth must be used within StaffAuthProvider');
  return ctx;
}
