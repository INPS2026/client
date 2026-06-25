'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { DAYS_OF_WEEK } from '@/lib/constants';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '../ui/field';
import { useActiveSections } from '@/services/api/admin/classes/classes.hook';
import { useSubjects } from '@/services/api/admin/subjects/subjects.hook';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useSearch } from '@/services/api/search';
import { useDebounce } from '@/hooks/use-debounce';
import { useMemo, useState } from 'react';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox';
import { Staff } from '@/types/staff';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { StaffSearchSelect } from './staff-search-select';
import { useCreateSchedule } from '@/services/api/admin/schedules/schedules.hooks';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Checkbox } from '../ui/checkbox';

const formSchema = z.object({
  sectionId: z.string().min(1, 'Section is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  staffId: z.string().min(1, 'Staff is required'),
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
});

export const CreateScheduleForm = ({
  sectionId,
  staffId,
}: {
  sectionId?: string;
  staffId?: string;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sectionId: sectionId ?? '',
      subjectId: '',
      staffId: staffId ?? '',
      dayOfWeek: 'MONDAY',
      startTime: '',
      endTime: '',
    },
  });

  const [query, setQuery] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [stayOnPage, setStayOnPage] = useState(false);
  const debouncedQuery = useDebounce(query.trim());
  const router = useRouter();

  const { data: staffData, isFetching } = useSearch(debouncedQuery, ['staff']);
  const isSearching = isFetching && debouncedQuery !== '';

  const staffs =
    staffData?.data?.staff.filter((staff) => staff.role.includes('TEACHER')) ??
    [];
  const { data: sections } = useActiveSections();
  const { data: subjectsData } = useSubjects();
  const subjects = subjectsData?.data ?? [];

  const { mutateAsync: createSchedule } = useCreateSchedule();

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const response = await createSchedule(data);
    if (response.success) {
      toast.success(response.message);
      form.reset();
      if (!stayOnPage) {
        sectionId
          ? router.push(`/dashboard/timetable/sections/${sectionId}`)
          : router.push(`/dashboard/timetable/staff/${staffId}`);
      }
      setSelectedStaff(null);
    } else {
      toast.error(response.message);
    }
  };

  return (
    <Card className="mx-auto max-w-2xl w-full bg-card p-6 rounded-lg shadow-md">
      <CardHeader>
        <CardTitle>Create Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              control={form.control}
              name="subjectId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Subject</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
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
                  <FieldLabel>Section</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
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
            <Controller
              control={form.control}
              name="staffId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Staff</FieldLabel>
                  <StaffSearchSelect
                    value={field.value}
                    onChange={field.onChange}
                    query={query}
                    onQueryChange={setQuery}
                    staffs={staffs}
                    isSearching={isSearching}
                    invalid={fieldState.invalid}
                    selectedStaff={selectedStaff}
                    onSelectedStaffChange={(staff) =>
                      setSelectedStaff(staff as Staff)
                    }
                  />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="dayOfWeek"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Day of Week</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select day of week" />
                    </SelectTrigger>
                    <SelectContent>
                      {DAYS_OF_WEEK.map((day) => (
                        <SelectItem key={day} value={day}>
                          {day}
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
                name="startTime"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Start Time</FieldLabel>
                    <Input
                      {...field}
                      type="time"
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="endTime"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>End Time</FieldLabel>
                    <Input
                      {...field}
                      type="time"
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
          <Button type="submit" className="w-full mt-4">
            Create Schedule
          </Button>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Checkbox checked={stayOnPage} onCheckedChange={setStayOnPage} />
          <FieldContent>
            <FieldTitle>Stay on this page after creating schedule</FieldTitle>
            <FieldDescription>
              If you check this box, you will stay on this page after creating
              the schedule.
            </FieldDescription>
          </FieldContent>
        </Field>
      </CardFooter>
    </Card>
  );
};
