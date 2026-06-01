'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStaffAuth } from '@/lib/auth-context'
import { Sidebar } from '@/components/dashboard/sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useStaffAuth()
  const router   = useRouter()
  // Delay redirect until after sessionStorage hydration (one tick)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated && !user) router.replace('/login')
  }, [hydrated, user, router])

  // Show nothing until hydrated to avoid flash
  if (!hydrated || !user) return null

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
