'use client';

import { useMemo, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { TERM_ENUMS } from '@/lib/constants';
import { useStudents } from '@/services/api/admin/students/students.hook';
import { useClasses } from '@/services/api/admin/classes/classes.hook';
import { useSessions } from '@/services/api/admin/config/config.hook';
import {
  useAssignStudentToSection,
  useCreateEnrollment,
  useRunPromotion,
  useTransferEnrollment,
  useVerifyPromotion,
} from '@/services/api/admin/enrollment/enrollment.hook';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { SearchType, useSearch } from '@/services/api/search';
import { useDebounce } from '@/hooks/use-debounce';
import { Copy } from 'lucide-react';

const createSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  classId: z.string().min(1, 'Class is required'),
  sectionId: z.string().min(1, 'Section is required'),
  academicYear: z.string().min(1, 'Academic year is required'),
  term: z.enum(TERM_ENUMS),
});

const transferSchema = z.object({
  enrollmentId: z.string().min(1, 'Enrollment is required'),
  newSectionId: z.string().min(1, 'New section is required'),
});

const assignSchema = z.object({
  enrollmentId: z.string().min(1, 'Enrollment is required'),
  sectionId: z.string().min(1, 'Section is required'),
});

type CreateForm = z.infer<typeof createSchema>;
type TransferForm = z.infer<typeof transferSchema>;
type AssignForm = z.infer<typeof assignSchema>;

