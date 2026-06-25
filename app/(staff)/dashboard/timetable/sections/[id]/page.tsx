'use client';

import { use } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { useGetScheduleForSection } from '@/services/api/admin/schedules/schedules.hooks';
import { Empty, EmptyDescription, EmptyHeader } from '@/components/ui/empty';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export default function SectionTimetablePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: sectionScheduleData } = useGetScheduleForSection(id);
  const sectionSchedule = sectionScheduleData?.data ?? [];

  return (
    <div>
      <Topbar
        title="Section Timetable"
        subtitle="View the timetable for a section"
      />
      <div>
        {sectionSchedule.length === 0 && (
          <Empty>
            <EmptyHeader>No schedule found</EmptyHeader>
            <EmptyDescription>
              Create a schedule for this section to view the timetable.
            </EmptyDescription>
            <Button asChild>
              <Link href={`/dashboard/timetable/new-schedule/section/${id}`}>
                <Plus className="w-4 h-4" /> Create Schedule
              </Link>
            </Button>
          </Empty>
        )}
      </div>
    </div>
  );
}
