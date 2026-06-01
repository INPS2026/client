'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useParentAuth } from '@/lib/parent-auth-context'
import {
  students, grades, fees, attendance, announcements, timetable,
  type Student,
} from '@/lib/mock-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Leaf, LogOut, CalendarCheck, BookOpen, Wallet,
  Bell, CheckCircle, XCircle, Clock, AlertCircle,
  TrendingUp, MessageSquare,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'
const DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

const attConfig: Record<string, { color: string; icon: React.ElementType; label: string }> = {
  present: { color: 'text-emerald-600', icon: CheckCircle, label: 'Present' },
  absent:  { color: 'text-rose-600',    icon: XCircle,     label: 'Absent' },
  late:    { color: 'text-amber-600',   icon: Clock,       label: 'Late' },
  excused: { color: 'text-blue-600',    icon: AlertCircle, label: 'Excused' },
}

const gradeColors: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-700',
  B: 'bg-teal-100 text-teal-700',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-orange-100 text-orange-700',
  F: 'bg-rose-100 text-rose-700',
}

const feeStatusConfig = {
  paid:    { color: 'bg-emerald-100 text-emerald-700', label: 'Paid' },
  pending: { color: 'bg-amber-100 text-amber-700',    label: 'Pending' },
  overdue: { color: 'bg-rose-100 text-rose-700',      label: 'Overdue' },
  partial: { color: 'bg-blue-100 text-blue-700',      label: 'Partial' },
}

const subjectColors: Record<string, string> = {
  'Mathematics':        'bg-blue-100 text-blue-800 border-blue-200',
  'English Language':   'bg-violet-100 text-violet-800 border-violet-200',
  'Basic Science':      'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Social Studies':     'bg-amber-100 text-amber-800 border-amber-200',
  'Physical Education': 'bg-rose-100 text-rose-800 border-rose-200',
  'Rhymes & Numbers':   'bg-pink-100 text-pink-800 border-pink-200',
  'Phonics & Reading':  'bg-teal-100 text-teal-800 border-teal-200',
  'Creative Arts':      'bg-orange-100 text-orange-800 border-orange-200',
}

function formatNaira(n: number) {
  return '₦' + n.toLocaleString('en-NG')
}

