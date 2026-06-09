'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { PromotionPolicyTab } from '@/components/dashboard/academic-config/promotion-policy-tab';

export default function PromotionPolicyPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Promotion Policy"
        subtitle="Set promotion rules, marks, and attendance requirements"
      />
      <div className="flex-1 overflow-auto p-6">
        <PromotionPolicyTab />
      </div>
    </div>
  );
}
