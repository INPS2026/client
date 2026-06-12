'use client';

import { useEffect, useMemo, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  NEWSLETTER_STATUSES,
  NEWSLETTER_TARGETS,
  NEWSLETTER_TYPES,
  Newsletter,
  NewsletterStatus,
  NewsletterTarget,
  NewsLetterType,
} from '@/services/api/admin/newsletters/types';
import { PlusCircle, MessageSquare, Send, Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  useCreateNewsLetter,
  useDeleteNewsletter,
  useNewsLetters,
  usePublishNewsletter,
  useSendNewsletter,
  useUpdateNewsletter,
} from '@/services/api/admin/newsletters/newsletters.hook';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const targetColors: Record<NewsletterTarget, string> = {
  ALL: 'bg-violet-100 text-violet-700',
  STAFF: 'bg-slate-100 text-slate-700',
  PARENT: 'bg-amber-100 text-amber-700',
};

const statusColors: Record<NewsletterStatus, string> = {
  DRAFT: 'bg-blue-100 text-blue-700',
  PUBLISHED: 'bg-emerald-100 text-emerald-700',
};

const typeColors: Record<NewsLetterType, string> = {
  ANNOUNCEMENT: 'bg-rose-100 text-rose-700',
  NEWSLETTER: 'bg-teal-100 text-teal-700',
};

const formSchema = z.object({
  title: z.string().min(1, { message: 'Title is required' }),
  content: z.string().min(1, { message: 'Content is required' }),
  type: z.enum(NEWSLETTER_TYPES),
  target: z.enum(NEWSLETTER_TARGETS),
  status: z.enum(NEWSLETTER_STATUSES),
});