export default function StudentEnrollmentPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [promotionSessionId, setPromotionSessionId] = useState('');

  const { data: searchData, isLoading: isLoadingSearch } = useSearch(
    debouncedSearchQuery,
    ['students'],
  );

  const { data: classesData } = useClasses();
  const { data: studentsData } = useStudents();
  const { data: sessionsData } = useSessions();

  const classes = classesData?.data ?? [];
  const sections = classes.flatMap((klass) =>
    klass.sections.map((section) => ({ ...section, className: klass.name })),
  );
  const students = studentsData?.data ?? [];

  const verifyPromotion = useVerifyPromotion(promotionSessionId);

  const createEnrollment = useCreateEnrollment();
  const transferEnrollment = useTransferEnrollment();
  const assignSection = useAssignStudentToSection();
  const runPromotion = useRunPromotion();

  const sessions = sessionsData?.data ?? [];

  const activeEnrollments = useMemo(() => {
    return (
      searchData?.data?.students.flatMap((student) => ({
        id: student.admissionNumber,
        enrollmentId: student.enrollments.find(
          (enrollment) => enrollment.status === 'ACTIVE',
        )?.id,
        name: `${student.firstName} ${student.lastName}`,
        class: student.enrollments.find(
          (enrollment) => enrollment.status === 'ACTIVE',
        )?.class.name,
        section: student.enrollments.find(
          (enrollment) => enrollment.status === 'ACTIVE',
        )?.section.name,
        academicYear: student.enrollments.find(
          (enrollment) => enrollment.status === 'ACTIVE',
        )?.academicYear,
        term: student.enrollments.find(
          (enrollment) => enrollment.status === 'ACTIVE',
        )?.term,
      })) ?? []
    );
  }, [searchData]);

  const createForm = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      studentId: '',
      classId: '',
      sectionId: '',
      academicYear: '',
      term: 'FIRST_TERM',
    },
  });

  const transferForm = useForm<TransferForm>({
    resolver: zodResolver(transferSchema),
    defaultValues: { enrollmentId: '', newSectionId: '' },
  });

  const assignForm = useForm<AssignForm>({
    resolver: zodResolver(assignSchema),
    defaultValues: { enrollmentId: '', sectionId: '' },
  });

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Enrollment Management"
        subtitle="Manage student enrollments, transfers, and promotions"
      />

      <div className="flex-1 overflow-auto p-6">
        <Tabs defaultValue="lookup" className="gap-4">
          <TabsList>
            <TabsTrigger value="lookup">Lookup</TabsTrigger>
            <TabsTrigger value="manage">Manage</TabsTrigger>
            <TabsTrigger value="promotion">Promotion</TabsTrigger>
          </TabsList>

          <TabsContent value="lookup" className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-4 space-y-4">
              <Input
                type="text"
                placeholder="Search by student ID or name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="rounded-xl border border-border bg-card overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Admission No.
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Class
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Section
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Academic Year / Term
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingSearch && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-muted-foreground"
                      >
                        Loading enrollments...
                      </td>
                    </tr>
                  )}
                  {!isLoadingSearch &&
                    activeEnrollments.map((item: any) => (
                      <tr
                        key={item.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="py-3 px-4 font-mono text-xs">
                          {item.id}
                        </td>
                        <td className="py-3 px-4">{item.name}</td>
                        <td className="py-3 px-4">{item.class}</td>
                        <td className="py-3 px-4">{item.section}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">
                              {item.academicYear}
                            </Badge>
                            <Badge variant="secondary">
                              {String(item.term).replaceAll('_', ' ')}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(item.id);
                                toast.success(
                                  'Admission No. copied to clipboard',
                                );
                              }}
                            >
                              Copy Student ID
                            </Button>
                            <Button
                              variant="outline"
                              disabled={!item.enrollmentId}
                              size="sm"
                              onClick={() => {
                                if (item.enrollmentId) {
                                  navigator.clipboard.writeText(
                                    item.enrollmentId,
                                  );
                                  toast.success(
                                    'Enrollment ID copied to clipboard',
                                  );
                                }
                              }}
                            >
                              Copy Enrollment ID
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {!isLoadingSearch && activeEnrollments.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-12 text-center text-muted-foreground"
                      >
                        No enrollments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent
            value="manage"
            className="grid grid-cols-1 xl:grid-cols-3 gap-4"
          >
            <form
              onSubmit={createForm.handleSubmit(async (values) => {
                const res = await createEnrollment.mutateAsync(values);
                toast.success(res.message ?? 'Enrollment created');
                createForm.reset({ ...values, studentId: '', sectionId: '' });
              })}
              className="rounded-xl border border-border bg-card p-4 space-y-3"
            >
              <p className="font-semibold text-foreground">Create Enrollment</p>
              <Controller
                name="studentId"
                control={createForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Student</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter admission number"
                    />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="classId"
                control={createForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Class</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map((klass) => (
                          <SelectItem key={klass.id} value={klass.id}>
                            {klass.name}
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
                name="sectionId"
                control={createForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Section</FieldLabel>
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
                  name="academicYear"
                  control={createForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Academic Year</FieldLabel>
                      <Input {...field} placeholder="2026/2027" />
                      {fieldState.error && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="term"
                  control={createForm.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Term</FieldLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Term" />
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
                className="w-full"
                type="submit"
                disabled={createEnrollment.isPending}
              >
                Create
              </Button>
            </form>

            <form
              onSubmit={transferForm.handleSubmit(async (values) => {
                const res = await transferEnrollment.mutateAsync({
                  enrollmentId: values.enrollmentId,
                  payload: { newSectionId: values.newSectionId },
                });
                toast.success(res.message ?? 'Enrollment transferred');
              })}
              className="rounded-xl border border-border bg-card p-4 space-y-3"
            >
              <p className="font-semibold text-foreground">
                Transfer Enrollment
              </p>
              <Controller
                name="enrollmentId"
                control={transferForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Enrollment ID</FieldLabel>
                    <Input {...field} placeholder="enr_..." />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="newSectionId"
                control={transferForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>New Section</FieldLabel>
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
              <Button
                className="w-full"
                type="submit"
                disabled={transferEnrollment.isPending}
              >
                Transfer
              </Button>
            </form>

            <form
              onSubmit={assignForm.handleSubmit(async (values) => {
                const res = await assignSection.mutateAsync({
                  enrollmentId: values.enrollmentId,
                  payload: { sectionId: values.sectionId },
                });
                toast.success(res.message ?? 'Section updated');
              })}
              className="rounded-xl border border-border bg-card p-4 space-y-3"
            >
              <p className="font-semibold text-foreground">Assign To Section</p>
              <Controller
                name="enrollmentId"
                control={assignForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Enrollment ID</FieldLabel>
                    <Input {...field} placeholder="enr_..." />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="sectionId"
                control={assignForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Section</FieldLabel>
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
              <Button
                className="w-full"
                type="submit"
                disabled={assignSection.isPending}
              >
                Assign
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="promotion" className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-4 flex flex-col md:flex-row md:items-end gap-3">
              <div className="w-full md:max-w-sm">
                <FieldLabel>Session</FieldLabel>
                <Select
                  value={promotionSessionId}
                  onValueChange={setPromotionSessionId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select session" />
                  </SelectTrigger>
                  <SelectContent>
                    {sessions.map((session) => (
                      <SelectItem key={session.id} value={session.id}>
                        {session.session}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  disabled={!promotionSessionId || verifyPromotion.isFetching}
                  onClick={() => verifyPromotion.refetch()}
                >
                  Verify
                </Button>
                <Button
                  disabled={!promotionSessionId || runPromotion.isPending}
                  onClick={async () => {
                    const res =
                      await runPromotion.mutateAsync(promotionSessionId);
                    toast.success(res.message ?? 'Promotion run completed');
                  }}
                >
                  Run Promotion
                </Button>
              </div>
            </div>

            {verifyPromotion.data?.data && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  [
                    'Can Promote',
                    verifyPromotion.data.data.canPromote ? 'Yes' : 'No',
                  ],
                  ['Total', String(verifyPromotion.data.data.total)],
                  ['Verified', String(verifyPromotion.data.data.verified)],
                  ['With Issues', String(verifyPromotion.data.data.withIssues)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p
                      className={cn(
                        'text-lg font-semibold',
                        label === 'Can Promote' && value === 'No'
                          ? 'text-amber-600'
                          : 'text-foreground',
                      )}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
