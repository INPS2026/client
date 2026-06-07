'use client';

import { Topbar } from '@/components/dashboard/topbar';
import { StatCard } from '@/components/dashboard/stat-card';
import { useStaffAuth, roleLabels } from '@/lib/auth-context';
import {
  getOverviewStats,
  getAttendanceTrend,
  getFeeBreakdown,
  announcements,
  storeRequests,
} from '@/lib/mock-data';
import {
  Users,
  UserCog,
  TrendingUp,
  Wallet,
  CalendarCheck,
  Package,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAllStaffsQuery } from '@/services/api/admin/staffs/staff.hook';
import { useStudents } from '@/services/api/admin/students/students.hook';

const PIE_COLORS = ['#2a9d8f', '#e9c46a', '#e76f51'];

function formatNaira(n: number) {
  return '₦' + n.toLocaleString('en-NG');
}

export default function OverviewPage() {
  const { user } = useStaffAuth();
  const stats = getOverviewStats();
  const trend = getAttendanceTrend();
  const feeBreakdown = getFeeBreakdown();
  const recentAnnouncements = announcements.slice(0, 3);
  const pendingStoreReqs = storeRequests.filter((r) => r.status === 'pending');
  const { data: staffs } = useAllStaffsQuery();
  const { data: students } = useStudents();
  if (!user) return null;

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title={`Welcome back, ${user.name.split(' ')[1] || user.name}`}
        subtitle={`${roleLabels[user.role]} — ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`}
      />

      <div className="flex-1 p-6 flex flex-col gap-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Students"
            value={students?.data.length ?? 0}
            sub="Active enrollments"
            icon={Users}
            accent="teal"
            trend={{ value: '3 new', up: true }}
          />
          <StatCard
            title="Total Staff"
            value={staffs?.data.length ?? 0}
            sub="Across all roles"
            icon={UserCog}
            accent="violet"
          />
          <StatCard
            title="Attendance Rate"
            value={`${stats.attendanceRate}%`}
            sub={`${stats.presentToday}/${stats.totalToday} today`}
            icon={CalendarCheck}
            accent="teal"
            trend={{ value: '2%', up: true }}
          />
          <StatCard
            title="Total Revenue"
            value={formatNaira(stats.totalRevenue)}
            sub="Fees collected"
            icon={Wallet}
            accent="amber"
            trend={{ value: '₦15k', up: true }}
          />
          <StatCard
            title="Outstanding"
            value={formatNaira(stats.outstandingFees)}
            sub="Unpaid fees"
            icon={TrendingUp}
            accent="rose"
          />
          <StatCard
            title="Low Stock"
            value={stats.lowStockItems}
            sub={`${stats.pendingRequests} pending requests`}
            icon={Package}
            accent="amber"
          />
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Attendance Trend
                </p>
                <p className="text-xs text-muted-foreground">
                  This week — all classes
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                This Week
              </Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={trend}
                margin={{ top: 0, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2a9d8f" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2a9d8f" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e76f51" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#e76f51" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="present"
                  stroke="#2a9d8f"
                  fill="url(#presentGrad)"
                  strokeWidth={2}
                  name="Present"
                />
                <Area
                  type="monotone"
                  dataKey="absent"
                  stroke="#e76f51"
                  fill="url(#absentGrad)"
                  strokeWidth={2}
                  name="Absent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card border border-border rounded-xl p-5">
            <div className="mb-4">
              <p className="text-sm font-semibold text-foreground">
                Fee Collection
              </p>
              <p className="text-xs text-muted-foreground">
                First Term 2024 breakdown
              </p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={feeBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {feeBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>}
                />
                <Tooltip
                  formatter={(v: number) => formatNaira(v)}
                  contentStyle={{ fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <p className="text-sm font-semibold text-foreground mb-4">
              Recent Announcements
            </p>
            <div className="flex flex-col gap-3">
              {recentAnnouncements.map((a) => (
                <div key={a.id} className="flex gap-3 items-start">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full mt-1.5 shrink-0',
                      a.priority === 'urgent' ? 'bg-rose-500' : 'bg-primary',
                    )}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {a.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {a.author} ·{' '}
                      {new Date(a.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  {a.priority === 'urgent' && (
                    <Badge
                      variant="destructive"
                      className="text-[10px] shrink-0"
                    >
                      Urgent
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-foreground">
                Pending Store Requests
              </p>
              {pendingStoreReqs.length > 0 && (
                <span className="flex items-center gap-1 text-xs text-amber-600">
                  <AlertCircle className="w-3 h-3" /> {pendingStoreReqs.length}{' '}
                  pending
                </span>
              )}
            </div>
            {pendingStoreReqs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No pending requests.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {pendingStoreReqs.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {r.requestedBy}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {r.department} · {r.items.map((i) => i.name).join(', ')}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-xs text-amber-600 border-amber-300 shrink-0"
                    >
                      Pending
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
