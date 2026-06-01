'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { students, attendance } from '@/lib/mock-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CalendarCheck, CheckCircle, XCircle, Clock, AlertCircle, Save } from 'lucide-react'
import { cn } from '@/lib/utils'

type AttStatus = 'present' | 'absent' | 'late' | 'excused'

const statusConfig: Record<AttStatus, { label: string; color: string; icon: React.ElementType }> = {
  present: { label: 'Present', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle },
  absent:  { label: 'Absent',  color: 'bg-rose-100 text-rose-700 border-rose-200',         icon: XCircle },
  late:    { label: 'Late',    color: 'bg-amber-100 text-amber-700 border-amber-200',       icon: Clock },
  excused: { label: 'Excused', color: 'bg-blue-100 text-blue-700 border-blue-200',          icon: AlertCircle },
}

const classes = [...new Set(students.map(s => s.class))].sort()

export default function AttendancePage() {
  const [selectedClass, setSelectedClass] = useState(classes[0])
  const [date, setDate] = useState('2024-11-18')
  const [saved, setSaved] = useState(false)

  const classStudents = students.filter(s => s.class === selectedClass)

  // Build initial mark state from mock records
  const initial: Record<string, AttStatus> = {}
  classStudents.forEach(s => {
    const record = attendance.find(a => a.studentId === s.id && a.date === date)
    initial[s.id] = record?.status ?? 'present'
  })
  const [marks, setMarks] = useState<Record<string, AttStatus>>(initial)

  // Recompute when class/date changes
  function getMarks() {
    const m: Record<string, AttStatus> = {}
    classStudents.forEach(s => {
      const record = attendance.find(a => a.studentId === s.id && a.date === date)
      m[s.id] = record?.status ?? 'present'
    })
    return m
  }

  function handleClassChange(cls: string) {
    setSelectedClass(cls)
    setSaved(false)
    const newStudents = students.filter(s => s.class === cls)
    const m: Record<string, AttStatus> = {}
    newStudents.forEach(s => {
      const record = attendance.find(a => a.studentId === s.id && a.date === date)
      m[s.id] = record?.status ?? 'present'
    })
    setMarks(m)
  }

  function handleMark(studentId: string, status: AttStatus) {
    setMarks(prev => ({ ...prev, [studentId]: status }))
    setSaved(false)
  }

  function markAll(status: AttStatus) {
    const m: Record<string, AttStatus> = {}
    classStudents.forEach(s => { m[s.id] = status })
    setMarks(m)
    setSaved(false)
  }

  const summary = {
    present: Object.values(marks).filter(v => v === 'present').length,
    absent:  Object.values(marks).filter(v => v === 'absent').length,
    late:    Object.values(marks).filter(v => v === 'late').length,
    excused: Object.values(marks).filter(v => v === 'excused').length,
  }

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Attendance" subtitle="Mark and review daily attendance" />

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {/* Controls */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground font-medium">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => { setDate(e.target.value); setSaved(false) }}
              className="h-9 px-3 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground font-medium">Class</label>
            <select
              value={selectedClass}
              onChange={e => handleClassChange(e.target.value)}
              className="h-9 px-3 text-sm rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {classes.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-2 flex-wrap mt-4">
            {(['present', 'absent', 'late', 'excused'] as AttStatus[]).map(s => (
              <Button
                key={s}
                size="sm"
                variant="outline"
                onClick={() => markAll(s)}
                className="text-xs gap-1.5"
              >
                Mark All {statusConfig[s].label}
              </Button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-3">
          {(Object.entries(summary) as [AttStatus, number][]).map(([status, count]) => {
            const cfg = statusConfig[status]
            const Icon = cfg.icon
            return (
              <div key={status} className={cn('flex items-center gap-3 rounded-xl border px-4 py-3', cfg.color)}>
                <Icon className="w-5 h-5 shrink-0" />
                <div>
                  <p className="text-xl font-bold">{count}</p>
                  <p className="text-xs font-medium">{cfg.label}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Attendance sheet */}
        <div className="bg-card border border-border rounded-xl overflow-hidden flex-1">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <p className="text-sm font-semibold text-foreground">{selectedClass} — Attendance Sheet</p>
              <p className="text-xs text-muted-foreground">{new Date(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <Button
              size="sm"
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setSaved(true)}
            >
              <Save className="w-4 h-4" />
              {saved ? 'Saved!' : 'Save Attendance'}
            </Button>
          </div>

          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">#</th>
                  <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Student</th>
                  <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Admission No.</th>
                  <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody>
                {classStudents.map((s, i) => (
                  <tr key={s.id} className="border-b border-border last:border-0">
                    <td className="py-3 px-5 text-muted-foreground">{i + 1}</td>
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                          {s.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <span className="font-medium text-foreground">{s.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-5 font-mono text-xs text-muted-foreground">{s.admissionNo}</td>
                    <td className="py-3 px-5">
                      <div className="flex gap-1.5 flex-wrap">
                        {(['present', 'absent', 'late', 'excused'] as AttStatus[]).map(status => {
                          const cfg = statusConfig[status]
                          return (
                            <button
                              key={status}
                              onClick={() => handleMark(s.id, status)}
                              className={cn(
                                'px-2.5 py-1 text-xs rounded-md border font-medium transition-all',
                                marks[s.id] === status
                                  ? cfg.color
                                  : 'border-border text-muted-foreground hover:border-primary hover:text-primary bg-transparent'
                              )}
                            >
                              {cfg.label}
                            </button>
                          )
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
                {classStudents.length === 0 && (
                  <tr><td colSpan={4} className="py-12 text-center text-muted-foreground">No students in this class.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
