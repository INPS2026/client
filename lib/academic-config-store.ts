import {
  AcademicCalendar,
  CreateCalendarPayload,
  CreateHolidayPayload,
  CreatePromotionPolicyPayload,
  CreateSessionPayload,
  CreateTermPayload,
  Holiday,
  PromotionPolicy,
  Session,
  SessionWithTerms,
  Term,
  UpdateCalendarPayload,
  UpdateHolidayPayload,
  UpdatePromotionPolicyPayload,
  UpdateSessionPayload,
  UpdateTermPayload,
} from '@/services/api/admin/config/type';

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

const session2023: Session = {
  id: 'sess-2023',
  session: '2023/2024',
  isActive: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const session2024: Session = {
  id: 'sess-2024',
  session: '2024/2025',
  isActive: true,
  createdAt: '2024-08-01T00:00:00.000Z',
  updatedAt: '2024-08-01T00:00:00.000Z',
};

let sessions: Session[] = [session2023, session2024];

let terms: Term[] = [
  {
    id: 'term-2023-1',
    term: 'FIRST_TERM',
    status: 'COMPLETED',
    startDate: '2023-09-01',
    endDate: '2023-12-15',
    sessionId: session2023.id,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'term-2023-2',
    term: 'SECOND_TERM',
    status: 'COMPLETED',
    startDate: '2024-01-08',
    endDate: '2024-04-05',
    sessionId: session2023.id,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'term-2023-3',
    term: 'THIRD_TERM',
    status: 'COMPLETED',
    startDate: '2024-04-22',
    endDate: '2024-07-19',
    sessionId: session2023.id,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'term-2024-1',
    term: 'FIRST_TERM',
    status: 'CURRENT',
    startDate: '2024-09-02',
    endDate: '2024-12-13',
    sessionId: session2024.id,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'term-2024-2',
    term: 'SECOND_TERM',
    status: 'UPCOMING',
    startDate: '2025-01-06',
    endDate: '2025-04-04',
    sessionId: session2024.id,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 'term-2024-3',
    term: 'THIRD_TERM',
    status: 'UPCOMING',
    startDate: '2025-04-21',
    endDate: '2025-07-18',
    sessionId: session2024.id,
    createdAt: now(),
    updatedAt: now(),
  },
];

let calendars: AcademicCalendar[] = [
  {
    id: 'cal-2024-1',
    sessionId: session2024.id,
    termId: 'term-2024-1',
    academicYear: session2024.session,
    term: 'FIRST_TERM',
    startDate: '2024-09-02',
    endDate: '2024-12-13',
    holidays: [
      {
        id: 'hol-1',
        name: 'Independence Day',
        startDate: '2024-10-01',
        endDate: '2024-10-01',
        type: 'PUBLIC',
        calendarId: 'cal-2024-1',
      },
      {
        id: 'hol-2',
        name: 'Mid-Term Break',
        startDate: '2024-10-28',
        endDate: '2024-11-01',
        type: 'SCHOOL',
        calendarId: 'cal-2024-1',
      },
      {
        id: 'hol-3',
        name: 'Christmas Break',
        startDate: '2024-12-20',
        endDate: '2025-01-03',
        type: 'SCHOOL',
        calendarId: 'cal-2024-1',
      },
    ],
    createdAt: now(),
    updatedAt: now(),
  },
];

let policies: PromotionPolicy[] = [
  {
    id: 'pol-2024-1',
    sessionId: session2024.id,
    termId: 'term-2024-1',
    academicYear: session2024.session,
    term: 'FIRST_TERM',
    passMark: 40,
    creditMark: 55,
    distinctionMark: 75,
    minAttendancePercentage: 75,
    maxFailedSubjects: 2,
    maxStudentsPerClass: 35,
    requireParentalConsent: true,
    createdAt: now(),
    updatedAt: now(),
  },
];

function withTerms(session: Session): SessionWithTerms {
  return {
    ...session,
    terms: terms
      .filter((t) => t.sessionId === session.id)
      .sort((a, b) => a.startDate.localeCompare(b.startDate)),
  };
}

export const academicConfigStore = {
  getSessions(): SessionWithTerms[] {
    return sessions
      .map(withTerms)
      .sort((a, b) => b.session.localeCompare(a.session));
  },

  createSession(payload: CreateSessionPayload): SessionWithTerms {
    const created: Session = {
      id: uid(),
      session: payload.session,
      isActive: sessions.length === 0,
      createdAt: now(),
      updatedAt: now(),
    };
    sessions = [created, ...sessions];
    return withTerms(created);
  },

  updateSession(id: string, payload: UpdateSessionPayload): SessionWithTerms {
    const index = sessions.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Session not found');
    sessions[index] = {
      ...sessions[index],
      ...payload,
      updatedAt: now(),
    };
    return withTerms(sessions[index]);
  },

  deleteSession(id: string): void {
    const session = sessions.find((s) => s.id === id);
    if (!session) throw new Error('Session not found');
    if (session.isActive) throw new Error('Cannot delete the active session');
    terms = terms.filter((t) => t.sessionId !== id);
    calendars = calendars.filter((c) => c.sessionId !== id);
    policies = policies.filter((p) => p.sessionId !== id);
    sessions = sessions.filter((s) => s.id !== id);
  },

  setActiveSession(id: string): SessionWithTerms {
    sessions = sessions.map((s) => ({
      ...s,
      isActive: s.id === id,
      updatedAt: s.id === id ? now() : s.updatedAt,
    }));
    const session = sessions.find((s) => s.id === id);
    if (!session) throw new Error('Session not found');
    return withTerms(session);
  },

  createTerm(payload: CreateTermPayload): Term {
    const created: Term = {
      id: uid(),
      ...payload,
      status: 'UPCOMING',
      createdAt: now(),
      updatedAt: now(),
    };
    terms = [...terms, created];
    return created;
  },

  updateTerm(id: string, payload: UpdateTermPayload): Term {
    const index = terms.findIndex((t) => t.id === id);
    if (index === -1) throw new Error('Term not found');
    terms[index] = { ...terms[index], ...payload, updatedAt: now() };
    return terms[index];
  },

  deleteTerm(id: string): void {
    calendars = calendars.filter((c) => c.termId !== id);
    policies = policies.filter((p) => p.termId !== id);
    terms = terms.filter((t) => t.id !== id);
  },

  getCalendars(sessionId?: string, termId?: string): AcademicCalendar[] {
    return calendars.filter(
      (c) =>
        (!sessionId || c.sessionId === sessionId) &&
        (!termId || c.termId === termId),
    );
  },

  getCalendar(sessionId: string, termId: string): AcademicCalendar | null {
    return (
      calendars.find((c) => c.sessionId === sessionId && c.termId === termId) ??
      null
    );
  },

  createCalendar(payload: CreateCalendarPayload): AcademicCalendar {
    const session = sessions.find((s) => s.id === payload.sessionId);
    const term = terms.find((t) => t.id === payload.termId);
    if (!session || !term) throw new Error('Session or term not found');

    const existing = this.getCalendar(payload.sessionId, payload.termId);
    if (existing)
      throw new Error('Calendar already exists for this session and term');

    const created: AcademicCalendar = {
      id: uid(),
      sessionId: payload.sessionId,
      termId: payload.termId,
      academicYear: session.session,
      term: term.term,
      startDate: payload.startDate,
      endDate: payload.endDate,
      holidays: [],
      createdAt: now(),
      updatedAt: now(),
    };
    calendars = [...calendars, created];
    return created;
  },

  updateCalendar(id: string, payload: UpdateCalendarPayload): AcademicCalendar {
    const index = calendars.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Calendar not found');
    calendars[index] = {
      ...calendars[index],
      ...payload,
      updatedAt: now(),
    };
    return calendars[index];
  },

  deleteCalendar(id: string): void {
    calendars = calendars.filter((c) => c.id !== id);
  },

  createHoliday(payload: CreateHolidayPayload): Holiday {
    const calendar = calendars.find((c) => c.id === payload.calendarId);
    if (!calendar) throw new Error('Calendar not found');
    const created: Holiday = { id: uid(), ...payload };
    calendar.holidays = [...calendar.holidays, created];
    calendar.updatedAt = now();
    return created;
  },

  updateHoliday(id: string, payload: UpdateHolidayPayload): Holiday {
    for (const calendar of calendars) {
      const index = calendar.holidays.findIndex((h) => h.id === id);
      if (index !== -1) {
        calendar.holidays[index] = {
          ...calendar.holidays[index],
          ...payload,
        };
        calendar.updatedAt = now();
        return calendar.holidays[index];
      }
    }
    throw new Error('Holiday not found');
  },

  deleteHoliday(id: string): void {
    for (const calendar of calendars) {
      const before = calendar.holidays.length;
      calendar.holidays = calendar.holidays.filter((h) => h.id !== id);
      if (calendar.holidays.length !== before) {
        calendar.updatedAt = now();
        return;
      }
    }
    throw new Error('Holiday not found');
  },

  getPromotionPolicies(sessionId?: string, termId?: string): PromotionPolicy[] {
    return policies.filter(
      (p) =>
        (!sessionId || p.sessionId === sessionId) &&
        (!termId || p.termId === termId),
    );
  },

  createPromotionPolicy(
    payload: CreatePromotionPolicyPayload,
  ): PromotionPolicy {
    const session = sessions.find((s) => s.id === payload.sessionId);
    const term = terms.find((t) => t.id === payload.termId);
    if (!session || !term) throw new Error('Session or term not found');

    const existing = policies.find(
      (p) => p.sessionId === payload.sessionId && p.termId === payload.termId,
    );
    if (existing) {
      throw new Error(
        'Promotion policy already exists for this session and term',
      );
    }

    const created: PromotionPolicy = {
      id: uid(),
      academicYear: session.session,
      term: term.term,
      ...payload,
      createdAt: now(),
      updatedAt: now(),
    };
    policies = [...policies, created];
    return created;
  },

  updatePromotionPolicy(
    id: string,
    payload: UpdatePromotionPolicyPayload,
  ): PromotionPolicy {
    const index = policies.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Promotion policy not found');
    policies[index] = { ...policies[index], ...payload, updatedAt: now() };
    return policies[index];
  },

  deletePromotionPolicy(id: string): void {
    policies = policies.filter((p) => p.id !== id);
  },
};
