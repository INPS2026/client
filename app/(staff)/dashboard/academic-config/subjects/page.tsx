'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { SubjectManagementTab } from '@/components/dashboard/academic-config/subject-management-tab';

export default function SubjectManagementPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Subject Management"
        subtitle="Manage subjects, assigned levels, and active status"
      />
      <div className="flex-1 overflow-auto p-6">
        <SubjectManagementTab />
      </div>
    </div>
  );
}
