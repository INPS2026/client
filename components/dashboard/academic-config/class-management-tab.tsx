'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useClasses,
  useCreateClass,
  useCreateSection,
  useDeleteClass,
  useDeleteSection,
  useUpdateClass,
  useUpdateSection,
} from '@/services/api/admin/classes/classes.hook';
import { Class, Section } from '@/types/class';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  School,
  ChevronDown,
  ChevronRight,
  Book,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { LEVELS } from '@/lib/constants';
import Link from 'next/link';

const CLASS_LEVELS = ['DAYCARE', 'NURSERY', 'PRIMARY'] as const;
const CLASS_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
const SECTION_STATUSES = ['ACTIVE', 'INACTIVE'] as const;

const classSchema = z.object({
  name: z.string().min(1, 'Class name is required'),
  level: z.enum(LEVELS),
  status: z.enum(CLASS_STATUSES),
});

type ClassFormValues = z.infer<typeof classSchema>;

const sectionSchema = z.object({
  name: z.string().min(1, 'Section name is required'),
  color: z.string().optional(),
  classTeacher: z.string().optional(),
  assistantTeacher: z.string().optional(),
  roomNumber: z.coerce.number().int().positive().optional(),
  status: z.enum(SECTION_STATUSES),
});

type SectionFormValues = z.infer<typeof sectionSchema>;

function ClassFormDialog({
  open,
  onOpenChange,
  editing,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Class | null;
  isPending?: boolean;
  onSubmit: (values: ClassFormValues) => Promise<void>;
}) {
  const defaultValues = useMemo(
    () => ({
      name: editing?.name ?? '',
      level: (editing?.level as (typeof LEVELS)[number]) ?? 'DAYCARE',
      status: (editing?.status as (typeof CLASS_STATUSES)[number]) ?? 'ACTIVE',
    }),
    [editing],
  );

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(defaultValues);
  }, [open, form, defaultValues]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? 'Edit Class' : 'Create Class'}</DialogTitle>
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
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Class Name</FieldLabel>
                  <Input {...field} placeholder="e.g. Primary 3" />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="level"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Level</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger disabled={!!editing}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level.replaceAll('_', ' ')}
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
                        {CLASS_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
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

function SectionFormDialog({
  open,
  onOpenChange,
  editing,
  isPending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Section | null;
  isPending?: boolean;
  onSubmit: (values: SectionFormValues) => Promise<void>;
}) {
  const defaultValues = useMemo(
    () => ({
      name: editing?.name ?? '',
      color: editing?.color ?? '',
      classTeacher: editing?.classTeacher ?? '',
      assistantTeacher: editing?.assistantTeacher ?? '',
      roomNumber: editing?.roomNumber ?? undefined,
      status:
        (editing?.status as (typeof SECTION_STATUSES)[number]) ?? 'ACTIVE',
    }),
    [editing],
  );

  const form = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(defaultValues);
  }, [open, form, defaultValues]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editing ? 'Edit Section' : 'Create Section'}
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
            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Section Name</FieldLabel>
                    <Input {...field} placeholder="e.g. A" />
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
                        {SECTION_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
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

            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="classTeacher"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Class Teacher</FieldLabel>
                    <Input {...field} placeholder="Optional" />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="assistantTeacher"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Assistant Teacher</FieldLabel>
                    <Input {...field} placeholder="Optional" />
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Controller
                control={form.control}
                name="roomNumber"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Room Number</FieldLabel>
                    <Input
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      type="number"
                      min={1}
                      placeholder="Optional"
                    />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="color"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Color</FieldLabel>
                    <Input {...field} placeholder="e.g. violet (optional)" />
                  </Field>
                )}
              />
            </div>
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

