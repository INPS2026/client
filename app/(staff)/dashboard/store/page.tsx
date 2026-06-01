'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { inventory, storeRequests } from '@/lib/mock-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Search, PlusCircle, Package, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

function formatNaira(n: number) {
  return '₦' + n.toLocaleString('en-NG')
}

const stockStatusConfig = {
  'in-stock':    { color: 'bg-emerald-100 text-emerald-700', label: 'In Stock',     icon: CheckCircle },
  'low-stock':   { color: 'bg-amber-100 text-amber-700',    label: 'Low Stock',    icon: AlertTriangle },
  'out-of-stock':{ color: 'bg-rose-100 text-rose-700',      label: 'Out of Stock', icon: XCircle },
}

const requestStatusConfig = {
  pending:   { color: 'bg-amber-100 text-amber-700',    label: 'Pending' },
  approved:  { color: 'bg-blue-100 text-blue-700',      label: 'Approved' },
  rejected:  { color: 'bg-rose-100 text-rose-700',      label: 'Rejected' },
  fulfilled: { color: 'bg-emerald-100 text-emerald-700',label: 'Fulfilled' },
}

const categories = ['All', ...new Set(inventory.map(i => i.category))]

export default function StorePage() {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const filteredInventory = inventory.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter === 'All' || i.category === categoryFilter
    return matchSearch && matchCat
  })

  const inStockCount    = inventory.filter(i => i.status === 'in-stock').length
  const lowStockCount   = inventory.filter(i => i.status === 'low-stock').length
  const outOfStockCount = inventory.filter(i => i.status === 'out-of-stock').length

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Store & Inventory" subtitle="Manage school supplies and stock requests" />

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {/* Summary strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'In Stock', value: inStockCount, color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle },
            { label: 'Low Stock', value: lowStockCount, color: 'bg-amber-100 text-amber-700 border-amber-200', icon: AlertTriangle },
            { label: 'Out of Stock', value: outOfStockCount, color: 'bg-rose-100 text-rose-700 border-rose-200', icon: XCircle },
          ].map(s => (
            <div key={s.label} className={cn('flex items-center gap-3 rounded-xl border px-5 py-4', s.color)}>
              <s.icon className="w-5 h-5 shrink-0" />
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="inventory">
          <TabsList className="bg-muted">
            <TabsTrigger value="inventory" className="gap-2"><Package className="w-4 h-4" /> Inventory</TabsTrigger>
            <TabsTrigger value="requests">Store Requests</TabsTrigger>
          </TabsList>

          {/* Inventory tab */}
          <TabsContent value="inventory" className="flex flex-col gap-4 mt-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      'px-3 py-1 text-xs rounded-full border font-medium transition-colors',
                      categoryFilter === cat
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <PlusCircle className="w-4 h-4" /> Add Item
              </Button>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    {['Item', 'Category', 'Qty', 'Unit', 'Reorder Level', 'Unit Price', 'Supplier', 'Last Restocked', 'Status'].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredInventory.map(item => {
                    const cfg = stockStatusConfig[item.status]
                    return (
                      <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                              <Package className="w-3.5 h-3.5 text-primary" />
                            </div>
                            <span className="font-medium text-foreground">{item.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{item.category}</td>
                        <td className="py-3 px-4">
                          <span className={cn('font-bold', item.quantity === 0 ? 'text-rose-600' : item.quantity <= item.reorderLevel ? 'text-amber-600' : 'text-foreground')}>
                            {item.quantity}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{item.unit}</td>
                        <td className="py-3 px-4 text-muted-foreground">{item.reorderLevel}</td>
                        <td className="py-3 px-4 text-foreground">{formatNaira(item.unitPrice)}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{item.supplier}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{new Date(item.lastRestocked).toLocaleDateString('en-GB')}</td>
                        <td className="py-3 px-4">
                          <Badge className={cn('text-xs', cfg.color)}>{cfg.label}</Badge>
                        </td>
                      </tr>
                    )
                  })}
                  {filteredInventory.length === 0 && (
                    <tr><td colSpan={9} className="py-12 text-center text-muted-foreground">No items found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Requests tab */}
          <TabsContent value="requests" className="flex flex-col gap-4 mt-4">
            <div className="flex justify-end">
              <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <PlusCircle className="w-4 h-4" /> New Request
              </Button>
            </div>
            <div className="flex flex-col gap-3">
              {storeRequests.map(req => {
                const cfg = requestStatusConfig[req.status]
                return (
                  <div key={req.id} className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-semibold text-foreground">{req.requestedBy}</p>
                        <Badge variant="outline" className="text-xs">{req.department}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(req.date).toLocaleDateString('en-GB')}</span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {req.items.map((item, i) => (
                          <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded-md text-muted-foreground">
                            {item.name} × {item.quantity}
                          </span>
                        ))}
                      </div>
                      {req.notes && <p className="text-xs text-muted-foreground italic">{req.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge className={cn('text-xs', cfg.color)}>{cfg.label}</Badge>
                      {req.status === 'pending' && (
                        <>
                          <Button size="sm" variant="outline" className="text-xs h-7 text-emerald-600 border-emerald-200 hover:bg-emerald-50">Approve</Button>
                          <Button size="sm" variant="outline" className="text-xs h-7 text-rose-600 border-rose-200 hover:bg-rose-50">Reject</Button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
