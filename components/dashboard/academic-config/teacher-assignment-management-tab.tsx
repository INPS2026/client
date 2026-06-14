'use client';

import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Topbar } from '@/components/dashboard/topbar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Search, UserCog, Trash2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ROLES, TERM_ENUMS, type Role } from '@/lib/constants';
import { roleColors, roleLabels } from '@/lib/auth-context';
import { getAllStaffs } from '@/services/api/admin/staffs/staff.service';
import { GetAllStaffsResponse } from '@/services/api/admin/staffs/types';
import {
  useAssignmentsByTeacherId,
  useCreateAssignment,
  useDeleteAssignment,
} from '@/services/api/admin/assignments/assignments.hooks';
import { useSubjects } from '@/services/api/admin/subjects/subjects.hook';
import { useClasses } from '@/services/api/admin/classes/classes.hook';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  useCalendars,
  useSessions,
} from '@/services/api/admin/config/config.hook';

const teacherRoles = ROLES.filter((role) => role.includes('TEACHER')) as Role[];

const formSchema = z.object({
  subjectId: z.string().min(1, 'Subject is required'),
  sectionId: z.string().min(1, 'Section is required'),
  academicYear: z.string().min(1, 'Academic year is required'),
  term: z.enum(TERM_ENUMS),
});

type AssignmentFormValues = z.infer<typeof formSchema>;
type TeacherStaff = GetAllStaffsResponse['data'][number] & {
  id?: string;
  sourceRole: Role;
};

const teacherIdentifier = (teacher: TeacherStaff) =>
  teacher.id ?? teacher.staffId;