export default function CommunicationPage() {
  const { data: newsletters, isLoading } = useNewsLetters();
  const [search, setSearch] = useState('');
  const [targetFilter, setTargetFilter] = useState<'ALL' | NewsletterTarget>(
    'ALL',
  );
  const [statusFilter, setStatusFilter] = useState<'ALL' | NewsletterStatus>(
    'ALL',
  );
  const [composing, setComposing] = useState(false);
  const [editing, setEditing] = useState<Newsletter | null>(null);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      content: '',
      type: 'ANNOUNCEMENT',
      target: 'ALL',
      status: 'DRAFT',
    },
  });

  useEffect(() => {
    if (!editing) return;
    form.reset({
      title: editing.title,
      content: editing.content,
      type: editing.type,
      target: editing.target,
      status: editing.status,
    });
  }, [editing, form]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (
      newsletters?.data?.filter((item) => {
        const matchSearch =
          q.length === 0 ||
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q);
        const matchTarget =
          targetFilter === 'ALL' || item.target === targetFilter;
        const matchStatus =
          statusFilter === 'ALL' || item.status === statusFilter;
        return matchSearch && matchTarget && matchStatus;
      }) ?? []
    );
  }, [newsletters?.data, search, targetFilter, statusFilter]);

  const createNewsletter = useCreateNewsLetter();
  const updateNewsletter = useUpdateNewsletter();
  const deleteNewsletter = useDeleteNewsletter();
  const publishNewsletter = usePublishNewsletter();
  const sendNewsletter = useSendNewsletter();

  const resetComposer = () => {
    form.reset({
      title: '',
      content: '',
      type: 'ANNOUNCEMENT',
      target: 'ALL',
      status: 'DRAFT',
    });
    setEditing(null);
    setComposing(false);
  };

  const handleCreateOrUpdate = async (payload: z.infer<typeof formSchema>) => {
    if (editing) {
      const response = await updateNewsletter.mutateAsync({
        id: editing.id,
        payload,
      });
      if (response.success) {
        toast.success(response.message ?? 'Newsletter updated');
        resetComposer();
      }
      return;
    }

    const response = await createNewsletter.mutateAsync(payload);
    if (response.success) {
      toast.success(response.message ?? 'Newsletter created');
      resetComposer();
    }
  };

  const handleEdit = (item: Newsletter) => {
    setEditing(item);
    setComposing(true);
  };

  const handleDelete = async (_id: string) => {
    const response = await deleteNewsletter.mutateAsync(_id);
    if (response.success) {
      toast.success(response.message ?? 'Newsletter deleted');
      resetComposer();
    }
  };

  const handlePublish = async (_id: string) => {
    const response = await publishNewsletter.mutateAsync(_id);
    if (response.success) {
      toast.success(response.message ?? 'Newsletter published');
      resetComposer();
    }
  };

  const handleSend = async (_id: string) => {
    const response = await sendNewsletter.mutateAsync(_id);
    if (response.success) {
      toast.success(response.message ?? 'Newsletter sent');
      resetComposer();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Communication"
        subtitle="Create and manage newsletters and announcements"
      />

      <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or content..."
              className="w-64"
            />
            <select
              className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
              value={targetFilter}
              onChange={(e) =>
                setTargetFilter(e.target.value as 'ALL' | NewsletterTarget)
              }
            >
              <option value="ALL">All Targets</option>
              {NEWSLETTER_TARGETS.map((target) => (
                <option key={target} value={target}>
                  {target}
                </option>
              ))}
            </select>
            <select
              className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | NewsletterStatus)
              }
            >
              <option value="ALL">All Statuses</option>
              {NEWSLETTER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <Button
            size="sm"
            onClick={() => {
              if (composing) {
                resetComposer();
              } else {
                setComposing(true);
              }
            }}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <PlusCircle className="w-4 h-4" />
            {composing ? 'Cancel' : 'New Communication'}
          </Button>
        </div>

        {composing && (
          <form
            onSubmit={form.handleSubmit(handleCreateOrUpdate)}
            className="bg-card border border-primary/30 rounded-xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold text-foreground">
                {editing ? 'Edit Communication' : 'Create Communication'}
              </p>
            </div>
            <Controller
              control={form.control}
              name="title"
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-2"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder="Title..."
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
              name="content"
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-2"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor={field.name}>Content</FieldLabel>
                  <Textarea
                    {...field}
                    id={field.name}
                    placeholder="Content..."
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <Controller
                control={form.control}
                name="type"
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Type</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
                      >
                        <SelectValue placeholder="Select Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {NEWSLETTER_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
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
                name="target"
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Target</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
                      >
                        <SelectValue placeholder="Select Target" />
                      </SelectTrigger>
                      <SelectContent>
                        {NEWSLETTER_TARGETS.map((target) => (
                          <SelectItem key={target} value={target}>
                            {target}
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
              size="sm"
              type="submit"
              disabled={
                form.formState.isSubmitting || createNewsletter.isPending
              }
              className="ml-auto"
            >
              {editing ? 'Save Changes' : 'Create'}
            </Button>
          </form>
        )}

        <div className="flex-1 overflow-auto flex flex-col gap-3">
          {isLoading && (
            <div className="flex-1 flex items-center justify-center py-20 text-muted-foreground">
              Loading newsletters...
            </div>
          )}
          {!isLoading &&
            filtered.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground leading-tight">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Created{' '}
                        {new Date(item.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={cn('text-xs', typeColors[item.type])}>
                      {item.type}
                    </Badge>
                    <Badge className={cn('text-xs', targetColors[item.target])}>
                      {item.target}
                    </Badge>
                    <Badge className={cn('text-xs', statusColors[item.status])}>
                      {item.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.content}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive border-destructive/40 hover:bg-destructive/10"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={item.status === 'PUBLISHED'}
                    onClick={() => handlePublish(item.id)}
                  >
                    Publish
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1"
                    onClick={() => handleSend(item.id)}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </Button>
                </div>
              </div>
            ))}
          {!isLoading && filtered.length === 0 && (
            <div className="flex-1 flex items-center justify-center py-20 text-muted-foreground">
              No communication records found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
