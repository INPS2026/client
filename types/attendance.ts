export interface Record {
  admissionNumber: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  note?: string;
}

export interface MarkAttendancePayload {
  data: string;
  records: Record[];
}

interface GetAttendanceBySummaryParams {
  filter: 'summary';
  date: string;
}
interface GetAttendanceByDateParams {
  filter: 'date';
  startDate: string;
  endDate: string;
}
export type GetAttendanceRequestParams =
  | GetAttendanceBySummaryParams
  | GetAttendanceByDateParams;
