'use client';

import { useEffect, useMemo, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { DefaultFallback } from '@/components/DefaultFallback';
import { useStudentResults } from '@/services/api/admin/students/students.hook';
import { Result } from '@/services/api/admin/students/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, BookOpen, CheckCircle2, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

const gradeColors: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-700',
  B: 'bg-teal-100 text-teal-700',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-orange-100 text-orange-700',
  F: 'bg-rose-100 text-rose-700',
};

function resultKey(result: Result) {
  return `${result.student.admissionNumber}-${result.subjectId}-${result.sessionId}-${result.termId}`;
}

export default function StudentResultsPage() {
  const { data: studentResults, isLoading } = useStudentResults();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [filteredResults, setFilteredResults] = useState<Result[] | null>(null);

  useEffect(() => {
    if (!studentResults?.data) return;

    const query = search.toLowerCase();
    const filtered = studentResults.data.filter((result) => {
      const studentName =
        `${result.student.firstName} ${result.student.lastName}`.toLowerCase();
      return (
        studentName.includes(query) ||
        result.student.admissionNumber.toLowerCase().includes(query) ||
        result.subject.subjectName.toLowerCase().includes(query) ||
        result.subject.subjectCode.toLowerCase().includes(query) ||
        result.grade.toLowerCase().includes(query) ||
        result.session.session.toLowerCase().includes(query) ||
        result.term.term.toLowerCase().includes(query)
      );
    });

    setFilteredResults(filtered);
  }, [search, studentResults]);

  const selectedResult = useMemo(() => {
    if (!selected || !studentResults?.data) return null;
    return studentResults.data.find((r) => resultKey(r) === selected) ?? null;
  }, [selected, studentResults]);

  if (isLoading) {
    return <DefaultFallback />;
  }

  const results = studentResults?.data ?? [];
  const verifiedCount = results.filter((r) => r.isVerified).length;

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Student Results"
        subtitle={`${results.length} result records`}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by student, subject, session, term, or grade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            {[
              {
                label: 'Total Results',
                value: results.length,
                icon: ClipboardList,
              },
              {
                label: 'Verified',
                value: verifiedCount,
                icon: CheckCircle2,
              },
              {
                label: 'Subjects',
                value: new Set(results.map((r) => r.subjectId)).size,
                icon: BookOpen,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2"
              >
                <stat.icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex-1 overflow-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Student
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Subject
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Session
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Term
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Total
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Grade
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Position
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredResults?.map((result) => {
                  const key = resultKey(result);
                  return (
                    <tr
                      key={key}
                      onClick={() =>
                        setSelected(selected === key ? null : key)
                      }
                      className={cn(
                        'border-b border-border last:border-0 cursor-pointer transition-colors',
                        selected === key
                          ? 'bg-accent'
                          : 'hover:bg-muted/40',
                      )}
                    >
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {result.student.firstName} {result.student.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {result.student.admissionNumber}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-foreground">
                          {result.subject.subjectName}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {result.subject.subjectCode}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {result.session.session}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {result.term.term}
                      </td>
                      <td className="py-3 px-4 font-semibold text-foreground">
                        {result.total}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            'text-xs w-8 justify-center',
                            gradeColors[result.grade] ?? 'bg-muted',
                          )}
                        >
                          {result.grade}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {result.position}
                        <span className="text-xs text-muted-foreground/70">
                          {' '}
                          / {result.overallPosition}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            'text-xs',
                            result.isVerified
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700',
                          )}
                        >
                          {result.isVerified ? 'Verified' : 'Pending'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
                {filteredResults && filteredResults.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No results found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedResult && (
          <aside className="w-80 border-l border-border bg-card p-5 overflow-y-auto shrink-0">
            <div className="flex flex-col gap-1 mb-6">
              <p className="font-semibold text-foreground text-base">
                {selectedResult.student.firstName}{' '}
                {selectedResult.student.lastName}
              </p>
              <p className="text-xs text-muted-foreground font-mono">
                {selectedResult.student.admissionNumber}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  className={cn(
                    'text-xs w-8 justify-center',
                    gradeColors[selectedResult.grade] ?? 'bg-muted',
                  )}
                >
                  {selectedResult.grade}
                </Badge>
                <Badge
                  className={cn(
                    'text-xs',
                    selectedResult.isVerified
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700',
                  )}
                >
                  {selectedResult.isVerified ? 'Verified' : 'Pending'}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col gap-4 text-sm">
              <section className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Academic Info
                </p>
                {[
                  {
                    label: 'Subject',
                    value: `${selectedResult.subject.subjectName} (${selectedResult.subject.subjectCode})`,
                  },
                  { label: 'Session', value: selectedResult.session.session },
                  { label: 'Term', value: selectedResult.term.term },
                  {
                    label: 'Subject Teacher',
                    value: `${selectedResult.staff.firstName} ${selectedResult.staff.lastName}`,
                  },
                ].map((field) => (
                  <div key={field.label} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {field.label}
                    </span>
                    <span className="text-foreground font-medium">
                      {field.value}
                    </span>
                  </div>
                ))}
              </section>

              <section className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Scores
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'CA 1', value: selectedResult.ca1Score },
                    { label: 'CA 2', value: selectedResult.ca2Score },
                    { label: 'Exam', value: selectedResult.examScore },
                    { label: 'Total', value: selectedResult.total },
                  ].map((score) => (
                    <div
                      key={score.label}
                      className="rounded-lg border border-border bg-muted/30 px-3 py-2"
                    >
                      <p className="text-xs text-muted-foreground">
                        {score.label}
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        {score.value}
                      </p>
                    </div>
                  ))}
                </div>
                {[
                  {
                    label: 'Class Position',
                    value: selectedResult.position,
                  },
                  {
                    label: 'Overall Position',
                    value: selectedResult.overallPosition,
                  },
                  {
                    label: 'Class Average',
                    value: selectedResult.classAverage ?? 'N/A',
                  },
                ].map((field) => (
                  <div key={field.label} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {field.label}
                    </span>
                    <span className="text-foreground font-medium">
                      {field.value}
                    </span>
                  </div>
                ))}
              </section>

              <section className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Remarks
                </p>
                {[
                  {
                    label: 'Subject Teacher',
                    value: selectedResult.subjectTeacherRemark,
                  },
                  {
                    label: 'Class Teacher',
                    value: selectedResult.classTeacherRemark,
                  },
                  {
                    label: 'Head Teacher',
                    value: selectedResult.headTeacherRemark,
                  },
                ].map((field) => (
                  <div key={field.label} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {field.label}
                    </span>
                    <span className="text-foreground text-sm leading-relaxed">
                      {field.value || '—'}
                    </span>
                  </div>
                ))}
              </section>

              <section className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Record Info
                </p>
                {[
                  {
                    label: 'Verified At',
                    value: selectedResult.verifiedAt
                      ? dayjs(selectedResult.verifiedAt).format(
                          'DD MMM YYYY, HH:mm',
                        )
                      : '—',
                  },
                  {
                    label: 'Created',
                    value: dayjs(selectedResult.createdAt).format(
                      'DD MMM YYYY',
                    ),
                  },
                  {
                    label: 'Last Updated',
                    value: dayjs(selectedResult.updatedAt).format(
                      'DD MMM YYYY',
                    ),
                  },
                ].map((field) => (
                  <div key={field.label} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {field.label}
                    </span>
                    <span className="text-foreground font-medium">
                      {field.value}
                    </span>
                  </div>
                ))}
              </section>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
