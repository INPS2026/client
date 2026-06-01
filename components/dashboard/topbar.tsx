'use client'

import { Bell } from 'lucide-react'
import { announcements } from '@/lib/mock-data'

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const urgentCount = announcements.filter(a => a.priority === 'urgent').length

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card shrink-0">
      <div>
        <h1 className="text-lg font-bold text-foreground leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Notifications">
          <Bell className="w-4 h-4" />
          {urgentCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {urgentCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
