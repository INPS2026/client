'use client';

import { Fragment, useState } from 'react';
import {
  useChangeTermStatus,
  useCreateSession,
  useCreateTerm,
  useDeleteSession,
  useDeleteTerm,
  useSessions,
  useSetActiveSession,
  useUpdateSession,
  useUpdateTerm,
} from '@/services/api/admin/config/config.hook';
import { SessionWithTerms, Term } from '@/services/api/admin/config/type';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Star,
  CalendarRange,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { SessionFormDialog, TermFormDialog } from './forms';
import { formatDate, TERM_LABELS, TERM_STATUS_LABELS } from './utils';

const statusColors = {
  CURRENT: 'bg-emerald-100 text-emerald-700',
  UPCOMING: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
};

export function SessionsTermsTab() {
  const { data, isLoading, isError, error, refetch } = useSessions();
  const createSession = useCreateSession();
  const updateSession = useUpdateSession();
  const deleteSession = useDeleteSession();
  const setActive = useSetActiveSession();
  const createTerm = useCreateTerm();
  const updateTerm = useUpdateTerm();
  const changeTermStatus = useChangeTermStatus();
  const deleteTerm = useDeleteTerm();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [sessionDialog, setSessionDialog] = useState<{
    open: boolean;
    session?: SessionWithTerms;
  }>({ open: false });
  const [termDialog, setTermDialog] = useState<{
    open: boolean;
    sessionId?: string;
    term?: Term;
  }>({ open: false });
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'session'; id: string; label: string }
    | { type: 'term'; id: string; label: string }
    | null
  >(null);
  const [termStatusDrafts, setTermStatusDrafts] = useState<
    Record<string, Term['status']>
  >({});

  const sessions = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load sessions</AlertTitle>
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

  if (sessions.length === 0) {
    return (
      <>
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarRange />
            </EmptyMedia>
            <EmptyTitle>No academic sessions</EmptyTitle>
            <EmptyDescription>
              Create your first academic session to configure terms.
            </EmptyDescription>
          </EmptyHeader>
          <Button onClick={() => setSessionDialog({ open: true })}>
            <Plus className="w-4 h-4" /> Create Session
          </Button>
        </Empty>
        <SessionFormDialog
          open={sessionDialog.open}
          onOpenChange={(open) => setSessionDialog({ open })}
          onSubmit={async (v) => {
            const res = await createSession.mutateAsync(v);
            toast.success(res.message);
          }}
          isPending={createSession.isPending}
        />
      </>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setSessionDialog({ open: true })}>
          <Plus className="w-4 h-4" /> New Session
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase w-8" />
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                Session / Term
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                Period
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                Status
              </th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => {
              const isExpanded = expanded[session.id] ?? session.isActive;
              return (
                <Fragment key={session.id}>
                  <tr className="border-b border-border bg-muted/20">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded((e) => ({
                            ...e,
                            [session.id]: !isExpanded,
                          }))
                        }
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">
                      {session.session}
                      {session.isActive && (
                        <Badge className="ml-2 text-xs bg-primary/10 text-primary">
                          Active
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {session.terms.length} term
                      {session.terms.length !== 1 ? 's' : ''}
                    </td>
                    <td className="py-3 px-4">—</td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1 flex-wrap">
                        {!session.isActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const res = await setActive.mutateAsync(
                                session.id,
                              );
                              toast.success(res.message);
                            }}
                          >
                            <Star className="w-3.5 h-3.5" /> Set Active
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setTermDialog({
                              open: true,
                              sessionId: session.id,
                            })
                          }
                        >
                          <Plus className="w-3.5 h-3.5" /> Term
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setSessionDialog({ open: true, session })
                          }
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          disabled={session.isActive}
                          onClick={() =>
                            setDeleteTarget({
                              type: 'session',
                              id: session.id,
                              label: session.session,
                            })
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                  {isExpanded &&
                    session.terms.map((term) => (
                      <tr
                        key={term.id}
                        className="border-b border-border last:border-0"
                      >
                        <td />
                        <td className="py-2.5 px-4 pl-10 text-foreground">
                          {TERM_LABELS[term.term]}
                        </td>
                        <td className="py-2.5 px-4 text-muted-foreground">
                          {formatDate(term.startDate)} –{' '}
                          {formatDate(term.endDate)}
                        </td>
                        <td className="py-2.5 px-4">
                          <Badge
                            className={cn('text-xs', statusColors[term.status])}
                          >
                            {TERM_STATUS_LABELS[term.status]}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex justify-end gap-1">
                            <Select
                              value={termStatusDrafts[term.id] ?? term.status}
                              onValueChange={(value) =>
                                setTermStatusDrafts((drafts) => ({
                                  ...drafts,
                                  [term.id]: value as Term['status'],
                                }))
                              }
                            >
                              <SelectTrigger className="h-8 w-32 text-xs">
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="UPCOMING">
                                  Upcoming
                                </SelectItem>
                                <SelectItem value="CURRENT">Current</SelectItem>
                                <SelectItem value="COMPLETED">
                                  Completed
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={
                                changeTermStatus.isPending ||
                                (termStatusDrafts[term.id] ?? term.status) ===
                                  term.status
                              }
                              onClick={async () => {
                                const nextStatus =
                                  termStatusDrafts[term.id] ?? term.status;
                                const res = await changeTermStatus.mutateAsync({
                                  id: term.id,
                                  data: {
                                    status: nextStatus,
                                    sessionId: session.id,
                                  },
                                });
                                toast.success(
                                  res.message ?? 'Term status updated',
                                );
                              }}
                            >
                              Set
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setTermDialog({
                                  open: true,
                                  sessionId: session.id,
                                  term,
                                })
                              }
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() =>
                                setDeleteTarget({
                                  type: 'term',
                                  id: term.id,
                                  label: TERM_LABELS[term.term],
                                })
                              }
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {isExpanded && session.terms.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-4 px-4 text-center text-muted-foreground text-sm"
                      >
                        No terms configured. Add a term to this session.
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <SessionFormDialog
        open={sessionDialog.open}
        onOpenChange={(open) => setSessionDialog({ open })}
        defaultSession={sessionDialog.session?.session}
        onSubmit={async (v) => {
          if (sessionDialog.session) {
            const res = await updateSession.mutateAsync({
              id: sessionDialog.session.id,
              data: v,
            });
            toast.success(res.message);
          } else {
            const res = await createSession.mutateAsync(v);
            toast.success(res.message);
          }
        }}
        isPending={createSession.isPending || updateSession.isPending}
      />

      <TermFormDialog
        open={termDialog.open}
        onOpenChange={(open) => setTermDialog((t) => ({ ...t, open }))}
        term={termDialog.term}
        onSubmit={async (v) => {
          if (termDialog.term) {
            const res = await updateTerm.mutateAsync({
              id: termDialog.term.id,
              data: v,
            });
            toast.success(res.message);
          } else if (termDialog.sessionId) {
            const res = await createTerm.mutateAsync({
              ...v,
              sessionId: termDialog.sessionId,
            });
            toast.success(res.message);
          }
        }}
        isPending={createTerm.isPending || updateTerm.isPending}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Delete {deleteTarget?.label}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteTarget) return;
                try {
                  if (deleteTarget.type === 'session') {
                    const res = await deleteSession.mutateAsync(
                      deleteTarget.id,
                    );
                    toast.success(res.message);
                  } else {
                    const res = await deleteTerm.mutateAsync(deleteTarget.id);
                    toast.success(res.message);
                  }
                } catch (err: unknown) {
                  toast.error(
                    (err as { message?: string })?.message ?? 'Delete failed',
                  );
                }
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
