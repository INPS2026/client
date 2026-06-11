import {
  HolidayType,
  TermEnum,
  TermStatus,
} from '@/services/api/admin/config/type';

export const TERM_LABELS: Record<TermEnum, string> = {
  FIRST_TERM: 'First Term',
  SECOND_TERM: 'Second Term',
  THIRD_TERM: 'Third Term',
};

export const TERM_STATUS_LABELS: Record<TermStatus, string> = {
  CURRENT: 'Current',
  UPCOMING: 'Upcoming',
  COMPLETED: 'Completed',
};

export const HOLIDAY_TYPE_LABELS: Record<HolidayType, string> = {
  PUBLIC: 'Public Holiday',
  SCHOOL: 'School Break',
  RELIGIOUS: 'Religious Holiday',
  EXAM: 'Exam Period',
};

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function dateRangeDays(start: string, end: string): Date[] {
  const days: Date[] = [];
  const cur = new Date(start);
  const last = new Date(end);
  while (cur <= last) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

export function isDateInRange(date: Date, start: string, end: string) {
  const d = date.toISOString().slice(0, 10);
  return d >= start && d <= end;
}
