'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { useGetAssignedSubjectsForClass } from '@/services/api/admin/curriculum/curriculum.hooks';
import { BookOpen, Plus } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

export default function CurriculumPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = use(params);

  const { data: assignedSubjectsData } =
    useGetAssignedSubjectsForClass(classId);

  const assignedSubjects = assignedSubjectsData?.data ?? [];

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Curriculum" subtitle="Manage the curriculum for a class" />
      <div className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center gap-4">
          <h1 className="text-2xl font-bold">Curriculum</h1>
          <Button asChild>
            <Link
              href={`/dashboard/academic-config/classes/curriculum/new-subject/${classId}`}
            >
              <Plus className="w-3.5 h-3.5" /> Assign Subjects
            </Link>
          </Button>
        </div>

        {assignedSubjects.length === 0 && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BookOpen />
              </EmptyMedia>
              <EmptyTitle>No subjects found</EmptyTitle>
              <EmptyDescription>
                Assign subjects to this class to view the curriculum.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </div>
  );
}
