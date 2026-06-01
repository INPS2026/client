'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { students } from '@/lib/mock-data'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, UserPlus, Filter, Users, GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'

const statusColors = {
  active: 'bg-emerald-100 text-emerald-700',
  transferred: 'bg-amber-100 text-amber-700',
  graduated: 'bg-blue-100 text-blue-700',
}

const levelColors = {
  Nursery: 'bg-violet-100 text-violet-700',
  Primary: 'bg-teal/10 text-teal',
}

export default function StudentsPage() {
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<'All' | 'Nursery' | 'Primary'>('All')
  const [selected, setSelected] = useState<string | null>(null)

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(search.toLowerCase()) ||
      s.class.toLowerCase().includes(search.toLowerCase())
    const matchLevel = levelFilter === 'All' || s.level === levelFilter
    return matchSearch && matchLevel
  })

  const selectedStudent = selected ? students.find(s => s.id === selected) : null

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Students" subtitle={`${students.length} total enrolments`} />

      <div className="flex flex-1 overflow-hidden">
        {/* List panel */}
        <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
          {/* Toolbar */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, admission no, or class..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              {(['All', 'Nursery', 'Primary'] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLevelFilter(l)}
                  className={cn(
                    'px-3 py-1 text-sm rounded-md transition-colors font-medium',
                    levelFilter === l ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <UserPlus className="w-4 h-4" /> Add Student
            </Button>
          </div>

          {/* Stats strip */}
          <div className="flex gap-4 flex-wrap">
            {[
              { label: 'Total', value: students.length, icon: Users },
              { label: 'Nursery', value: students.filter(s => s.level === 'Nursery').length, icon: GraduationCap },
              { label: 'Primary', value: students.filter(s => s.level === 'Primary').length, icon: GraduationCap },
              { label: 'Active', value: students.filter(s => s.status === 'active').length, icon: Users },
            ].map(stat => (
              <div key={stat.label} className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
                <stat.icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{stat.label}</span>
                <span className="text-sm font-semibold text-foreground">{stat.value}</span>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Student</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Admission No.</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Class</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Level</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Gender</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Parent</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s.id === selected ? null : s.id)}
                    className={cn(
                      'border-b border-border last:border-0 cursor-pointer transition-colors',
                      selected === s.id ? 'bg-accent' : 'hover:bg-muted/40'
                    )}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{s.name}</p>
                          <p className="text-xs text-muted-foreground">Age {s.age}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-muted-foreground">{s.admissionNo}</td>
                    <td className="py-3 px-4 text-foreground">{s.class}</td>
                    <td className="py-3 px-4">
                      <Badge className={cn('text-xs', levelColors[s.level])}>{s.level}</Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{s.gender}</td>
                    <td className="py-3 px-4 text-muted-foreground">{s.parentName}</td>
                    <td className="py-3 px-4">
                      <Badge className={cn('text-xs capitalize', statusColors[s.status])}>{s.status}</Badge>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">No students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail panel */}
        {selectedStudent && (
          <aside className="w-72 border-l border-border bg-card p-5 overflow-y-auto shrink-0">
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                {selectedStudent.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground">{selectedStudent.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{selectedStudent.admissionNo}</p>
                <Badge className={cn('text-xs mt-1', statusColors[selectedStudent.status])}>{selectedStudent.status}</Badge>
              </div>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              {[
                { label: 'Class', value: selectedStudent.class },
                { label: 'Level', value: selectedStudent.level },
                { label: 'Gender', value: selectedStudent.gender },
                { label: 'Age', value: `${selectedStudent.age} years` },
                { label: 'Admission Date', value: new Date(selectedStudent.admissionDate).toLocaleDateString('en-GB') },
                { label: 'Parent', value: selectedStudent.parentName },
                { label: 'Parent Phone', value: selectedStudent.parentPhone },
                { label: 'Parent Email', value: selectedStudent.parentEmail },
                { label: 'Address', value: selectedStudent.address },
              ].map(f => (
                <div key={f.label} className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">{f.label}</span>
                  <span className="text-foreground font-medium text-sm">{f.value}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 mt-6">
              <Button size="sm" variant="outline" className="w-full">Edit Student</Button>
              <Button size="sm" variant="outline" className="w-full text-rose-600 border-rose-200 hover:bg-rose-50">Transfer / Deactivate</Button>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
