'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { ClassManagementTab } from '@/components/dashboard/academic-config/class-management-tab';

export default function ClassManagementPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Class Management"
        subtitle="Create, update, and manage classes"
      />
      <div className="flex-1 overflow-auto p-6">
        <ClassManagementTab />
      </div>
    </div>
  );
}