export function ClassManagementTab() {
  const { data, isLoading, isError, error, refetch } = useClasses();
  const createClass = useCreateClass();
  const updateClass = useUpdateClass();
  const deleteClass = useDeleteClass();
  const createSection = useCreateSection();
  const updateSection = useUpdateSection();
  const deleteSection = useDeleteSection();

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [expandedClasses, setExpandedClasses] = useState<
    Record<string, boolean>
  >({});

  const [classDialogOpen, setClassDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [deleteClassTarget, setDeleteClassTarget] = useState<Class | null>(
    null,
  );

  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);
  const [sectionClassId, setSectionClassId] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [deleteSectionTarget, setDeleteSectionTarget] =
    useState<Section | null>(null);

  const classes = data?.data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return classes.filter((c) => {
      const sectionMatch = c.sections.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.classTeacher ?? '').toLowerCase().includes(q) ||
          (s.assistantTeacher ?? '').toLowerCase().includes(q),
      );
      const matchSearch =
        q.length === 0 ||
        c.name.toLowerCase().includes(q) ||
        c.level.toLowerCase().includes(q) ||
        sectionMatch;
      const matchLevel =
        levelFilter === 'ALL' ||
        c.level.toLowerCase().includes(levelFilter.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchSearch && matchLevel && matchStatus;
    });
  }, [classes, search, levelFilter, statusFilter]);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load classes</AlertTitle>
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search class, level, section, or teacher..."
              className="pl-9"
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue placeholder="Filter by level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              {CLASS_LEVELS.map((level) => (
                <SelectItem key={level} value={level}>
                  {level.replaceAll('_', ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              {CLASS_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditingClass(null);
            setClassDialogOpen(true);
          }}
        >
          <Plus className="w-4 h-4" /> New Class
        </Button>
      </div>

      {classes.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <School />
            </EmptyMedia>
            <EmptyTitle>No classes found</EmptyTitle>
            <EmptyDescription>
              Create your first class to start organizing sections and
              assignments.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            onClick={() => {
              setEditingClass(null);
              setClassDialogOpen(true);
            }}
          >
            <Plus className="w-4 h-4" /> Create Class
          </Button>
        </Empty>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-auto">
          <table className="w-full text-sm min-w-[980px]">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase w-8" />
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Class
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Level
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Sections
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const expanded = expandedClasses[item.id] ?? false;
                return (
                  <Fragment key={item.id}>
                    <tr className="border-b border-border last:border-0">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedClasses((prev) => ({
                              ...prev,
                              [item.id]: !expanded,
                            }))
                          }
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {expanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4 font-medium text-foreground">
                        {item.name}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {item.level.replaceAll('_', ' ')}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={
                            item.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700 text-xs'
                              : 'bg-slate-100 text-slate-700 text-xs'
                          }
                        >
                          {item.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {item.sections.length}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSectionClassId(item.id);
                              setEditingSection(null);
                              setSectionDialogOpen(true);
                            }}
                          >
                            <Plus className="w-3.5 h-3.5" /> Section
                          </Button>
                          <Button size="sm" variant="outline" asChild>
                            <Link
                              href={`/dashboard/academic-config/classes/curriculum/${item.id}`}
                            >
                              <Book className="w-3.5 h-3.5" /> Curriculum
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingClass(item);
                              setClassDialogOpen(true);
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setDeleteClassTarget(item)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-b border-border bg-muted/10">
                        <td colSpan={6} className="py-3 px-4">
                          {item.sections.length === 0 ? (
                            <p className="text-sm text-muted-foreground pl-8">
                              No sections for this class.
                            </p>
                          ) : (
                            <div className="pl-8">
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="border-b border-border/80">
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Section
                                    </th>
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Teacher
                                    </th>
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Assistant
                                    </th>
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Room
                                    </th>
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Enrollment
                                    </th>
                                    <th className="text-left py-2 pr-2 text-muted-foreground uppercase">
                                      Status
                                    </th>
                                    <th className="text-right py-2 pr-2 text-muted-foreground uppercase">
                                      Actions
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {item.sections.map((section) => (
                                    <tr
                                      key={section.id}
                                      className="border-b border-border/60 last:border-0"
                                    >
                                      <td className="py-2 pr-2 font-medium text-foreground">
                                        {section.name}
                                      </td>
                                      <td className="py-2 pr-2 text-muted-foreground">
                                        {section.classTeacher ?? (
                                          <span className="py-3 px-4 font-mono text-xs text-muted-foreground">
                                            NIL
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2 pr-2 text-muted-foreground">
                                        {section.assistantTeacher ?? (
                                          <span className="py-3 px-4 font-mono text-xs text-muted-foreground">
                                            NIL
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2 pr-2 text-muted-foreground">
                                        {section.roomNumber ?? (
                                          <span className="py-3 px-4 font-mono text-xs text-muted-foreground">
                                            NIL
                                          </span>
                                        )}
                                      </td>
                                      <td className="py-2 pr-2 text-muted-foreground">
                                        {section.currentEnrollment}
                                      </td>
                                      <td className="py-2 pr-2">
                                        <Badge
                                          className={
                                            section.status === 'ACTIVE'
                                              ? 'bg-emerald-100 text-emerald-700 text-[10px]'
                                              : 'bg-slate-100 text-slate-700 text-[10px]'
                                          }
                                        >
                                          {section.status}
                                        </Badge>
                                      </td>
                                      <td className="py-2 pr-2">
                                        <div className="flex justify-end gap-1">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => {
                                              setSectionClassId(item.id);
                                              setEditingSection(section);
                                              setSectionDialogOpen(true);
                                            }}
                                          >
                                            <Pencil className="w-3 h-3" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="text-destructive"
                                            onClick={() =>
                                              setDeleteSectionTarget(section)
                                            }
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No classes match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ClassFormDialog
        open={classDialogOpen}
        onOpenChange={setClassDialogOpen}
        editing={editingClass}
        isPending={createClass.isPending || updateClass.isPending}
        onSubmit={async (values) => {
          if (editingClass) {
            const res = await updateClass.mutateAsync({
              id: editingClass.id,
              payload: values,
            });
            toast.success(res.message ?? 'Class updated');
          } else {
            const res = await createClass.mutateAsync(values);
            toast.success(res.message ?? 'Class created');
          }
        }}
      />

      <SectionFormDialog
        open={sectionDialogOpen}
        onOpenChange={setSectionDialogOpen}
        editing={editingSection}
        isPending={createSection.isPending || updateSection.isPending}
        onSubmit={async (values) => {
          if (!sectionClassId && !editingSection) return;
          const payload = {
            ...values,
            color: values.color?.trim() || null,
            classTeacher: values.classTeacher?.trim() || null,
            assistantTeacher: values.assistantTeacher?.trim() || null,
            roomNumber: values.roomNumber ?? null,
          };

          if (editingSection) {
            const res = await updateSection.mutateAsync({
              id: editingSection.id,
              payload,
            });
            toast.success(res.message ?? 'Section updated');
          } else if (sectionClassId) {
            const res = await createSection.mutateAsync({
              classId: sectionClassId,
              ...payload,
            });
            toast.success(res.message ?? 'Section created');
          }
        }}
      />

      <AlertDialog
        open={!!deleteClassTarget}
        onOpenChange={(open) => !open && setDeleteClassTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete class?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove {deleteClassTarget?.name} and all its sections.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteClassTarget) return;
                const res = await deleteClass.mutateAsync(deleteClassTarget.id);
                toast.success(res.message ?? 'Class deleted');
                setDeleteClassTarget(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deleteSectionTarget}
        onOpenChange={(open) => !open && setDeleteSectionTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete section?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove section {deleteSectionTarget?.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteSectionTarget) return;
                const res = await deleteSection.mutateAsync(
                  deleteSectionTarget.id,
                );
                toast.success(res.message ?? 'Section deleted');
                setDeleteSectionTarget(null);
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
