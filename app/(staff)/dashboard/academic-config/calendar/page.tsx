'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { AcademicCalendarTab } from '@/components/dashboard/academic-config/academic-calendar-tab';

export default function AcademicCalendarPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Academic Calendar"
        subtitle="Configure term calendars and manage holidays"
      />
      <div className="flex-1 overflow-auto p-6">
        <AcademicCalendarTab />
      </div>
    </div>
  );
}
