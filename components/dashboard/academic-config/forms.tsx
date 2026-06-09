'use client';

import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  HOLIDAY_TYPES,
  TERM_ENUMS,
  TERM_STATUSES,
  Term,
} from '@/services/api/admin/config/type';
import {
  HOLIDAY_TYPE_LABELS,
  TERM_LABELS,
  TERM_STATUS_LABELS,
} from './utils';

const sessionSchema = z.object({
  session: z
    .string()
    .min(1, 'Session is required')
    .regex(/^\d{4}\/\d{4}$/, 'Use format e.g. 2024/2025'),
});

const termSchema = z
  .object({
    term: z.enum(TERM_ENUMS),
    status: z.enum(TERM_STATUSES),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

const calendarSchema = z
  .object({
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

const holidaySchema = z
  .object({
    name: z.string().min(1, 'Holiday name is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    type: z.enum(HOLIDAY_TYPES),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

const policySchema = z
  .object({
    passMark: z.coerce.number().min(0).max(100),
    creditMark: z.coerce.number().min(0).max(100),
    distinctionMark: z.coerce.number().min(0).max(100),
    minAttendancePercentage: z.coerce.number().min(0).max(100),
    maxFailedSubjects: z.coerce.number().min(0).max(20),
    maxStudentsPerClass: z.coerce.number().min(1).max(100),
    requireParentalConsent: z.boolean(),
  })
  .refine((d) => d.creditMark >= d.passMark, {
    message: 'Credit mark must be >= pass mark',
    path: ['creditMark'],
  })
  .refine((d) => d.distinctionMark >= d.creditMark, {
    message: 'Distinction mark must be >= credit mark',
    path: ['distinctionMark'],
  });

type SessionFormValues = z.infer<typeof sessionSchema>;
type TermFormValues = z.infer<typeof termSchema>;
type CalendarFormValues = z.infer<typeof calendarSchema>;
type HolidayFormValues = z.infer<typeof holidaySchema>;
type PolicyFormValues = z.infer<typeof policySchema>;

export function SessionFormDialog({
  open,
  onOpenChange,
  defaultSession,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultSession?: string;
  onSubmit: (values: SessionFormValues) => Promise<void>;
  isPending?: boolean;
}) {
  const form = useForm<SessionFormValues>({
    resolver: zodResolver(sessionSchema),
    defaultValues: { session: defaultSession ?? '' },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {defaultSession ? 'Edit Session' : 'Create Session'}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await onSubmit(v);
            form.reset();
            onOpenChange(false);
          })}
        >
          <FieldGroup>
            <Controller
              control={form.control}
              name="session"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Academic Session</FieldLabel>
                  <Input {...field} placeholder="2024/2025" />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {defaultSession ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TermFormDialog({
  open,
  onOpenChange,
  term,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  term?: Term;
  onSubmit: (values: TermFormValues) => Promise<void>;
  isPending?: boolean;
}) {
  const form = useForm<TermFormValues>({
    resolver: zodResolver(termSchema),
    defaultValues: {
      term: term?.term ?? 'FIRST_TERM',
      status: term?.status ?? 'UPCOMING',
      startDate: term?.startDate ?? '',
      endDate: term?.endDate ?? '',
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{term ? 'Edit Term' : 'Create Term'}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await onSubmit(v);
            onOpenChange(false);
          })}
        >
          <FieldGroup className="gap-4">
            <Controller
              control={form.control}
              name="term"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Term</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TERM_ENUMS.map((t) => (
                        <SelectItem key={t} value={t}>
                          {TERM_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="status"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Status</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TERM_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {TERM_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Start Date</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="endDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>End Date</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {term ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CalendarFormDialog({
  open,
  onOpenChange,
  defaults,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaults?: CalendarFormValues;
  onSubmit: (values: CalendarFormValues) => Promise<void>;
  isPending?: boolean;
}) {
  const form = useForm<CalendarFormValues>({
    resolver: zodResolver(calendarSchema),
    defaultValues: defaults ?? { startDate: '', endDate: '' },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {defaults ? 'Edit Calendar' : 'Create Calendar'}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await onSubmit(v);
            onOpenChange(false);
          })}
        >
          <FieldGroup className="gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Term Start</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="endDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Term End</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {defaults ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function HolidayFormDialog({
  open,
  onOpenChange,
  defaults,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaults?: HolidayFormValues;
  onSubmit: (values: HolidayFormValues) => Promise<void>;
  isPending?: boolean;
}) {
  const form = useForm<HolidayFormValues>({
    resolver: zodResolver(holidaySchema),
    defaultValues: defaults ?? {
      name: '',
      startDate: '',
      endDate: '',
      type: 'PUBLIC',
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {defaults ? 'Edit Holiday' : 'Add Holiday'}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await onSubmit(v);
            onOpenChange(false);
          })}
        >
          <FieldGroup className="gap-4">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Holiday Name</FieldLabel>
                  <Input {...field} placeholder="e.g. Mid-Term Break" />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Type</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HOLIDAY_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {HOLIDAY_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Start Date</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="endDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>End Date</FieldLabel>
                    <Input {...field} type="date" />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {defaults ? 'Save' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PromotionPolicyFormDialog({
  open,
  onOpenChange,
  defaults,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaults?: PolicyFormValues;
  onSubmit: (values: PolicyFormValues) => Promise<void>;
  isPending?: boolean;
}) {
  const form = useForm<PolicyFormValues>({
    resolver: zodResolver(policySchema),
    defaultValues: defaults ?? {
      passMark: 40,
      creditMark: 55,
      distinctionMark: 75,
      minAttendancePercentage: 75,
      maxFailedSubjects: 2,
      maxStudentsPerClass: 35,
      requireParentalConsent: true,
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {defaults ? 'Edit Promotion Policy' : 'Create Promotion Policy'}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (v) => {
            await onSubmit(v);
            onOpenChange(false);
          })}
        >
          <FieldGroup className="gap-4">
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ['passMark', 'Pass Mark'],
                  ['creditMark', 'Credit Mark'],
                  ['distinctionMark', 'Distinction'],
                ] as const
              ).map(([name, label]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>{label}</FieldLabel>
                      <Input {...field} type="number" min={0} max={100} />
                      {fieldState.error && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="minAttendancePercentage"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Min. Attendance %</FieldLabel>
                    <Input {...field} type="number" min={0} max={100} />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="maxFailedSubjects"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Max Failed Subjects</FieldLabel>
                    <Input {...field} type="number" min={0} max={20} />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="maxStudentsPerClass"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Max Students Per Class</FieldLabel>
                  <Input {...field} type="number" min={1} max={100} />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="requireParentalConsent"
              render={({ field }) => (
                <Field>
                  <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <FieldLabel className="mb-0">
                      Require parental consent before promotion
                    </FieldLabel>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {defaults ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