export function TeacherAssignmentManagementTab() {
  const [search, setSearch] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | null>(
    null,
  );

  const teacherQueries = useQueries({
    queries: teacherRoles.map((role) => ({
      queryKey: ['all_staffs', { role }],
      queryFn: () => getAllStaffs({ role }),
    })),
  });

  const isLoadingTeachers = teacherQueries.some((query) => query.isLoading);
  const teacherError = teacherQueries.find((query) => query.isError)?.error as
    | { message?: string }
    | undefined;

  const allTeachers = useMemo(() => {
    const merged = teacherQueries.flatMap((query, idx) => {
      const role = teacherRoles[idx];
      return (query.data?.data ?? [])
        .filter((staff) => staff.role.includes('TEACHER'))
        .map((staff) => ({ ...staff, sourceRole: role }));
    });

    const uniqueByStaffId = new Map<string, TeacherStaff>();
    for (const teacher of merged) {
      uniqueByStaffId.set(teacher.staffId, teacher);
    }
    return Array.from(uniqueByStaffId.values());
  }, [teacherQueries]);

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTeachers.filter((teacher) => {
      if (!q) return true;
      return (
        `${teacher.firstName} ${teacher.lastName}`.toLowerCase().includes(q) ||
        teacher.email.toLowerCase().includes(q) ||
        teacher.staffId.toLowerCase().includes(q)
      );
    });
  }, [allTeachers, search]);

  const selectedTeacher = useMemo(
    () =>
      selectedTeacherId
        ? (allTeachers.find(
            (teacher) => teacher.staffId === selectedTeacherId,
          ) ?? null)
        : null,
    [allTeachers, selectedTeacherId],
  );

  const teacherIdForAssignments = selectedTeacher
    ? teacherIdentifier(selectedTeacher)
    : '';
  const { data: assignmentsData, isLoading: isLoadingAssignments } =
    useAssignmentsByTeacherId(teacherIdForAssignments);
  const createAssignment = useCreateAssignment();
  const deleteAssignment = useDeleteAssignment();

  const { data: subjectsData } = useSubjects({ limit: 100 });
  const { data: classesData } = useClasses();
  const { data: calendarsData } = useCalendars();

  const sections = useMemo(
    () =>
      (classesData?.data ?? []).flatMap((klass) =>
        klass.sections.map((section) => ({
          id: section.id,
          name: section.name,
          className: klass.name,
        })),
      ),
    [classesData?.data],
  );

  const subjects = subjectsData?.data ?? [];
  const assignments = assignmentsData?.data ?? [];
  const calendars = calendarsData?.data ?? [];

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subjectId: '',
      sectionId: '',
      academicYear: '',
      term: 'FIRST_TERM',
    },
  });

  const handleCreateAssignment = async (values: AssignmentFormValues) => {
    if (!selectedTeacher) return;

    const response = await createAssignment.mutateAsync({
      teacherId: teacherIdentifier(selectedTeacher),
      subjectId: values.subjectId,
      sectionId: values.sectionId,
      academicYear: values.academicYear,
      term: values.term,
    });
    toast.success(response.message ?? 'Assignment created');
    form.reset({
      ...values,
      subjectId: '',
      sectionId: '',
    });
  };

  const findSubject = (subjectId: string) =>
    subjects.find((subject) => subject.id === subjectId);
  const findSection = (sectionId: string) =>
    sections.find((section) => section.id === sectionId);

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Teacher Subject Assignments"
        subtitle="Assign subjects to teachers by class section"
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
              placeholder="Search teachers by name, email, or staff ID..."
            />
          </div>

          <div className="flex-1 overflow-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                    Teacher
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                    Staff ID
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                    Role
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoadingTeachers && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-muted-foreground"
                    >
                      Loading teacher staff...
                    </td>
                  </tr>
                )}
                {!isLoadingTeachers && teacherError && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-destructive"
                    >
                      {teacherError.message ?? 'Failed to load teacher staff'}
                    </td>
                  </tr>
                )}
                {!isLoadingTeachers &&
                  !teacherError &&
                  filteredTeachers.map((teacher) => (
                    <tr
                      key={teacher.staffId}
                      onClick={() =>
                        setSelectedTeacherId((prev) =>
                          prev === teacher.staffId ? null : teacher.staffId,
                        )
                      }
                      className={cn(
                        'border-b border-border last:border-0 cursor-pointer',
                        selectedTeacherId === teacher.staffId
                          ? 'bg-accent'
                          : 'hover:bg-muted/40',
                      )}
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">
                          {teacher.firstName} {teacher.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {teacher.email}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                        {teacher.staffId}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn('text-xs', roleColors[teacher.role])}
                        >
                          {roleLabels[teacher.role]}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            'text-xs',
                            teacher.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-700',
                          )}
                        >
                          {teacher.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                {!isLoadingTeachers &&
                  !teacherError &&
                  filteredTeachers.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-12 text-center text-muted-foreground"
                      >
                        No teacher staff found.
                      </td>
                    </tr>
                  )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedTeacher && (
          <aside className="w-120 border-l border-border bg-card p-5 overflow-y-auto shrink-0 flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <UserCog className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {selectedTeacher.firstName} {selectedTeacher.lastName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedTeacher.email}
                </p>
                <Badge
                  className={cn(
                    'text-xs mt-1',
                    roleColors[selectedTeacher.role],
                  )}
                >
                  {roleLabels[selectedTeacher.role]}
                </Badge>
              </div>
            </div>

            <form
              onSubmit={form.handleSubmit(handleCreateAssignment)}
              className="space-y-3 rounded-xl border border-border p-4"
            >
              <p className="text-sm font-semibold text-foreground">
                New Assignment
              </p>
              <Controller
                control={form.control}
                name="subjectId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Subject</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map((subject) => (
                          <SelectItem key={subject.id} value={subject.id}>
                            {subject.subjectName}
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
                name="sectionId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Class Section</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select section" />
                      </SelectTrigger>
                      <SelectContent>
                        {sections.map((section) => (
                          <SelectItem key={section.id} value={section.id}>
                            {section.className} - {section.name}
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
              <div className="grid grid-cols-2 gap-2">
                <Controller
                  control={form.control}
                  name="academicYear"
                  render={({ field, fieldState }) => (
                    // <Field data-invalid={fieldState.invalid}>
                    //   <FieldLabel>Academic Year</FieldLabel>
                    //   <Input {...field} placeholder="2026/2027" />
                    //   {fieldState.error && (
                    //     <FieldError errors={[fieldState.error]} />
                    //   )}
                    // </Field>
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Academic Year</FieldLabel>
                      <Select
                        value={field.value || undefined}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger disabled={calendars.length === 0}>
                          <SelectValue
                            placeholder={
                              calendars.length > 0
                                ? 'Select academic year'
                                : 'No academic years found'
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {calendars.map((calendar) => (
                            <SelectItem
                              key={calendar.id}
                              value={calendar.academicYear}
                            >
                              {calendar.academicYear}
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
                  name="term"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Term</FieldLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select term" />
                        </SelectTrigger>
                        <SelectContent>
                          {TERM_ENUMS.map((term) => (
                            <SelectItem key={term} value={term}>
                              {term.replaceAll('_', ' ')}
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
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={createAssignment.isPending}
                className="w-full"
              >
                Create Assignment
              </Button>
            </form>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-foreground">
                Teacher Assignments ({assignments.length})
              </p>
              {isLoadingAssignments ? (
                <p className="text-sm text-muted-foreground">
                  Loading assignments...
                </p>
              ) : assignments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No assignments found for this teacher.
                </p>
              ) : (
                <div className="space-y-2">
                  {assignments.map((assignment) => {
                    const subject = findSubject(assignment.subjectId);
                    const section = findSection(assignment.sectionId);
                    return (
                      <div
                        key={assignment.id}
                        className="rounded-lg border border-border p-3 flex items-start justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">
                            {subject?.subjectName ?? assignment.subjectId}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {section
                              ? `${section.className} - ${section.name}`
                              : assignment.sectionId}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="secondary" className="text-xs">
                              {assignment.academicYear}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              {assignment.term.replaceAll('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={async () => {
                            const response = await deleteAssignment.mutateAsync(
                              assignment.id,
                            );
                            toast.success(
                              response.message ?? 'Assignment removed',
                            );
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
