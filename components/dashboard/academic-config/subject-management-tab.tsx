'use client';

import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LEVELS } from '@/lib/constants';
import {
  useCreateSubject,
  useDeleteSubject,
  useSubjects,
  useToggleSubjectStatus,
  useUpdateSubject,
} from '@/services/api/admin/subjects/subjects.hook';
import {
  SUBJECT_STATUSES,
  Subject,
  SubjectStatus,
} from '@/services/api/admin/subjects/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import {
  BookOpen,
  Pencil,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';

const schema = z.object({
  subjectName: z.string().min(1, 'Subject name is required'),
  subjectCode: z.string().min(2, 'Subject code is required'),
  levels: z.array(z.enum(LEVELS)).min(1, 'Select at least one level'),
});

type SubjectFormValues = z.infer<typeof schema>;
type SchoolLevel = (typeof LEVELS)[number];

const toSchoolLevel = (value: unknown): SchoolLevel | null => {
  if (typeof value !== 'string') return null;
  return LEVELS.includes(value as SchoolLevel) ? (value as SchoolLevel) : null;
};

const normalizeLevels = (value: unknown): SchoolLevel[] => {
  if (!Array.isArray(value)) return [];

  const parsed = value
    .map((item) => {
      const fromString = toSchoolLevel(item);
      if (fromString) return fromString;

      if (item && typeof item === 'object' && 'level' in item) {
        return toSchoolLevel((item as { level?: unknown }).level);
      }

      return null;
    })
    .filter((item): item is SchoolLevel => item !== null);

  return Array.from(new Set(parsed));
};

function SubjectFormDialog({
  open,
  onOpenChange,
  editing,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Subject | null;
  isPending: boolean;
  onSubmit: (values: SubjectFormValues) => Promise<void>;
}) {
  const form = useForm<SubjectFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      subjectName: editing?.subjectName ?? '',
      subjectCode: editing?.subjectCode ?? '',
      levels: editing?.levels ?? [],
    },
  });

  useEffect(() => {
    form.reset({
      subjectName: editing?.subjectName ?? '',
      subjectCode: editing?.subjectCode ?? '',
      levels: editing?.levels ?? [],
    });
  }, [editing, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Edit Subject' : 'Create Subject'}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(async (values) => {
            await onSubmit(values);
            onOpenChange(false);
            form.reset();
          })}
          className="space-y-4"
        >
          <FieldGroup className="gap-4">
            <Controller
              control={form.control}
              name="subjectName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Subject Name</FieldLabel>
                  <Input {...field} placeholder="e.g. Basic Science" />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="subjectCode"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Subject Code</FieldLabel>
                  <Input
                    {...field}
                    placeholder="e.g. BSC"
                    onChange={(event) =>
                      field.onChange(event.target.value.toUpperCase())
                    }
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="levels"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Levels</FieldLabel>
                  <div className="grid grid-cols-2 gap-2 rounded-md border p-3">
                    {LEVELS.map((level) => (
                      <label
                        key={level}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Checkbox
                          checked={field.value.includes(level)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...field.value, level]);
                              return;
                            }
                            field.onChange(
                              field.value.filter((item) => item !== level),
                            );
                          }}
                        />
                        <span>{level.replaceAll('_', ' ')}</span>
                      </label>
                    ))}
                  </div>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {editing ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SubjectManagementTab() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubjectStatus>(
    'ALL',
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  const { data, isLoading, isError, error, refetch } = useSubjects({
    search: search.trim() || undefined,
    level: levelFilter === 'ALL' ? undefined : (levelFilter as SchoolLevel),
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    page,
    limit,
  });
  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const deleteSubject = useDeleteSubject();
  const toggleStatus = useToggleSubjectStatus();

  const subjects = useMemo(
    () =>
      (data?.data ?? []).map((item) => ({
        ...item,
        levels: normalizeLevels((item as { levels?: unknown }).levels),
      })),
    [data?.data],
  );

  const filtered = subjects;
  const total = data?.meta?.total ?? filtered.length;
  const currentPage = data?.meta?.page ?? page;
  const currentLimit = data?.meta?.limit ?? limit;
  const totalPages =
    data?.meta?.totalPages ?? Math.max(1, Math.ceil(total / currentLimit));
  const canGoPrev = currentPage > 1;
  const canGoNext = currentPage < totalPages;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load subjects</AlertTitle>
        <AlertDescription>
          {(error as { message?: string })?.message ?? 'Unknown error'}
        </AlertDescription>
        <Button
          size="sm"
          variant="outline"
          className="mt-3"
          onClick={() => refetch()}
        >
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-wrap flex-1">
          <div className="relative flex-1 min-w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search subject by name or code..."
              className="pl-9"
            />
          </div>
          <Select
            value={levelFilter}
            onValueChange={(value) => {
              setLevelFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="Filter by level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              {LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level.replaceAll('_', ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as 'ALL' | SubjectStatus);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {SUBJECT_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={String(limit)}
            onValueChange={(value) => {
              setLimit(Number(value));
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Rows" />
            </SelectTrigger>
            <SelectContent>
              {[5, 10, 20, 50].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="w-4 h-4" /> New Subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen />
            </EmptyMedia>
            <EmptyTitle>No subjects found</EmptyTitle>
            <EmptyDescription>
              Add subjects and assign the levels where they are taught.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4" /> Create Subject
          </Button>
        </Empty>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Subject
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Code
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Levels
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Created
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-3 px-4 font-medium text-foreground">
                    {item.subjectName}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {item.subjectCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {item.levels.map((level) => (
                        <Badge
                          key={level}
                          variant="secondary"
                          className="text-xs"
                        >
                          {level.replaceAll('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      className={
                        item.isActive
                          ? 'bg-emerald-100 text-emerald-700 text-xs'
                          : 'bg-slate-100 text-slate-700 text-xs'
                      }
                    >
                      {item.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString('en-GB')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditing(item);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          const response = await toggleStatus.mutateAsync({
                            id: item.id,
                            payload: { isActive: !item.isActive },
                          });
                          toast.success(response.message ?? 'Status updated');
                        }}
                      >
                        {item.isActive ? (
                          <ToggleRight className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-slate-500" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => setDeleteTarget(item)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No subjects match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <p className="text-xs text-muted-foreground">
          Showing{' '}
          <span className="font-medium text-foreground">{filtered.length}</span>{' '}
          of <span className="font-medium text-foreground">{total}</span>{' '}
          subjects
          {data?.meta ? (
            <>
              {' '}
              (Page{' '}
              <span className="font-medium text-foreground">
                {currentPage}
              </span>{' '}
              of{' '}
              <span className="font-medium text-foreground">{totalPages}</span>)
            </>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={!canGoPrev}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!canGoNext}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      <SubjectFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        isPending={
          createSubject.isPending ||
          updateSubject.isPending ||
          toggleStatus.isPending ||
          deleteSubject.isPending
        }
        onSubmit={async (values) => {
          if (editing) {
            const response = await updateSubject.mutateAsync({
              id: editing.id,
              payload: values,
            });
            toast.success(response.message ?? 'Subject updated');
            return;
          }
          const response = await createSubject.mutateAsync(values);
          toast.success(response.message ?? 'Subject created');
        }}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete subject?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove {deleteTarget?.subjectName}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteTarget) return;
                const response = await deleteSubject.mutateAsync(
                  deleteTarget.id,
                );
                toast.success(response.message ?? 'Subject deleted');
                setDeleteTarget(null);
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
