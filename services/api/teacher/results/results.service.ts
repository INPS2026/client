import { request } from '@/lib/axios';
import {
  AddClassTeacherRemarkToResultPayload,
  AddHeadTeacherRemarkForStudentInTermPayload,
  AddHeadTeacherRemarkToResultPayload,
  BulkUploadResultsForStudentsPayload,
  GetBehavioralRatingsForStudentInTermParams,
  GetNurseryAssessmentForStudentInTermParams,
  GetStudentResultSheetForTermParams,
  RecalculateSubjectPositionsPayload,
  SubmitBehavioralRatingsPayload,
  SubmitNurseryAssessmentPayload,
  UploadResultForStudentPayload,
} from '@/types/result';
import {
  GetStudentsWithResultsForSubjectParams,
  GetSubjectsAssignedToTeacherParams,
} from '@/types/subject';

// Get all subjects assigned to a teacher (mark book)
export const getSubjectsAssignedToTeacher = async (
  params: GetSubjectsAssignedToTeacherParams,
) => {
  const res = await request({
    url: '/teacher/results/subjects',
    method: 'GET',
    params,
  });
  return res;
};

// Get students in a section with their existing results for a subject. Teacher must be assigned to the subject in the section
export const getStudentsWithResultsForSubject = async ({
  sectionId,
  subjectId,
  ...params
}: GetStudentsWithResultsForSubjectParams) => {
  const res = await request({
    url: `/teacher/results/section/${sectionId}/subject/${subjectId}/students`,
    method: 'GET',
    params,
  });
  return res;
};

// Upload result for one student
export const uploadResultForStudent = async (
  data: UploadResultForStudentPayload,
) => {
  const res = await request({
    url: '/teacher/results',
    method: 'POST',
    data,
  });
  return res;
};

// Bulk upload results for multiple students in a section for a subject
export const bulkUploadResultsForStudents = async (
  data: BulkUploadResultsForStudentsPayload,
) => {
  const res = await request({
    url: '/teacher/results/bulk',
    method: 'POST',
    data,
  });
  return res;
};

// Recalculate subject positions, class average, and overall positions
export const recalculateSubjectPositions = async (
  data: RecalculateSubjectPositionsPayload,
) => {
  const res = await request({
    url: '/teacher/results/recalculate',
    method: 'POST',
    data,
  });
  return res;
};

// Get a students result sheet for a term (all subjects)
export const getStudentResultSheetForTerm = async ({
  studentId,
  ...params
}: GetStudentResultSheetForTermParams) => {
  const res = await request({
    url: `/teacher/results/student/${studentId}`,
    method: 'GET',
    params,
  });
  return res;
};

// Get all behavioral traits (for reference when submitting ratings)
export const getBehavioralTraits = async () => {
  const res = await request({ url: '/teacher/results/traits', method: 'GET' });
  return res;
};

// Submit behavioral ratings for a student (class teachers only)
export const submitBehavioralRatings = async (
  data: SubmitBehavioralRatingsPayload,
) => {
  const res = await request({
    url: '/teacher/results/behavioral-ratings',
    method: 'POST',
    data,
  });
  return res;
};

// Get behavioral ratings for a student in a term
export const getBehavioralRatingsForStudentInTerm = async ({
  studentId,
  ...params
}: GetBehavioralRatingsForStudentInTermParams) => {
  const res = await request({
    url: `/teacher/results/behavioral-ratings/student/${studentId}`,
    method: 'GET',
    params,
  });
  return res;
};

// Get all nursery assessment items (for reference when submitting)
export const getNurseryAssessmentItems = async () => {
  const res = await request({
    url: '/teacher/results/nursery/items',
    method: 'GET',
  });
  return res;
};

// Submit nursery assessment for a student (class teachers only)
export const submitNurseryAssessment = async (
  data: SubmitNurseryAssessmentPayload,
) => {
  const res = await request({
    url: '/teacher/results/nursery/submit',
    method: 'POST',
    data,
  });
  return res;
};

// Get nursery assessment for a student in a term
export const getNurseryAssessmentForStudentInTerm = async ({
  studentId,
  ...params
}: GetNurseryAssessmentForStudentInTermParams) => {
  const res = await request({
    url: `/teacher/results/nursery/assessments/student/${studentId}`,
    method: 'GET',
    params,
  });
  return res;
};

// Add one head teacher remark to all results for a student in a term
export const addHeadTeacherRemarkToAllResults = async (
  studentId: string,
  data: AddHeadTeacherRemarkForStudentInTermPayload,
) => {
  const res = await request({
    url: `/teacher/results/student/${studentId}/head-remark`,
    method: 'PATCH',
    data,
  });
  return res;
};

// Add class teacher remark to a result
export const addClassTeacherRemarkToResult = async (
  resultId: string,
  data: AddClassTeacherRemarkToResultPayload,
) => {
  const res = await request({
    url: `/teacher/results/${resultId}/class-remark`,
    method: 'PATCH',
    data,
  });
  return res;
};

// Add head teacher remark to a result (head teacher only)
export const addHeadTeacherRemarkToResult = async (
  resultId: string,
  data: AddHeadTeacherRemarkToResultPayload,
) => {
  const res = await request({
    url: `/teacher/results/${resultId}/head-remark`,
    method: 'PATCH',
    data,
  });
  return res;
};