export default function ParentDashboard() {
  const { parent, logout } = useParentAuth()
  const router             = useRouter()
  const [selectedChildId, setSelectedChildId] = useState<string>('')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (!parent) { router.replace('/parent/login'); return }
    if (parent.childIds.length > 0) setSelectedChildId(parent.childIds[0])
  }, [hydrated, parent, router])

  if (!hydrated || !parent) return null

  const childStudents = students.filter(s => parent.childIds.includes(s.id))
  const child: Student | undefined = childStudents.find(s => s.id === selectedChildId) ?? childStudents[0]

  if (!child) return null

  const childGrades     = grades.filter(g => g.studentId === child.id)
  const childFees       = fees.filter(f => f.studentId === child.id)
  const childAttendance = attendance.filter(a => a.studentId === child.id)
  const childTimetable  = timetable.filter(t => t.class === child.class)
  const parentAnnouncements = announcements.filter(a => a.audience.includes('all') || a.audience.includes('parents'))

  const attPresent = childAttendance.filter(a => a.status === 'present').length
  const attAbsent  = childAttendance.filter(a => a.status === 'absent').length
  const attTotal   = childAttendance.length || 1
  const attRate    = Math.round((attPresent / attTotal) * 100)

  const totalFees   = childFees.reduce((s, f) => s + f.amount, 0)
  const paidFees    = childFees.reduce((s, f) => s + f.amountPaid, 0)
  const outstanding = totalFees - paidFees

  const avgScore = childGrades.length
    ? Math.round(childGrades.reduce((s, g) => s + (g.score / g.maxScore) * 100, 0) / childGrades.length)
    : 0

  function handleLogout() {
    logout()
    router.push('/parent/login')
  }

  // Timetable by day
  const byDay: Record<Day, typeof childTimetable> = { Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [] }
  childTimetable.forEach(s => byDay[s.day].push(s))
  DAYS.forEach(d => byDay[d].sort((a, b) => a.startTime.localeCompare(b.startTime)))

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <header className="bg-sidebar border-b border-sidebar-border px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sidebar-accent-foreground font-bold text-sm leading-tight">Greenleaf School</p>
            <p className="text-sidebar-foreground text-xs">Parent Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {childStudents.length > 1 && (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs text-sidebar-foreground">Viewing:</span>
              <div className="flex gap-1">
                {childStudents.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedChildId(s.id)}
                    className={cn(
                      'px-3 py-1.5 text-xs rounded-lg font-medium transition-colors',
                      selectedChildId === s.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-sidebar-accent text-sidebar-foreground hover:text-sidebar-accent-foreground'
                    )}
                  >
                    {s.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-sidebar-accent-foreground">{parent.name}</p>
            <p className="text-[11px] text-sidebar-foreground">Parent / Guardian</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs text-sidebar-foreground hover:text-rose-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Child info banner */}
        <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold shrink-0">
            {child.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-foreground">{child.name}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{child.class} · {child.level} · Admission No: {child.admissionNo}</p>
            <div className="flex gap-3 mt-3 flex-wrap">
              <div className="flex items-center gap-1.5 text-sm">
                <CalendarCheck className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground">{attRate}%</span>
                <span className="text-muted-foreground">Attendance</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground">{avgScore}%</span>
                <span className="text-muted-foreground">Average Score</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <Wallet className="w-4 h-4 text-primary" />
                <span className={cn('font-semibold', outstanding > 0 ? 'text-rose-600' : 'text-emerald-600')}>
                  {outstanding > 0 ? `${formatNaira(outstanding)} outstanding` : 'All fees paid'}
                </span>
              </div>
            </div>
          </div>
          <Badge className={cn('text-xs shrink-0', child.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground')}>
            {child.status}
          </Badge>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview">
          <TabsList className="bg-muted w-full flex overflow-x-auto">
            <TabsTrigger value="overview"    className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><TrendingUp className="w-3.5 h-3.5" /> Overview</TabsTrigger>
            <TabsTrigger value="attendance"  className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><CalendarCheck className="w-3.5 h-3.5" /> Attendance</TabsTrigger>
            <TabsTrigger value="grades"      className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><BookOpen className="w-3.5 h-3.5" /> Results</TabsTrigger>
            <TabsTrigger value="fees"        className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><Wallet className="w-3.5 h-3.5" /> Fees</TabsTrigger>
            <TabsTrigger value="timetable"   className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><CalendarCheck className="w-3.5 h-3.5" /> Timetable</TabsTrigger>
            <TabsTrigger value="notices"     className="flex-1 min-w-max gap-1.5 text-xs sm:text-sm"><Bell className="w-3.5 h-3.5" /> Notices</TabsTrigger>
          </TabsList>

          {/* ── OVERVIEW ── */}
          <TabsContent value="overview" className="mt-6 flex flex-col gap-5">
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Attendance Rate', value: `${attRate}%`, sub: `${attPresent} present, ${attAbsent} absent`, icon: CalendarCheck, good: attRate >= 75 },
                { label: 'Avg. Score',      value: `${avgScore}%`, sub: `${childGrades.length} subjects recorded`, icon: BookOpen, good: avgScore >= 50 },
                { label: 'Fee Balance',     value: formatNaira(outstanding), sub: `${formatNaira(paidFees)} paid of ${formatNaira(totalFees)}`, icon: Wallet, good: outstanding === 0 },
              ].map(stat => (
                <div key={stat.label} className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', stat.good ? 'bg-primary/10' : 'bg-rose-100')}>
                      <stat.icon className={cn('w-4 h-4', stat.good ? 'text-primary' : 'text-rose-600')} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.sub}</p>
                </div>
              ))}
            </div>

            {/* Recent grades */}
            {childGrades.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-5">
                <p className="text-sm font-semibold text-foreground mb-4">Latest Results — First Term 2024</p>
                <div className="flex flex-col gap-2">
                  {childGrades.map(g => {
                    const pct = Math.round((g.score / g.maxScore) * 100)
                    return (
                      <div key={g.id} className="flex items-center gap-4">
                        <span className="text-sm text-foreground w-36 shrink-0">{g.subject}</span>
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-foreground w-12 text-right">{g.score}/{g.maxScore}</span>
                        <Badge className={cn('text-xs w-8 justify-center', gradeColors[g.grade] || 'bg-muted')}>{g.grade}</Badge>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Latest announcements */}
            <div className="bg-card border border-border rounded-xl p-5">
              <p className="text-sm font-semibold text-foreground mb-4">Recent Notices</p>
              <div className="flex flex-col gap-3">
                {parentAnnouncements.slice(0, 3).map(a => (
                  <div key={a.id} className="flex gap-3 items-start border-b border-border last:border-0 pb-3 last:pb-0">
                    <div className={cn('w-2 h-2 rounded-full mt-2 shrink-0', a.priority === 'urgent' ? 'bg-rose-500' : 'bg-primary')} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">{a.body}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    {a.priority === 'urgent' && <Badge variant="destructive" className="text-[10px] shrink-0">Urgent</Badge>}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* ── ATTENDANCE ── */}
          <TabsContent value="attendance" className="mt-6">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">Attendance Record</p>
                <div className="flex gap-3">
                  {Object.entries(attConfig).map(([key, cfg]) => (
                    <div key={key} className={cn('flex items-center gap-1 text-xs', cfg.color)}>
                      <cfg.icon className="w-3 h-3" />
                      <span>{cfg.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              {childAttendance.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground text-sm">No attendance records yet.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Class</th>
                      <th className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {childAttendance.map(a => {
                      const cfg = attConfig[a.status]
                      return (
                        <tr key={a.id} className="border-b border-border last:border-0">
                          <td className="py-3 px-5 text-muted-foreground">{new Date(a.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                          <td className="py-3 px-5 text-foreground">{a.class}</td>
                          <td className="py-3 px-5">
                            <div className={cn('flex items-center gap-1.5 text-sm font-medium', cfg.color)}>
                              <cfg.icon className="w-4 h-4" />
                              <span>{cfg.label}</span>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>

          {/* ── GRADES ── */}
          <TabsContent value="grades" className="mt-6">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Academic Results — First Term 2024</p>
                <p className="text-xs text-muted-foreground mt-0.5">{child.class}</p>
              </div>
              {childGrades.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground text-sm">No grade records yet.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      {['Subject', 'Term', 'Score', 'Grade', 'Remarks'].map(h => (
                        <th key={h} className="text-left py-3 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {childGrades.map(g => {
                      const pct = Math.round((g.score / g.maxScore) * 100)
                      return (
                        <tr key={g.id} className="border-b border-border last:border-0">
                          <td className="py-3 px-5 font-medium text-foreground">{g.subject}</td>
                          <td className="py-3 px-5 text-muted-foreground text-xs">{g.term} {g.year}</td>
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="font-semibold text-foreground">{g.score}<span className="text-muted-foreground font-normal">/{g.maxScore}</span></span>
                            </div>
                          </td>
                          <td className="py-3 px-5">
                            <Badge className={cn('text-xs font-bold', gradeColors[g.grade] || 'bg-muted')}>{g.grade}</Badge>
                          </td>
                          <td className="py-3 px-5 text-muted-foreground text-xs">{g.remarks}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>

          {/* ── FEES ── */}
          <TabsContent value="fees" className="mt-6 flex flex-col gap-5">
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Total Billed', value: formatNaira(totalFees), color: 'text-foreground' },
                { label: 'Amount Paid',  value: formatNaira(paidFees),  color: 'text-emerald-600' },
                { label: 'Outstanding',  value: formatNaira(outstanding), color: outstanding > 0 ? 'text-rose-600' : 'text-emerald-600' },
              ].map(stat => (
                <div key={stat.label} className="bg-card border border-border rounded-xl px-5 py-4">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className={cn('text-2xl font-bold mt-1', stat.color)}>{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Fee Records</p>
              </div>
              {childFees.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground text-sm">No fee records.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      {['Fee Type', 'Term', 'Amount', 'Paid', 'Balance', 'Due Date', 'Status'].map(h => (
                        <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {childFees.map(f => (
                      <tr key={f.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-4 font-medium text-foreground">{f.feeType}</td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{f.term} {f.year}</td>
                        <td className="py-3 px-4 font-medium text-foreground">{formatNaira(f.amount)}</td>
                        <td className="py-3 px-4 text-emerald-600 font-medium">{formatNaira(f.amountPaid)}</td>
                        <td className="py-3 px-4">
                          <span className={f.amount - f.amountPaid > 0 ? 'text-rose-600 font-medium' : 'text-muted-foreground'}>
                            {formatNaira(f.amount - f.amountPaid)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground text-xs">{new Date(f.dueDate).toLocaleDateString('en-GB')}</td>
                        <td className="py-3 px-4">
                          <Badge className={cn('text-xs', feeStatusConfig[f.status].color)}>{feeStatusConfig[f.status].label}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>

          {/* ── TIMETABLE ── */}
          <TabsContent value="timetable" className="mt-6">
            <div className="bg-card border border-border rounded-xl p-5">
              <p className="text-sm font-semibold text-foreground mb-5">{child.class} — Weekly Timetable</p>
              <div className="grid grid-cols-5 gap-2">
                {DAYS.map(day => (
                  <div key={day} className="flex flex-col gap-2">
                    <div className="bg-sidebar text-sidebar-accent-foreground rounded-lg px-2 py-2 text-center">
                      <p className="text-xs font-semibold uppercase tracking-wide">{day.slice(0, 3)}</p>
                    </div>
                    {byDay[day].length === 0 ? (
                      <div className="bg-muted/40 border border-dashed border-border rounded-lg px-2 py-5 text-center">
                        <p className="text-xs text-muted-foreground">—</p>
                      </div>
                    ) : (
                      byDay[day].map(slot => (
                        <div
                          key={slot.id}
                          className={cn('rounded-lg border px-2 py-2.5 text-xs flex flex-col gap-1', subjectColors[slot.subject] || 'bg-slate-100 text-slate-700 border-slate-200')}
                        >
                          <p className="font-semibold leading-tight">{slot.subject}</p>
                          <p className="opacity-70">{slot.startTime}–{slot.endTime}</p>
                          <p className="opacity-60">{slot.room}</p>
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* ── NOTICES ── */}
          <TabsContent value="notices" className="mt-6">
            <div className="flex flex-col gap-4">
              {parentAnnouncements.length === 0 ? (
                <div className="py-16 text-center text-muted-foreground">No notices.</div>
              ) : (
                parentAnnouncements.map(a => (
                  <div key={a.id} className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <MessageSquare className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{a.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{a.author} · {new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        </div>
                      </div>
                      {a.priority === 'urgent' && <Badge variant="destructive" className="text-xs shrink-0">Urgent</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{a.body}</p>
                    {a.class && <Badge variant="outline" className="text-xs self-start">{a.class}</Badge>}
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
