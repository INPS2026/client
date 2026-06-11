'use client';

import { useMemo, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  NEWSLETTER_STATUSES,
  NEWSLETTER_TARGETS,
  NEWSLETTER_TYPES,
  Newsletter,
  NewsletterStatus,
  NewsletterTarget,
  NewsLetterType,
} from '@/services/api/admin/newsletters/types';
import { PlusCircle, MessageSquare, Send, Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const targetColors: Record<NewsletterTarget, string> = {
  ALL: 'bg-violet-100 text-violet-700',
  STAFF: 'bg-slate-100 text-slate-700',
  PARENT: 'bg-amber-100 text-amber-700',
};

const statusColors: Record<NewsletterStatus, string> = {
  DRAFT: 'bg-blue-100 text-blue-700',
  PUBLISHED: 'bg-emerald-100 text-emerald-700',
};

const typeColors: Record<NewsLetterType, string> = {
  ANNOUNCEMENT: 'bg-rose-100 text-rose-700',
  NEWSLETTER: 'bg-teal-100 text-teal-700',
};

const initialNewsletters: Newsletter[] = [
  {
    id: 'nl-1',
    title: 'Welcome Back: First Week Plan',
    content:
      'Classes resume on Monday. Please review the timetable updates and ensure attendance is marked before 9am.',
    type: 'ANNOUNCEMENT',
    target: 'STAFF',
    status: 'DRAFT',
    publishedAt: new Date(),
    sentAt: new Date(),
    createdAt: new Date(),
  },
  {
    id: 'nl-2',
    title: 'Term Opening Bulletin',
    content:
      'Dear parents, welcome to the new term. Kindly complete fee clearance and uniform checks by end of week.',
    type: 'NEWSLETTER',
    target: 'PARENT',
    status: 'PUBLISHED',
    publishedAt: new Date(),
    sentAt: new Date(),
    createdAt: new Date(),
  },
];

type NewsletterFormState = {
  title: string;
  content: string;
  type: NewsLetterType;
  target: NewsletterTarget;
};

const emptyForm: NewsletterFormState = {
  title: '',
  content: '',
  type: 'ANNOUNCEMENT',
  target: 'ALL',
};

export default function CommunicationPage() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>(initialNewsletters);
  const [search, setSearch] = useState('');
  const [targetFilter, setTargetFilter] = useState<'ALL' | NewsletterTarget>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | NewsletterStatus>('ALL');
  const [composing, setComposing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<NewsletterFormState>(emptyForm);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return newsletters.filter((item) => {
      const matchSearch =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      const matchTarget = targetFilter === 'ALL' || item.target === targetFilter;
      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchSearch && matchTarget && matchStatus;
    });
  }, [newsletters, search, targetFilter, statusFilter]);

  const resetComposer = () => {
    setForm(emptyForm);
    setEditingId(null);
    setComposing(false);
  };

  const handleCreateOrUpdate = () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    if (editingId) {
      setNewsletters((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...form }
            : item,
        ),
      );
      toast.success('Communication updated');
    } else {
      const created: Newsletter = {
        id: `nl-${Date.now()}`,
        title: form.title.trim(),
        content: form.content.trim(),
        type: form.type,
        target: form.target,
        status: 'DRAFT',
        publishedAt: new Date(),
        sentAt: new Date(),
        createdAt: new Date(),
      };
      setNewsletters((prev) => [created, ...prev]);
      toast.success('Communication created');
    }
    resetComposer();
  };

  const handleEdit = (item: Newsletter) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      content: item.content,
      type: item.type,
      target: item.target,
    });
    setComposing(true);
  };

  const handleDelete = (id: string) => {
    setNewsletters((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetComposer();
    }
    toast.success('Communication deleted');
  };

  const handlePublish = (id: string) => {
    setNewsletters((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'PUBLISHED', publishedAt: new Date() }
          : item,
      ),
    );
    toast.success('Announcement published');
  };

  const handleSend = (id: string) => {
    setNewsletters((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'PUBLISHED',
              publishedAt: item.publishedAt ?? new Date(),
              sentAt: new Date(),
            }
          : item,
      ),
    );
    toast.success('Announcement sent');
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Communication"
        subtitle="Create and manage newsletters and announcements"
      />

      <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or content..."
              className="w-64"
            />
            <select
              className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
              value={targetFilter}
              onChange={(e) =>
                setTargetFilter(e.target.value as 'ALL' | NewsletterTarget)
              }
            >
              <option value="ALL">All Targets</option>
              {NEWSLETTER_TARGETS.map((target) => (
                <option key={target} value={target}>
                  {target}
                </option>
              ))}
            </select>
            <select
              className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | NewsletterStatus)
              }
            >
              <option value="ALL">All Statuses</option>
              {NEWSLETTER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <Button
            size="sm"
            onClick={() => {
              if (composing) {
                resetComposer();
              } else {
                setComposing(true);
              }
            }}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <PlusCircle className="w-4 h-4" />
            {composing ? 'Cancel' : 'New Communication'}
          </Button>
        </div>

        {composing && (
          <div className="bg-card border border-primary/30 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-primary" />
              <p className="text-sm font-semibold text-foreground">
                {editingId ? 'Edit Communication' : 'Create Communication'}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="news-title">Title</Label>
              <Input
                id="news-title"
                placeholder="Title..."
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="news-content">Content</Label>
              <Textarea
                id="news-content"
                rows={4}
                placeholder="Write your message..."
                value={form.content}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, content: e.target.value }))
                }
              />
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <select
                className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    type: e.target.value as NewsLetterType,
                  }))
                }
              >
                {NEWSLETTER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <select
                className="h-9 px-3 text-sm rounded-lg border border-border bg-background text-foreground"
                value={form.target}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    target: e.target.value as NewsletterTarget,
                  }))
                }
              >
                {NEWSLETTER_TARGETS.map((target) => (
                  <option key={target} value={target}>
                    {target}
                  </option>
                ))}
              </select>
              <Button
                size="sm"
                onClick={handleCreateOrUpdate}
                className="ml-auto"
              >
                {editingId ? 'Save Changes' : 'Create'}
              </Button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto flex flex-col gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground leading-tight">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Created{' '}
                      {new Date(item.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={cn('text-xs', typeColors[item.type])}>
                    {item.type}
                  </Badge>
                  <Badge className={cn('text-xs', targetColors[item.target])}>
                    {item.target}
                  </Badge>
                  <Badge className={cn('text-xs', statusColors[item.status])}>
                    {item.status}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.content}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive border-destructive/40 hover:bg-destructive/10"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={item.status === 'PUBLISHED'}
                  onClick={() => handlePublish(item.id)}
                >
                  Publish
                </Button>
                <Button
                  size="sm"
                  className="gap-1"
                  onClick={() => handleSend(item.id)}
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </Button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="flex-1 flex items-center justify-center py-20 text-muted-foreground">
              No communication records found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
