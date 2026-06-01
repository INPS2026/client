'use client'

import { useState } from 'react'
import { Topbar } from '@/components/dashboard/topbar'
import { announcements } from '@/lib/mock-data'
import { roleLabels } from '@/lib/auth-context'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PlusCircle, MessageSquare, Megaphone, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

const priorityColors = {
  normal: 'bg-blue-100 text-blue-700',
  urgent: 'bg-rose-100 text-rose-700',
}

const audienceColors: Record<string, string> = {
  all:     'bg-violet-100 text-violet-700',
  staff:   'bg-slate-100 text-slate-700',
  parents: 'bg-amber-100 text-amber-700',
}

export default function CommunicationPage() {
  const [composing, setComposing] = useState(false)
  const [filter, setFilter] = useState<'all' | 'staff' | 'parents'>('all')
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [sent, setSent] = useState(false)

  const filtered = announcements.filter(a =>
    filter === 'all' || a.audience.includes(filter)
  )

  function handleSend() {
    if (newTitle && newBody) {
      setSent(true)
      setTimeout(() => { setSent(false); setComposing(false); setNewTitle(''); setNewBody('') }, 2000)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Communication" subtitle="Announcements and notices to staff and parents" />

      <div className="flex flex-1 overflow-hidden">
        {/* Announcements list */}
        <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              {(['all', 'staff', 'parents'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-md font-medium transition-colors capitalize',
                    filter === f ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {f === 'all' ? 'All Notices' : f === 'staff' ? 'Staff Only' : 'To Parents'}
                </button>
              ))}
            </div>
            <Button
              size="sm"
              onClick={() => setComposing(v => !v)}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <PlusCircle className="w-4 h-4" />
              {composing ? 'Cancel' : 'New Announcement'}
            </Button>
          </div>

          {/* Compose panel */}
          {composing && (
            <div className="bg-card border border-primary/30 rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-primary" />
                <p className="text-sm font-semibold text-foreground">Compose Announcement</p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="ann-title">Title</Label>
                <Input id="ann-title" placeholder="Announcement title..." value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="ann-body">Message</Label>
                <Textarea id="ann-body" placeholder="Write your message here..." rows={4} value={newBody} onChange={e => setNewBody(e.target.value)} />
              </div>
              <div className="flex items-center gap-3">
                <select className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>All (Staff + Parents)</option>
                  <option>Staff Only</option>
                  <option>Parents Only</option>
                </select>
                <select className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option>Normal Priority</option>
                  <option>Urgent</option>
                </select>
                <Button
                  size="sm"
                  onClick={handleSend}
                  className="ml-auto gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Bell className="w-4 h-4" />
                  {sent ? 'Sent!' : 'Send Announcement'}
                </Button>
              </div>
            </div>
          )}

          {/* Announcements feed */}
          <div className="flex-1 overflow-auto flex flex-col gap-3">
            {filtered.map(a => (
              <div
                key={a.id}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground leading-tight">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {a.author} · {roleLabels[a.authorRole]} · {new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {a.audience.map(aud => (
                      <Badge key={aud} className={cn('text-xs capitalize', audienceColors[aud])}>{aud}</Badge>
                    ))}
                    <Badge className={cn('text-xs', priorityColors[a.priority])}>{a.priority}</Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{a.body}</p>
                {a.class && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{a.class}</Badge>
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="flex-1 flex items-center justify-center py-20 text-muted-foreground">
                No announcements found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
