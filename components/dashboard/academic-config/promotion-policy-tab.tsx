'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useCreatePromotionPolicy,
  useDeletePromotionPolicy,
  usePromotionPolicies,
  useSessions,
  useUpdatePromotionPolicy,
} from '@/services/api/admin/config/config.hook';
import { PromotionPolicy } from '@/services/api/admin/config/type';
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
import { GraduationCap, Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PromotionPolicyFormDialog } from './forms';
import { TERM_LABELS } from './utils';

export function PromotionPolicyTab() {
  const { data: sessionsData, isLoading: sessionsLoading } = useSessions();
  const sessions = sessionsData?.data ?? [];

  const [sessionId, setSessionId] = useState('');
  const [termId, setTermId] = useState('');
  const [policyDialog, setPolicyDialog] = useState<{
    open: boolean;
    policy?: PromotionPolicy;
  }>({ open: false });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const selectedSession = sessions.find((s) => s.id === sessionId);
  const terms = selectedSession?.terms ?? [];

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
    data: policiesData,
    isLoading: policiesLoading,
    isError,
    error,
    refetch,
  } = usePromotionPolicies(sessionId, termId);

  const createPolicy = useCreatePromotionPolicy();
  const updatePolicy = useUpdatePromotionPolicy();
  const deletePolicy = useDeletePromotionPolicy();

  const policies = policiesData?.data ?? [];
  const currentPolicy = useMemo(() => {
    return (
      policies.find(
        (p) =>
          p.academicYear === selectedSession?.session &&
          p.term === selectedSession?.terms.find((t) => t.id === termId)?.term,
      ) ?? null
    );
  }, [policies, selectedSession, termId, sessions]);

  if (sessionsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <GraduationCap />
          </EmptyMedia>
          <EmptyTitle>No sessions available</EmptyTitle>
          <EmptyDescription>
            Configure academic sessions before setting promotion policies.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-3">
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
        {!currentPolicy && sessionId && termId && !policiesLoading && (
          <Button size="sm" onClick={() => setPolicyDialog({ open: true })}>
            <Plus className="w-4 h-4" /> Create Policy
          </Button>
        )}
      </div>

      {policiesLoading && <Skeleton className="h-48 w-full rounded-xl" />}

      {isError && (
        <Alert variant="destructive">
          <AlertTitle>Failed to load policies</AlertTitle>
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

      {!policiesLoading && !isError && !currentPolicy && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap />
            </EmptyMedia>
            <EmptyTitle>No promotion policy</EmptyTitle>
            <EmptyDescription>
              Define pass marks, attendance requirements, and promotion rules
              for the selected session and term.
            </EmptyDescription>
          </EmptyHeader>
          <Button onClick={() => setPolicyDialog({ open: true })}>
            <Plus className="w-4 h-4" /> Create Policy
          </Button>
        </Empty>
      )}

      {currentPolicy && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 bg-muted/30">
            <div>
              <p className="font-semibold text-foreground">
                {currentPolicy.academicYear} ·{' '}
                {TERM_LABELS[currentPolicy.term]}
              </p>
              <p className="text-xs text-muted-foreground">
                Promotion policy configuration
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setPolicyDialog({ open: true, policy: currentPolicy })
                }
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive"
                onClick={() => setDeleteId(currentPolicy.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {[
                ['Pass Mark', `${currentPolicy.passMark}%`],
                ['Credit Mark', `${currentPolicy.creditMark}%`],
                ['Distinction Mark', `${currentPolicy.distinctionMark}%`],
                [
                  'Minimum Attendance',
                  `${currentPolicy.minAttendancePercentage}%`,
                ],
                ['Max Failed Subjects', currentPolicy.maxFailedSubjects],
                ['Max Students Per Class', currentPolicy.maxStudentsPerClass],
                [
                  'Parental Consent Required',
                  currentPolicy.requireParentalConsent ? 'Yes' : 'No',
                ],
              ].map(([label, value]) => (
                <tr
                  key={label}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-3 px-4 text-muted-foreground w-1/2">
                    {label}
                  </td>
                  <td className="py-3 px-4 font-medium text-foreground">
                    {typeof value === 'string' && value === 'Yes' ? (
                      <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                        Yes
                      </Badge>
                    ) : typeof value === 'string' && value === 'No' ? (
                      <Badge variant="secondary" className="text-xs">
                        No
                      </Badge>
                    ) : (
                      value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PromotionPolicyFormDialog
        open={policyDialog.open}
        onOpenChange={(open) => setPolicyDialog((p) => ({ ...p, open }))}
        defaults={
          policyDialog.policy
            ? {
                passMark: policyDialog.policy.passMark,
                creditMark: policyDialog.policy.creditMark,
                distinctionMark: policyDialog.policy.distinctionMark,
                minAttendancePercentage:
                  policyDialog.policy.minAttendancePercentage,
                maxFailedSubjects: policyDialog.policy.maxFailedSubjects,
                maxStudentsPerClass: policyDialog.policy.maxStudentsPerClass,
                requireParentalConsent:
                  policyDialog.policy.requireParentalConsent,
              }
            : undefined
        }
        onSubmit={async (v) => {
          if (policyDialog.policy) {
            const res = await updatePolicy.mutateAsync({
              id: policyDialog.policy.id,
              data: v,
            });
            toast.success(res.message);
          } else {
            const res = await createPolicy.mutateAsync({
              sessionId,
              termId,
              ...v,
            });
            toast.success(res.message);
          }
        }}
        isPending={createPolicy.isPending || updatePolicy.isPending}
      />

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete promotion policy?</AlertDialogTitle>
            <AlertDialogDescription>
              Students promoted under this session and term will no longer use
              these rules until a new policy is created.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={async () => {
                if (!deleteId) return;
                const res = await deletePolicy.mutateAsync(deleteId);
                toast.success(res.message);
                setDeleteId(null);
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
