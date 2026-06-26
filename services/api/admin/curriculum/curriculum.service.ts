import { request } from '@/lib/axios';
import {
  AssignSubjectToClassResponse,
  GetSubjectsResponse,
} from '@/types/subject';

export const getAssignedSubjectsForClass = async (
  classId: string,
): Promise<GetSubjectsResponse> => {
  const res = await request({
    url: `/admin/subjects/classes/${classId}/subjects`,
    method: 'GET',
  });
  return res;
};

export const assignSubjectToClass = async (
  classId: string,
  subjectId: string,
  termId: string,
): Promise<AssignSubjectToClassResponse> => {
  const res = await request({
    url: `/admin/subjects/classes/${classId}/subjects/${subjectId}`,
    method: 'POST',
    data: { termId },
  });
  return res;
};

export const deleteSubjectFromCurriculum = async (
  classId: string,
  subjectId: string,
) => {
  const res = await request({
    url: `/admin/subjects/classes/${classId}/subjects/${subjectId}`,
    method: 'DELETE',
  });
  return res;
};
