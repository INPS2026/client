import { ApiResponse } from '@/types/api';
import { Student } from './student';
import { Session, Term } from './school-config';
import { Staff } from './staff';
import { Subject } from './subject';
import { TermEnum } from '@/lib/constants';

export interface Result {
  subjectId: string;
  staffId: string;
  termId: string;
  sessionId: string;
  ca1Score: number;
  ca2Score: number;
  examScore: number;
  total: number;
  grade: string;
  position: number;
  overallPosition: number;
  classAverage: number;
  subjectTeacherRemark: string;
  classTeacherRemark: string;
  headTeacherRemark: string;
  isVerified: boolean;
  verifiedById: boolean;
  verifiedAt: string;
  createdAt: string;
  updatedAt: string;
  student: Pick<Student, 'admissionNumber' | 'firstName' | 'lastName'>;
  subject: Pick<Subject, 'subjectName' | 'subjectCode'>;
  term: Pick<Term, 'term'>;
  session: Pick<Session, 'session'>;
  staff: Pick<Staff, 'firstName' | 'lastName'>;
}

export interface UploadResultForStudentRecord {
  studentId: string;
  ca1Score: number; // max score 30
  ca2Score: number; // max score 30
  examScore: number; // max score 40
  subjectTeacherRemark: string;
}

export interface UploadResultForStudentPayload extends UploadResultForStudentRecord {
  sectionId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
}

export interface BulkUploadResultsForStudentsPayload {
  sectionId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
  records: UploadResultForStudentRecord[];
}

export interface RecalculateSubjectPositionsPayload {
  sectionId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
}

export interface SubmitBehavioralRatingsPayload {
  studentId: string;
  sectionId: string;
  academicYear: string;
  term: TermEnum;
  ratings: {
    traitId: string;
    score: number;
  }[];
}

export interface SubmitNurseryAssessmentPayload {
  studentId: string;
  sectionId: string;
  academicYear: string;
  term: TermEnum;
  assessments: {
    itemId: string;
    rating: string;
  }[];
}

export interface AddHeadTeacherRemarkForStudentInTermPayload {
  termId: string;
  sessionId: string;
  remark: string;
}

export interface AddClassTeacherRemarkToResultPayload {
  remark: string;
}

export interface AddHeadTeacherRemarkToResultPayload {
  remark: string;
}

export interface GetStudentResultSheetForTermParams {
  studentId: string;
  termId: string;
  sessionId: string;
}

export interface GetBehavioralRatingsForStudentInTermParams {
  studentId: string;
  academicYear: string;
  term: TermEnum;
}

export interface GetNurseryAssessmentForStudentInTermParams {
  studentId: string;
  academicYear: string;
  term: TermEnum;
}

export type GetStudentResultsResponse = ApiResponse<Result[]>;
