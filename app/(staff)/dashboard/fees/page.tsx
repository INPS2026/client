'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { fees } from '@/lib/mock-data'
import { StatCard } from '@/components/dashboard/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Wallet, TrendingUp, AlertCircle, CheckCircle, PlusCircle, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

function formatNaira(n: number) {
  return '₦' + n.toLocaleString('en-NG')
}

const statusConfig = {
  paid:    { color: 'bg-emerald-100 text-emerald-700', label: 'Paid' },
  pending: { color: 'bg-amber-100 text-amber-700',    label: 'Pending' },
  overdue: { color: 'bg-rose-100 text-rose-700',      label: 'Overdue' },
  partial: { color: 'bg-blue-100 text-blue-700',      label: 'Partial' },
}

export default function FeesPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'paid' | 'pending' | 'overdue' | 'partial'>('All')

  const filtered = fees.filter(f => {
    const matchSearch = f.studentName.toLowerCase().includes(search.toLowerCase()) ||
      f.class.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'All' || f.status === statusFilter
    return matchSearch && matchStatus
  })

  const totalBilled    = fees.reduce((s, f) => s + f.amount, 0)
  const totalCollected = fees.reduce((s, f) => s + f.amountPaid, 0)
  const totalOutstanding = totalBilled - totalCollected
  const overdueCount   = fees.filter(f => f.status === 'overdue').length

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Fee Management" subtitle="Track and manage student fee payments" />

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Billed" value={formatNaira(totalBilled)} sub="First Term 2024" icon={Wallet} accent="teal" />
          <StatCard title="Collected" value={formatNaira(totalCollected)} sub="Amount received" icon={CheckCircle} accent="teal" trend={{ value: '82%', up: true }} />
          <StatCard title="Outstanding" value={formatNaira(totalOutstanding)} sub="Balance remaining" icon={TrendingUp} accent="rose" />
          <StatCard title="Overdue" value={overdueCount} sub="Accounts overdue" icon={AlertCircle} accent="amber" />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search by student or class..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {(['All', 'paid', 'pending', 'overdue', 'partial'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'px-3 py-1 text-xs rounded-md font-medium transition-colors capitalize',
                  statusFilter === s ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {s === 'All' ? 'All' : statusConfig[s].label}
              </button>
            ))}
          </div>
          <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <PlusCircle className="w-4 h-4" /> Record Payment
          </Button>
          <Button size="sm" variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {['Student', 'Class', 'Fee Type', 'Term', 'Amount', 'Paid', 'Balance', 'Due Date', 'Status', 'Receipt'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(f => {
                const balance = f.amount - f.amountPaid
                return (
                  <tr key={f.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {f.studentName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="font-medium text-foreground whitespace-nowrap">{f.studentName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{f.class}</td>
                    <td className="py-3 px-4 text-foreground">{f.feeType}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs whitespace-nowrap">{f.term} {f.year}</td>
                    <td className="py-3 px-4 font-medium text-foreground whitespace-nowrap">{formatNaira(f.amount)}</td>
                    <td className="py-3 px-4 text-emerald-600 font-medium whitespace-nowrap">{formatNaira(f.amountPaid)}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={balance > 0 ? 'text-rose-600 font-medium' : 'text-muted-foreground'}>{formatNaira(balance)}</span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-xs whitespace-nowrap">{new Date(f.dueDate).toLocaleDateString('en-GB')}</td>
                    <td className="py-3 px-4">
                      <Badge className={cn('text-xs', statusConfig[f.status].color)}>{statusConfig[f.status].label}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      {f.receiptNo ? (
                        <span className="font-mono text-xs text-primary">{f.receiptNo}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="py-12 text-center text-muted-foreground">No fee records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
