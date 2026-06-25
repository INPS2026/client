'use client';

import { CreateScheduleForm } from '@/components/dashboard/create-schedule-form';
import { Topbar } from '@/components/dashboard/topbar';
import { use } from 'react';

export default function NewSchedulePage({
  params,
}: {
  params: Promise<{ from: string; id: string }>;
}) {
  const { from, id } = use(params);

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="New Schedule"
        subtitle={`Create a new schedule for ${from}`}
      />
      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {from === 'section' ? (
          <CreateScheduleForm sectionId={id} />
        ) : (
          <CreateScheduleForm staffId={id} />
        )}
      </div>
    </div>
  );
}
