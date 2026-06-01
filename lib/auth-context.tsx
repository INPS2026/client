'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { staff, type StaffUser, type Role } from '@/lib/mock-data'

const SESSION_KEY = 'greenleaf_staff_user'

export const roleLabels: Record<Role, string> = {
  CLASS_TEACHER:   'Class Teacher',
  SUBJECT_TEACHER: 'Subject Teacher',
  ADMIN:           'Administrator',
  HEAD_TEACHER:    'Head Teacher',
  BURSARY:         'Bursary',
  STOREKEEPER:     'Storekeeper',
  SUPPORT:         'Support Staff',
}

export const roleColors: Record<Role, string> = {
  HEAD_TEACHER:    'bg-violet-100 text-violet-700',
  ADMIN:           'bg-blue-100 text-blue-700',
  CLASS_TEACHER:   'bg-teal-100 text-teal-700',
  SUBJECT_TEACHER: 'bg-emerald-100 text-emerald-700',
  BURSARY:         'bg-amber-100 text-amber-700',
  STOREKEEPER:     'bg-orange-100 text-orange-700',
  SUPPORT:         'bg-slate-100 text-slate-700',
}

// Role-based nav access
export const roleNav: Record<Role, string[]> = {
  HEAD_TEACHER:    ['overview', 'students', 'staff', 'attendance', 'gradebook', 'timetable', 'fees', 'store', 'communication'],
  ADMIN:           ['overview', 'students', 'staff', 'attendance', 'timetable', 'fees', 'communication'],
  CLASS_TEACHER:   ['overview', 'students', 'attendance', 'gradebook', 'timetable', 'communication'],
  SUBJECT_TEACHER: ['overview', 'students', 'gradebook', 'timetable', 'communication'],
  BURSARY:         ['overview', 'students', 'fees', 'communication'],
  STOREKEEPER:     ['overview', 'store', 'communication'],
  SUPPORT:         ['overview', 'communication'],
}

interface StaffAuthContextValue {
  user: StaffUser | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const StaffAuthContext = createContext<StaffAuthContextValue | null>(null)

export function StaffAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffUser | null>(null)

  // Restore session on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY)
      if (stored) {
        const parsed: StaffUser = JSON.parse(stored)
        // Re-validate against mock data so stale/invalid sessions are rejected
        const valid = staff.find(s => s.id === parsed.id && s.email === parsed.email)
        if (valid) setUser(valid)
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY)
    }
  }, [])

  function login(email: string, password: string): boolean {
    const found = staff.find(
      s => s.email.toLowerCase() === email.toLowerCase() && s.password === password
    )
    if (found) {
      setUser(found)
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(found))
      return true
    }
    return false
  }

  function logout() {
    setUser(null)
    sessionStorage.removeItem(SESSION_KEY)
  }

  return (
    <StaffAuthContext.Provider value={{ user, login, logout }}>
      {children}
    </StaffAuthContext.Provider>
  )
}

export function useStaffAuth() {
  const ctx = useContext(StaffAuthContext)
  if (!ctx) throw new Error('useStaffAuth must be used within StaffAuthProvider')
  return ctx
}
