import { DayOfWeek } from '@/lib/constants';

export interface Schedule {
  id: string;
  sectionId: string;
  subjectId: string;
  staffId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export type CreateSchedulePayload = Omit<Schedule, 'id'>;
