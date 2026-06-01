'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { parentUsers, type ParentUser } from '@/lib/mock-data'

interface ParentAuthContextValue {
  parent: ParentUser | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const ParentAuthContext = createContext<ParentAuthContextValue | null>(null)

export function ParentAuthProvider({ children }: { children: ReactNode }) {
  const [parent, setParent] = useState<ParentUser | null>(null)

  function login(email: string, password: string): boolean {
    const found = parentUsers.find(
      p => p.email.toLowerCase() === email.toLowerCase() && p.password === password
    )
    if (found) { setParent(found); return true }
    return false
  }

  function logout() { setParent(null) }

  return (
    <ParentAuthContext.Provider value={{ parent, login, logout }}>
      {children}
    </ParentAuthContext.Provider>
  )
}

export function useParentAuth() {
  const ctx = useContext(ParentAuthContext)
  if (!ctx) throw new Error('useParentAuth must be used within ParentAuthProvider')
  return ctx
}
