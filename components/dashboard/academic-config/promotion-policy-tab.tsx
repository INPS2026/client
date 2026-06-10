'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useCreatePromotionPolicy,
  useDeletePromotionPolicy,
  usePromotionPolicies,
  usePromotionPolicy,
  useSessions,
  useUpdatePromotionPolicy,
} from '@/services/api/admin/config/config.hook';
import {
  PromotionPolicy,
  TERM_ENUMS,
  TermEnum,
} from '@/services/api/admin/config/type';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { GraduationCap, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { PromotionPolicyFormDialog } from './forms';
import { TERM_LABELS } from './utils';

function PolicyDetailCard({
  policy,
  onEdit,
  onDelete,
}: {
  policy: PromotionPolicy;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 bg-muted/30">
        <div>
          <p className="font-semibold text-foreground">
            {policy.academicYear} · {TERM_LABELS[policy.term]}
          </p>
          <p className="text-xs text-muted-foreground">
            Promotion policy configuration
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onEdit}>
            <Pencil className="w-3.5 h-3.5" /> Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      <table className="w-full text-sm">
        <tbody>
          {[
            ['Pass Mark', `${policy.passMark}%`],
            ['Credit Mark', `${policy.creditMark}%`],
            ['Distinction Mark', `${policy.distinctionMark}%`],
            ['Minimum Attendance', `${policy.minAttendancePercentage}%`],
            ['Max Failed Subjects', policy.maxFailedSubjects],
            ['Max Students Per Class', policy.maxStudentsPerClass],
            [
              'Parental Consent Required',
              policy.requireParentalConsent ? 'Yes' : 'No',
            ],
          ].map(([label, value]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <td className="py-3 px-4 text-muted-foreground w-1/2">{label}</td>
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
  );
}

export function PromotionPolicyTab() {
  const { data: sessionsData, isLoading: sessionsLoading } = useSessions();
  const sessions = sessionsData?.data ?? [];

  const [sessionId, setSessionId] = useState('');
  const [termId, setTermId] = useState('');
  const [policyDialog, setPolicyDialog] = useState<{
    open: boolean;
    policy?: PromotionPolicy;
    presetSessionId?: string;
    presetTermId?: string;
  }>({ open: false });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [termFilter, setTermFilter] = useState<TermEnum | 'ALL'>('ALL');
  const [sessionFilter, setSessionFilter] = useState('ALL');

  const selectedSession = sessions.find((s) => s.id === sessionId);
  const terms = selectedSession?.terms ?? [];
  const selectedTerm = terms.find((t) => t.id === termId);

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
    data: allPoliciesData,
    isLoading: allPoliciesLoading,
    isError: allPoliciesError,
    error: allPoliciesErr,
    refetch: refetchAllPolicies,
  } = usePromotionPolicies();

  const {
    data: termPolicyData,
    isLoading: termPolicyLoading,
    isError: termPolicyError,
    error: termPolicyErr,
    refetch: refetchTermPolicy,
  } = usePromotionPolicy(
    selectedSession?.session ?? '',
    selectedTerm?.term ?? '',
  );

  const createPolicy = useCreatePromotionPolicy();
  const updatePolicy = useUpdatePromotionPolicy();
  const deletePolicy = useDeletePromotionPolicy();

  const allPolicies = allPoliciesData?.data ?? [];
  const termPolicy = termPolicyData?.data?.[0] ?? null;

  const filteredPolicies = useMemo(() => {
    const query = search.toLowerCase();
    return allPolicies.filter((policy) => {
      const matchSearch =
        policy.academicYear.toLowerCase().includes(query) ||
        TERM_LABELS[policy.term].toLowerCase().includes(query);
      const matchTerm = termFilter === 'ALL' || policy.term === termFilter;
      const matchSession =
        sessionFilter === 'ALL' || policy.academicYear === sessionFilter;
      return matchSearch && matchTerm && matchSession;
    });
  }, [allPolicies, search, termFilter, sessionFilter]);

  const sessionOptions = useMemo(
    () => [...new Set(allPolicies.map((p) => p.academicYear))].sort(),
    [allPolicies],
  );

  const openCreateForTerm = () => {
    setPolicyDialog({
      open: true,
      presetSessionId: sessionId,
      presetTermId: termId,
    });
  };

  const resolveCreateContext = () => {
    if (policyDialog.presetSessionId && policyDialog.presetTermId) {
      const session = sessions.find(
        (s) => s.id === policyDialog.presetSessionId,
      );
      const term = session?.terms.find(
        (t) => t.id === policyDialog.presetTermId,
      );
      return {
        academicYear: session?.session ?? '',
        term: term?.term ?? ('FIRST_TERM' as TermEnum),
      };
    }
    if (selectedSession && selectedTerm) {
      return {
        academicYear: selectedSession.session,
        term: selectedTerm.term,
      };
    }
    return { academicYear: '', term: 'FIRST_TERM' as TermEnum };
  };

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
      <Tabs defaultValue="all">
        <TabsList className="w-full sm:w-auto flex flex-wrap h-auto gap-1">
          <TabsTrigger value="all" className="flex-1 sm:flex-none">
            All Policies
          </TabsTrigger>
          <TabsTrigger value="term" className="flex-1 sm:flex-none">
            By Term
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by session or term..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={sessionFilter} onValueChange={setSessionFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Session" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Sessions</SelectItem>
                {sessionOptions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={termFilter}
              onValueChange={(v) => setTermFilter(v as TermEnum | 'ALL')}
            >
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Term" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Terms</SelectItem>
                {TERM_ENUMS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {TERM_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" onClick={() => setPolicyDialog({ open: true })}>
              <Plus className="w-4 h-4" /> Create Policy
            </Button>
          </div>

          {allPoliciesLoading && (
            <Skeleton className="h-48 w-full rounded-xl" />
          )}

          {allPoliciesError && (
            <Alert variant="destructive">
              <AlertTitle>Failed to load policies</AlertTitle>
              <AlertDescription>
                {(allPoliciesErr as { message?: string })?.message ??
                  'Unknown error'}
              </AlertDescription>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => refetchAllPolicies()}
              >
                Retry
              </Button>
            </Alert>
          )}

          {!allPoliciesLoading && !allPoliciesError && (
            <div className="rounded-xl border border-border bg-card overflow-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Session
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Term
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Pass
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Credit
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Distinction
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Min. Attendance
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Max Failed
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Consent
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPolicies.map((policy) => (
                    <tr
                      key={policy.id}
                      className="border-b border-border last:border-0 hover:bg-muted/30"
                    >
                      <td className="py-3 px-4 font-medium">
                        {policy.academicYear}
                      </td>
                      <td className="py-3 px-4">{TERM_LABELS[policy.term]}</td>
                      <td className="py-3 px-4">{policy.passMark}%</td>
                      <td className="py-3 px-4">{policy.creditMark}%</td>
                      <td className="py-3 px-4">{policy.distinctionMark}%</td>
                      <td className="py-3 px-4">
                        {policy.minAttendancePercentage}%
                      </td>
                      <td className="py-3 px-4">{policy.maxFailedSubjects}</td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" className="text-xs">
                          {policy.requireParentalConsent ? 'Yes' : 'No'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setPolicyDialog({ open: true, policy })
                            }
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => setDeleteId(policy.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPolicies.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-12 text-center text-muted-foreground"
                      >
                        No promotion policies found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="term" className="mt-6 space-y-6">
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
            {!termPolicy &&
              sessionId &&
              termId &&
              !termPolicyLoading &&
              !termPolicyError && (
                <Button size="sm" onClick={openCreateForTerm}>
                  <Plus className="w-4 h-4" /> Create Policy
                </Button>
              )}
          </div>

          {termPolicyLoading && <Skeleton className="h-48 w-full rounded-xl" />}

          {termPolicyError && (
            <Alert variant="destructive">
              <AlertTitle>Failed to load policy</AlertTitle>
              <AlertDescription>
                {(termPolicyErr as { message?: string })?.message ??
                  'Unknown error'}
              </AlertDescription>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => refetchTermPolicy()}
              >
                Retry
              </Button>
            </Alert>
          )}

          {!termPolicyLoading &&
            !termPolicyError &&
            !termPolicy &&
            sessionId &&
            termId && (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <GraduationCap />
                  </EmptyMedia>
                  <EmptyTitle>No promotion policy</EmptyTitle>
                  <EmptyDescription>
                    Define pass marks, attendance requirements, and promotion
                    rules for the selected session and term.
                  </EmptyDescription>
                </EmptyHeader>
                <Button onClick={openCreateForTerm}>
                  <Plus className="w-4 h-4" /> Create Policy
                </Button>
              </Empty>
            )}

          {termPolicy && (
            <PolicyDetailCard
              policy={termPolicy}
              onEdit={() => setPolicyDialog({ open: true, policy: termPolicy })}
              onDelete={() => setDeleteId(termPolicy.id)}
            />
          )}
        </TabsContent>
      </Tabs>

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
              params: {
                academicYear: policyDialog.policy.academicYear,
                term: policyDialog.policy.term,
              },
              data: v,
            });
            toast.success(res.message);
          } else {
            const ctx = resolveCreateContext();
            const res = await createPolicy.mutateAsync({
              academicYear: ctx.academicYear,
              term: ctx.term,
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
