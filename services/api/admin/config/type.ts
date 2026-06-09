export const TERM_ENUMS = ['FIRST_TERM', 'SECOND_TERM', 'THIRD_TERM'] as const;
export type TermEnum = (typeof TERM_ENUMS)[number];

export const TERM_STATUSES = ['CURRENT', 'UPCOMING', 'COMPLETED'] as const;
export type TermStatus = (typeof TERM_STATUSES)[number];

export const HOLIDAY_TYPES = ['PUBLIC', 'SCHOOL', 'RELIGIOUS'] as const;
export type HolidayType = (typeof HOLIDAY_TYPES)[number];

export interface Session {
  id: string;
  session: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Term {
  id: string;
  term: TermEnum;
  status: TermStatus;
  startDate: string;
  endDate: string;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionWithTerms extends Session {
  terms: Term[];
}

export interface Holiday {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  type: HolidayType;
  calendarId: string;
}

export interface AcademicCalendar {
  id: string;
  sessionId: string;
  termId: string;
  academicYear: string;
  term: TermEnum;
  startDate: string;
  endDate: string;
  holidays: Holiday[];
  createdAt: string;
  updatedAt: string;
}

export interface PromotionPolicy {
  id: string;
  sessionId: string;
  termId: string;
  academicYear: string;
  term: TermEnum;
  passMark: number;
  creditMark: number;
  distinctionMark: number;
  minAttendancePercentage: number;
  maxFailedSubjects: number;
  maxStudentsPerClass: number;
  requireParentalConsent: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- Request payloads ---

export type CreateSessionPayload = Pick<Session, 'session'>;
export type UpdateSessionPayload = Partial<CreateSessionPayload>;

export type CreateTermPayload = {
  term: TermEnum;
  status: TermStatus;
  startDate: string;
  endDate: string;
  sessionId: string;
};
export type UpdateTermPayload = Partial<Omit<CreateTermPayload, 'sessionId'>>;

export type CreateCalendarPayload = {
  sessionId: string;
  termId: string;
  startDate: string;
  endDate: string;
};
export type UpdateCalendarPayload = Partial<
  Pick<CreateCalendarPayload, 'startDate' | 'endDate'>
>;

export type CreateHolidayPayload = {
  calendarId: string;
  name: string;
  startDate: string;
  endDate: string;
  type: HolidayType;
};
export type UpdateHolidayPayload = Partial<Omit<CreateHolidayPayload, 'calendarId'>>;

export type CreatePromotionPolicyPayload = {
  sessionId: string;
  termId: string;
  passMark: number;
  creditMark: number;
  distinctionMark: number;
  minAttendancePercentage: number;
  maxFailedSubjects: number;
  maxStudentsPerClass: number;
  requireParentalConsent: boolean;
};
export type UpdatePromotionPolicyPayload = Partial<
  Omit<CreatePromotionPolicyPayload, 'sessionId' | 'termId'>
>;

// --- API responses ---

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type GetSessionsResponse = ApiResponse<SessionWithTerms[]>;
export type GetSessionResponse = ApiResponse<SessionWithTerms>;
export type GetCalendarsResponse = ApiResponse<AcademicCalendar[]>;
export type GetCalendarResponse = ApiResponse<AcademicCalendar | null>;
export type GetPromotionPoliciesResponse = ApiResponse<PromotionPolicy[]>;
export type GetPromotionPolicyResponse = ApiResponse<PromotionPolicy>;
