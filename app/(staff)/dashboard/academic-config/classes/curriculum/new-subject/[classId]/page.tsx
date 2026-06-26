'use client';

import { TERM_LABELS } from '@/components/dashboard/academic-config/utils';
import { SubjectSearchSelect } from '@/components/dashboard/subject-search-select';
import { Topbar } from '@/components/dashboard/topbar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import {
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebounce } from '@/hooks/use-debounce';
import { useClass } from '@/services/api/admin/classes/classes.hook';
import { useTerms } from '@/services/api/admin/config/config.hook';
import { useAssignSubjectToClass } from '@/services/api/admin/curriculum/curriculum.hooks';
import { useSearch } from '@/services/api/search';
import type { Subject } from '@/types/subject';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { use, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const FormSchema = z.object({
  classId: z.string().min(1, 'Class is required'),
  subjectIds: z.array(z.string()).min(1, 'Subject is required'),
  termId: z.string().min(1, 'Term is required'),
});

type FormValues = z.infer<typeof FormSchema>;

export default function NewSubjectPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = use(params);

  const { data: classData } = useClass(classId);
  const classInfo = classData?.data;

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      classId,
      subjectIds: [],
      termId: '',
    },
  });

  const [query, setQuery] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>([]);
  const debouncedQuery = useDebounce(query.trim());
  const [isAssigning, setIsAssigning] = useState(false);

  const { data: subjectsData, isFetching } = useSearch(debouncedQuery, [
    'subjects',
  ]);
  const isSearching = isFetching && debouncedQuery !== '';
  const subjects = subjectsData?.data?.subjects ?? [];

  const terms = useTerms();

  const assignSubjectsToClass = useAssignSubjectToClass();

  const onSubmit = async (data: FormValues) => {
    try {
      setIsAssigning(true);

      const promises = data.subjectIds.map((subjectId) =>
        assignSubjectsToClass.mutateAsync({
          classId: data.classId,
          subjectId: subjectId,
          termId: data.termId,
        }),
      );
      Promise.all(promises)
        .then((results) =>
          toast.success('Subjects assigned successfully', {
            description:
              'All subjects have been assigned to the class successfully',
          }),
        )
        .catch((error) =>
          toast.error('Failed to assign subjects', {
            description: 'Failed to assign subjects to the class',
          }),
        )
        .finally(() => setIsAssigning(false));
    } catch (error) {
      console.log(error);
      toast.error('Failed to assign subjects');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="New Subject"
        subtitle="Assign a new subject to the class"
      />
      <div className="flex-1 overflow-auto p-6">
        <Card className="mx-auto max-w-2xl w-full bg-card p-6 rounded-lg shadow-md">
          <CardHeader>
            <CardTitle>Assign Subjects to {classInfo?.name}</CardTitle>
            <CardDescription>
              Assign subjects to the class to view the curriculum.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FieldGroup>
                <Controller
                  control={form.control}
                  name="termId"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Term</FieldLabel>
                      <Select
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select term" />
                        </SelectTrigger>
                        <SelectContent>
                          {terms.data?.map((term) => (
                            <SelectItem key={term.id} value={term.id}>
                              {term.session} {TERM_LABELS[term.term]}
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
                  name="subjectIds"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>Subjects</FieldLabel>
                      <SubjectSearchSelect
                        value={field.value}
                        onChange={field.onChange}
                        query={query}
                        onQueryChange={setQuery}
                        subjects={subjects}
                        isSearching={isSearching}
                        invalid={fieldState.invalid}
                        selectedSubjects={selectedSubjects}
                        onSelectedSubjectsChange={setSelectedSubjects}
                      />
                    </Field>
                  )}
                />
              </FieldGroup>
              <Button type="submit" className="mt-4" disabled={isAssigning}>
                {isAssigning ? 'Assigning ' : 'Assign Subjects'}
                {isAssigning && <Loader2 className="w-4 h-4 animate-spin" />}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
