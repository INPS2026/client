'use client'

import { StaffAuthProvider } from '@/lib/auth-context'

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <StaffAuthProvider>{children}</StaffAuthProvider>
}
