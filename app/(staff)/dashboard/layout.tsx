'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStaffAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/dashboard/sidebar';
import { DefaultFallback } from '@/components/DefaultFallback';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useStaffAuth();
  const router = useRouter();
  // Delay redirect until after sessionStorage hydration (one tick)
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  // Show nothing until hydrated to avoid flash
  if (!hydrated || !isAuthenticated) return null;

  if (isLoading) {
    return <DefaultFallback />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
