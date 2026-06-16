import { request } from '@/lib/axios';
import {
  CreateEnrollmentPayload,
  CreateEnrollmentResponse,
} from '@/types/enrollment';
import {
  AssignStudentToSectionPayload,
  RunPromotionResponse,
  TransferEnrollmentPayload,
  VerifyPromotionResponse,
} from '../../../../types/assignment';

export const createEnrollment = async (
  payload: CreateEnrollmentPayload,
): Promise<CreateEnrollmentResponse> => {
  const res = await request({
    url: '/admin/enrollment',
    method: 'POST',
    data: payload,
  });
  return res;
};

export const getEnrollmentsByStudentId = async (studentId: string) => {
  const res = await request({
    url: `/admin/enrollment/student/${studentId}`,
    method: 'GET',
  });
  return res;
};
export const getEnrollmentsByClassId = async (classId: string) => {
  const res = await request({
    url: `/admin/enrollment/class/${classId}`,
    method: 'GET',
  });
  return res;
};
export const getEnrollmentsBySectionId = async (sectionId: string) => {
  const res = await request({
    url: `/admin/enrollment/section/${sectionId}`,
    method: 'GET',
  });
  return res;
};

export const transferEnrollment = async (
  enrollmentId: string,
  payload: TransferEnrollmentPayload,
) => {
  const res = await request({
    url: `/admin/enrollment/${enrollmentId}/transfer`,
    method: 'PATCH',
    data: payload,
  });
  return res;
};

export const assignStudentToSection = async (
  enrollmentId: string,
  payload: AssignStudentToSectionPayload,
) => {
  const res = await request({
    url: `/admin/enrollment/${enrollmentId}/assign`,
    method: 'PATCH',
    data: payload,
  });
  return res;
};

export const verifyPromotion = async (
  sessionId: string,
): Promise<VerifyPromotionResponse> => {
  const res = await request({
    url: `/admin/enrollment/promotion/${sessionId}/verify`,
    method: 'GET',
  });
  return res;
};

export const runPromotion = async (
  sessionId: string,
): Promise<RunPromotionResponse> => {
  const res = await request({
    url: `/admin/enrollment/promotion/${sessionId}/run`,
    method: 'POST',
  });
  return res;
};
