import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  assignStudentToSection,
  createEnrollment,
  getEnrollmentsByClassId,
  getEnrollmentsBySectionId,
  getEnrollmentsByStudentId,
  runPromotion,
  transferEnrollment,
  verifyPromotion,
} from './enrollment.service';
import {
  AssignStudentToSectionPayload,
  TransferEnrollmentPayload,
} from '../../../../types/assignment';

const keys = {
  all: ['admin_enrollment'] as const,
  student: (id: string) => [...keys.all, 'student', id] as const,
  class: (id: string) => [...keys.all, 'class', id] as const,
  section: (id: string) => [...keys.all, 'section', id] as const,
  promotion: (sessionId: string) =>
    [...keys.all, 'promotion', sessionId] as const,
};

export const useEnrollmentsByStudentId = (id: string) =>
  useQuery({
    queryKey: keys.student(id),
    queryFn: () => getEnrollmentsByStudentId(id),
    enabled: !!id,
  });

export const useEnrollmentsByClassId = (id: string) =>
  useQuery({
    queryKey: keys.class(id),
    queryFn: () => getEnrollmentsByClassId(id),
    enabled: !!id,
  });

export const useEnrollmentsBySectionId = (id: string) =>
  useQuery({
    queryKey: keys.section(id),
    queryFn: () => getEnrollmentsBySectionId(id),
    enabled: !!id,
  });

export const useVerifyPromotion = (sessionId: string) => {
  return useQuery({
    queryKey: keys.promotion(sessionId),
    queryFn: () => verifyPromotion(sessionId),
    enabled: !!sessionId,
  });
};

export const useRunPromotion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: runPromotion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useCreateEnrollment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEnrollment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useTransferEnrollment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: string;
      payload: TransferEnrollmentPayload;
    }) => transferEnrollment(enrollmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useAssignStudentToSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      enrollmentId,
      payload,
    }: {
      enrollmentId: string;
      payload: AssignStudentToSectionPayload;
    }) => assignStudentToSection(enrollmentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
