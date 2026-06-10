'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useCalendars,
  useCreateCalendar,
  useCreateHoliday,
  useDeleteHoliday,
  useSessions,
  useUpdateCalendar,
  useUpdateHoliday,
} from '@/services/api/admin/config/config.hook';
import { Holiday } from '@/services/api/admin/config/type';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  CalendarDays,
  LayoutGrid,
  List,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { CalendarFormDialog, HolidayFormDialog } from './forms';
import {
  dateRangeDays,
  formatDate,
  HOLIDAY_TYPE_LABELS,
  isDateInRange,
  TERM_LABELS,
} from './utils';

export function AcademicCalendarTab() {
  const { data: sessionsData, isLoading: sessionsLoading } = useSessions();
  const sessions = sessionsData?.data ?? [];

  const [sessionId, setSessionId] = useState('');
  const [termId, setTermId] = useState('');
  const [holidayView, setHolidayView] = useState<'list' | 'calendar'>('list');
  const [calendarDialog, setCalendarDialog] = useState(false);
  const [holidayDialog, setHolidayDialog] = useState<{
    open: boolean;
    holiday?: Holiday;
  }>({ open: false });
  const [deleteHolidayId, setDeleteHolidayId] = useState<string | null>(null);

  const selectedSession = sessions.find((s) => s.id === sessionId);
  const terms = selectedSession?.terms ?? [];
  const selectedTerm = terms.find((t) => t.id === termId);

  useEffect(() => {
    if (!sessionId && sessions.length > 0) {
      const active = sessions.find((s) => s.isActive) ?? sessions[0];
      setSessionId(active.id);
      setTermId(active.terms[0]?.id ?? '');
    }
  }, [sessions, sessionId]);

  useEffect(() => {
    if (termId && !terms.some((t) => t.id === termId)) {
      setTermId(terms[0]?.id ?? '');
    }
  }, [terms, termId]);

  const {
    data: calendarData,
    isLoading: calendarLoading,
    isError,
    error,
    refetch,
  } = useCalendars(sessionId, termId);

  const createCalendar = useCreateCalendar();
  const updateCalendar = useUpdateCalendar();
  const createHoliday = useCreateHoliday();
  const updateHoliday = useUpdateHoliday();
  const deleteHoliday = useDeleteHoliday();

  const calendars = calendarData?.data ?? [];

  const selectedCalendar = useMemo(() => {
    if (!selectedSession || !selectedTerm) return null;
    return (
      calendars.find(
        (c) =>
          c.academicYear === selectedSession.session &&
          c.term === selectedTerm.term,
      ) ?? null
    );
  }, [calendars, selectedSession, selectedTerm]);

  const holidayDates = useMemo(() => {
    if (!selectedCalendar) return [];
    return selectedCalendar.holidays.flatMap((h) =>
      dateRangeDays(h.startDate, h.endDate),
    );
  }, [selectedCalendar]);

  const holidayModifiers = useMemo(
    () => ({
      holiday: holidayDates,
    }),
    [holidayDates],
  );

  if (sessionsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDays />
          </EmptyMedia>
          <EmptyTitle>No sessions available</EmptyTitle>
          <EmptyDescription>
            Create an academic session and terms first under Sessions & Terms.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <Select value={sessionId} onValueChange={setSessionId}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Select session" />
          </SelectTrigger>
          <SelectContent>
            {sessions.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.session}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={termId}
          onValueChange={setTermId}
          disabled={!terms.length}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Select term" />
          </SelectTrigger>
          <SelectContent>
            {terms.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {TERM_LABELS[t.term]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {calendarLoading && <Skeleton className="h-64 w-full rounded-xl" />}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Failed to load calendar</AlertTitle>
          <AlertDescription>
            {(error as { message?: string })?.message ?? 'Unknown error'}
          </AlertDescription>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </Alert>
      )}

      {!calendarLoading &&
        !isError &&
        !selectedCalendar &&
        sessionId &&
        termId && (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarDays />
              </EmptyMedia>
              <EmptyTitle>No calendar for this session & term</EmptyTitle>
              <EmptyDescription>
                Create an academic calendar linked to the selected session and
                term.
              </EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => setCalendarDialog(true)}>
              <Plus className="w-4 h-4" /> Create Calendar
            </Button>
          </Empty>
        )}

      {selectedCalendar && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div>
              <p className="font-semibold text-foreground">
                {selectedCalendar.academicYear} ·{' '}
                {TERM_LABELS[selectedCalendar.term]}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDate(selectedCalendar.startDate)} –{' '}
                {formatDate(selectedCalendar.endDate)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCalendarDialog(true)}
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Dates
              </Button>
              <Button
                size="sm"
                onClick={() => setHolidayDialog({ open: true })}
              >
                <Plus className="w-3.5 h-3.5" /> Add Holiday
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-foreground">
              Holidays ({selectedCalendar.holidays.length})
            </p>
            <div className="flex rounded-lg border border-border p-0.5">
              <button
                type="button"
                onClick={() => setHolidayView('list')}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5',
                  holidayView === 'list'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setHolidayView('calendar')}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5',
                  holidayView === 'calendar'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Calendar
              </button>
            </div>
          </div>

          {holidayView === 'list' && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              {selectedCalendar.holidays.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No holidays added yet.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                        Name
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                        Period
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                        Type
                      </th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCalendar.holidays.map((holiday) => (
                      <tr
                        key={holiday.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="py-3 px-4 font-medium">
                          {holiday.name}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {formatDate(holiday.startDate)}
                          {holiday.endDate !== holiday.startDate &&
                            ` – ${formatDate(holiday.endDate)}`}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="secondary" className="text-xs">
                            {HOLIDAY_TYPE_LABELS[holiday.type]}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setHolidayDialog({ open: true, holiday })
                              }
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() => setDeleteHolidayId(holiday.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {holidayView === 'calendar' && (
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="rounded-xl border border-border bg-card p-4 w-fit mx-auto lg:mx-0">
                <Calendar
                  mode="single"
                  defaultMonth={new Date(selectedCalendar.startDate)}
                  modifiers={holidayModifiers}
                  modifiersClassNames={{
                    holiday: 'bg-amber-100 text-amber-900 rounded-md',
                  }}
                  disabled={(date) =>
                    !isDateInRange(
                      date,
                      selectedCalendar.startDate,
                      selectedCalendar.endDate,
                    )
                  }
                />
              </div>
              <div className="flex-1 space-y-2">
                {selectedCalendar.holidays.map((holiday) => (
                  <div
                    key={holiday.id}
                    className="rounded-lg border border-border px-3 py-2 text-sm"
                  >
                    <p className="font-medium">{holiday.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(holiday.startDate)}
                      {holiday.endDate !== holiday.startDate &&
                        ` – ${formatDate(holiday.endDate)}`}
                      {' · '}
                      {HOLIDAY_TYPE_LABELS[holiday.type]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <CalendarFormDialog
        open={calendarDialog}
        onOpenChange={setCalendarDialog}
        defaults={
          selectedCalendar
            ? {
                startDate: selectedCalendar.startDate,
                endDate: selectedCalendar.endDate,
              }
            : selectedTerm
              ? {
                  startDate: selectedTerm.startDate,
                  endDate: selectedTerm.endDate,
                }
              : undefined
        }
        onSubmit={async (v) => {
          if (selectedCalendar) {
            const res = await updateCalendar.mutateAsync({
              id: selectedCalendar.id,
              data: v,
            });
            toast.success(res.message);
          } else {
            const res = await createCalendar.mutateAsync({
              academicYear: selectedSession?.session ?? '',
              term: selectedTerm?.term ?? 'FIRST_TERM',
              ...v,
            });
            toast.success(res.message);
          }
        }}
        isPending={createCalendar.isPending || updateCalendar.isPending}
      />

      <HolidayFormDialog
        open={holidayDialog.open}
        onOpenChange={(open) => setHolidayDialog((h) => ({ ...h, open }))}
        defaults={
          holidayDialog.holiday
            ? {
                name: holidayDialog.holiday.name,
                startDate: holidayDialog.holiday.startDate,
                endDate: holidayDialog.holiday.endDate,
                type: holidayDialog.holiday.type,
              }
            : undefined
        }
        onSubmit={async (v) => {
          if (!selectedCalendar) return;
          if (holidayDialog.holiday) {
            const res = await updateHoliday.mutateAsync({
              id: holidayDialog.holiday.id,
              data: v,
            });
            toast.success(res.message);
          } else {
            const res = await createHoliday.mutateAsync({
              calendarId: selectedCalendar.id,
              ...v,
            });
            toast.success(res.message);
          }
        }}
        isPending={createHoliday.isPending || updateHoliday.isPending}
      />

      <AlertDialog
        open={!!deleteHolidayId}
        onOpenChange={(open) => !open && setDeleteHolidayId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete holiday?</AlertDialogTitle>
            <AlertDialogDescription>
              This holiday will be removed from the academic calendar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteHolidayId) return;
                const res = await deleteHoliday.mutateAsync(deleteHolidayId);
                toast.success(res.message);
                setDeleteHolidayId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
