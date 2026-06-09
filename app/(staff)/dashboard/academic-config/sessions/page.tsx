'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { SessionsTermsTab } from '@/components/dashboard/academic-config/sessions-terms-tab';

export default function SessionsTermsPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Sessions & Terms"
        subtitle="Manage academic sessions, terms, and term statuses"
      />
      <div className="flex-1 overflow-auto p-6">
        <SessionsTermsTab />
      </div>
    </div>
  );
}
