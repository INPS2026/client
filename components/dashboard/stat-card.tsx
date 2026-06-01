import { type LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const accentMap: Record<string, { bg: string; icon: string }> = {
  teal:   { bg: 'bg-primary/10',     icon: 'text-primary' },
  violet: { bg: 'bg-violet-100',     icon: 'text-violet-600' },
  amber:  { bg: 'bg-amber-100',      icon: 'text-amber-600' },
  rose:   { bg: 'bg-rose-100',       icon: 'text-rose-600' },
  emerald:{ bg: 'bg-emerald-100',    icon: 'text-emerald-600' },
}

interface StatCardProps {
  title: string
  value: string | number
  sub?: string
  icon: LucideIcon
  accent?: string
  trend?: { value: string; up: boolean }
}

export function StatCard({ title, value, sub, icon: Icon, accent = 'teal', trend }: StatCardProps) {
  const colors = accentMap[accent] ?? accentMap.teal

  return (
    <div className="bg-card border border-border rounded-xl px-4 py-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', colors.bg)}>
          <Icon className={cn('w-4 h-4', colors.icon)} />
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      {trend && (
        <div className={cn('flex items-center gap-1 text-xs font-medium', trend.up ? 'text-emerald-600' : 'text-rose-600')}>
          {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{trend.value}</span>
        </div>
      )}
    </div>
  )
}
