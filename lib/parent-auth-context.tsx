'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { parentUsers, type ParentUser } from '@/lib/mock-data'

const SESSION_KEY = 'greenleaf_parent_user'

interface ParentAuthContextValue {
  parent: ParentUser | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const ParentAuthContext = createContext<ParentAuthContextValue | null>(null)

export function ParentAuthProvider({ children }: { children: ReactNode }) {
  const [parent, setParent] = useState<ParentUser | null>(null)

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY)
      if (stored) {
        const parsed: ParentUser = JSON.parse(stored)
        const valid = parentUsers.find(p => p.id === parsed.id && p.email === parsed.email)
        if (valid) setParent(valid)
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY)
    }
  }, [])

  function login(email: string, password: string): boolean {
    const found = parentUsers.find(
      p => p.email.toLowerCase() === email.toLowerCase() && p.password === password
    )
    if (found) {
      setParent(found)
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(found))
      return true
    }
    return false
  }

  function logout() {
    setParent(null)
    sessionStorage.removeItem(SESSION_KEY)
  }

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
