'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { grades, students } from '@/lib/mock-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PlusCircle, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const gradeColors: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-700',
  B: 'bg-teal/10 text-teal',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-orange-100 text-orange-700',
  F: 'bg-rose-100 text-rose-700',
}

const allClasses = [...new Set(grades.map(g => g.class))].sort()
const allSubjects = [...new Set(grades.map(g => g.subject))].sort()

export default function GradebookPage() {
  const [classFilter, setClassFilter] = useState('All')
  const [subjectFilter, setSubjectFilter] = useState('All')
  const [search, setSearch] = useState('')

  const filtered = grades.filter(g => {
    const student = students.find(s => s.id === g.studentId)
    const matchClass = classFilter === 'All' || g.class === classFilter
    const matchSubject = subjectFilter === 'All' || g.subject === subjectFilter
    const matchSearch = !search || student?.name.toLowerCase().includes(search.toLowerCase())
    return matchClass && matchSubject && matchSearch
  })

  // Class average by subject
  const classAverages = allSubjects.map(sub => {
    const subGrades = grades.filter(g => g.subject === sub)
    const avg = subGrades.length ? Math.round(subGrades.reduce((s, g) => s + g.score, 0) / subGrades.length) : 0
    return { subject: sub, average: avg, count: subGrades.length }
  })

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Gradebook" subtitle="Student results and academic performance" />

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {/* Subject averages strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {classAverages.map(ca => (
            <div key={ca.subject} className="bg-card border border-border rounded-xl px-4 py-3">
              <p className="text-xs text-muted-foreground truncate">{ca.subject}</p>
              <p className="text-2xl font-bold text-foreground mt-0.5">{ca.average}<span className="text-sm font-normal text-muted-foreground">%</span></p>
              <p className="text-xs text-muted-foreground">{ca.count} records</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="h-9 px-3 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="All">All Classes</option>
            {allClasses.map(c => <option key={c}>{c}</option>)}
          </select>
          <select
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
            className="h-9 px-3 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="All">All Subjects</option>
            {allSubjects.map(s => <option key={s}>{s}</option>)}
          </select>
          <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <PlusCircle className="w-4 h-4" /> Add Grade
          </Button>
        </div>

        {/* Table */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {['Student', 'Class', 'Subject', 'Term', 'Score', 'Grade', 'Remarks', 'Status'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => {
                const student = students.find(s => s.id === g.studentId)
                const pct = Math.round((g.score / g.maxScore) * 100)
                return (
                  <tr key={g.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {student?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="font-medium text-foreground">{student?.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{g.class}</td>
                    <td className="py-3 px-4 text-foreground">{g.subject}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">{g.term} {g.year}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-semibold text-foreground">{g.score}<span className="text-muted-foreground font-normal">/{g.maxScore}</span></span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={cn('text-xs font-bold', gradeColors[g.grade] || 'bg-muted text-muted-foreground')}>{g.grade}</Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">{g.remarks}</td>
                    <td className="py-3 px-4">
                      <span className={cn('text-xs font-medium', pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-rose-600')}>
                        {pct >= 75 ? 'Excellent' : pct >= 50 ? 'Average' : 'Needs Work'}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="py-12 text-center text-muted-foreground">No grade records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
