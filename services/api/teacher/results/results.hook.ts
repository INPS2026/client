import {
  GetStudentsWithResultsForSubjectParams,
  GetSubjectsAssignedToTeacherParams,
} from '@/types/subject';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addClassTeacherRemarkToResult,
  addHeadTeacherRemarkToAllResults,
  addHeadTeacherRemarkToResult,
  bulkUploadResultsForStudents,
  getBehavioralRatingsForStudentInTerm,
  getBehavioralTraits,
  getNurseryAssessmentForStudentInTerm,
  getNurseryAssessmentItems,
  getStudentResultSheetForTerm,
  getStudentsWithResultsForSubject,
  getSubjectsAssignedToTeacher,
  recalculateSubjectPositions,
  submitBehavioralRatings,
  submitNurseryAssessment,
  uploadResultForStudent,
} from './results.service';
import {
  AddClassTeacherRemarkToResultPayload,
  AddHeadTeacherRemarkForStudentInTermPayload,
  AddHeadTeacherRemarkToResultPayload,
  GetBehavioralRatingsForStudentInTermParams,
  GetNurseryAssessmentForStudentInTermParams,
  GetStudentResultSheetForTermParams,
} from '@/types/result';

const keys = {
  all: ['teacher_results'] as const,
  assigned_subjects: (params: GetSubjectsAssignedToTeacherParams) =>
    [...keys.all, 'assigned_subjects', params] as const,
  students_with_results: (params: GetStudentsWithResultsForSubjectParams) =>
    [...keys.all, 'students_with_results', params] as const,
  student_result_sheet_for_term: (params: GetStudentResultSheetForTermParams) =>
    [...keys.all, 'student_result_sheet_for_term', params] as const,
  behavioral_traits: () => [...keys.all, 'behavioral_traits'] as const,
  behavioral_ratings_for_student_in_term: (
    params: GetBehavioralRatingsForStudentInTermParams,
  ) => [...keys.all, 'behavioral_ratings_for_student_in_term', params] as const,
  nursery_assessment_items: () =>
    [...keys.all, 'nursery_assessment_items'] as const,
  nursery_assessment_for_student_in_term: (
    params: GetNurseryAssessmentForStudentInTermParams,
  ) => [...keys.all, 'nursery_assessment_for_student_in_term', params] as const,
};

export const useGetSubjectAssignedToTeacher = (
  params: GetSubjectsAssignedToTeacherParams,
) =>
  useQuery({
    queryKey: keys.assigned_subjects(params),
    queryFn: () => getSubjectsAssignedToTeacher(params),
    enabled: !!params.academicYear && !!params.term,
  });

export const useGetStudentsWithResultsForSubject = (
  params: GetStudentsWithResultsForSubjectParams,
) =>
  useQuery({
    queryKey: [keys.students_with_results(params)],
    queryFn: () => getStudentsWithResultsForSubject(params),
    enabled:
      !!params.sectionId &&
      !!params.subjectId &&
      !!params.termId &&
      !!params.sessionId,
  });

export const useUploadResultForStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadResultForStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useBulkUploadResultsForStudents = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bulkUploadResultsForStudents,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useRecalculateSubjectPositions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recalculateSubjectPositions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useGetStudentResultSheetForTerm = (
  params: GetStudentResultSheetForTermParams,
) =>
  useQuery({
    queryKey: [keys.student_result_sheet_for_term(params)],
    queryFn: () => getStudentResultSheetForTerm(params),
    enabled: !!params.studentId && !!params.termId && !!params.sessionId,
  });

export const useGetBehavioralTraits = () =>
  useQuery({
    queryKey: [keys.behavioral_traits],
    queryFn: () => getBehavioralTraits(),
  });

export const useSubmitBehavioralRatings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitBehavioralRatings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useGetBehavioralRatingsForStudentInTerm = (
  params: GetBehavioralRatingsForStudentInTermParams,
) =>
  useQuery({
    queryKey: [keys.behavioral_ratings_for_student_in_term(params)],
    queryFn: () => getBehavioralRatingsForStudentInTerm(params),
    enabled: !!params.studentId && !!params.academicYear && !!params.term,
  });

export const useGetNurseryAssessmentItems = () =>
  useQuery({
    queryKey: [keys.nursery_assessment_items],
    queryFn: () => getNurseryAssessmentItems(),
  });

export const useSubmitNurseryAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitNurseryAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useGetNurseryAssessmentForStudentInTerm = (
  params: GetNurseryAssessmentForStudentInTermParams,
) =>
  useQuery({
    queryKey: [keys.nursery_assessment_for_student_in_term(params)],
    queryFn: () => getNurseryAssessmentForStudentInTerm(params),
    enabled: !!params.studentId && !!params.academicYear && !!params.term,
  });

export const useAddHeadTeacherRemarkToAllResults = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      data,
    }: {
      studentId: string;
      data: AddHeadTeacherRemarkForStudentInTermPayload;
    }) => addHeadTeacherRemarkToAllResults(studentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useAddClassTeacherRemarkToResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      resultId,
      data,
    }: {
      resultId: string;
      data: AddClassTeacherRemarkToResultPayload;
    }) => addClassTeacherRemarkToResult(resultId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};

export const useAddHeadTeacherRemarkToResult = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      resultId,
      data,
    }: {
      resultId: string;
      data: AddHeadTeacherRemarkToResultPayload;
    }) => addHeadTeacherRemarkToResult(resultId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
};
