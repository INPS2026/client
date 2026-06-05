'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  useStaffAuth,
  roleLabels,
  roleColors,
  roleNav,
} from '@/lib/auth-context';
import {
  LayoutDashboard,
  Users,
  UserCog,
  CalendarCheck,
  BookOpen,
  CalendarDays,
  Wallet,
  Package,
  MessageSquare,
  LogOut,
  Leaf,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

const ALL_NAV = [
  {
    key: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    key: 'students',
    label: 'Students',
    icon: Users,
    href: '/dashboard/students',
  },
  { key: 'staff', label: 'Staff', icon: UserCog, href: '/dashboard/staff' },
  {
    key: 'attendance',
    label: 'Attendance',
    icon: CalendarCheck,
    href: '/dashboard/attendance',
  },
  {
    key: 'gradebook',
    label: 'Gradebook',
    icon: BookOpen,
    href: '/dashboard/gradebook',
  },
  {
    key: 'timetable',
    label: 'Timetable',
    icon: CalendarDays,
    href: '/dashboard/timetable',
  },
  { key: 'fees', label: 'Fees', icon: Wallet, href: '/dashboard/fees' },
  { key: 'store', label: 'Store', icon: Package, href: '/dashboard/store' },
  {
    key: 'communication',
    label: 'Communication',
    icon: MessageSquare,
    href: '/dashboard/communication',
  },
];

export function Sidebar() {
  const { user } = useStaffAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useStaffAuth();

  if (!user) return null;

  const allowed = roleNav[user.role];
  const navItems = ALL_NAV.filter((n) => allowed.includes(n.key));

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-200 shrink-0',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex items-center gap-3 px-4 py-5 border-b border-sidebar-border',
          collapsed && 'justify-center px-0',
        )}
      >
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
          <Leaf className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sidebar-accent-foreground font-bold text-sm leading-tight truncate">
              Greenleaf
            </p>
            <p className="text-sidebar-foreground text-[11px] truncate">
              School
            </p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 flex flex-col gap-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.key}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                collapsed && 'justify-center px-0',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User card */}
      <div
        className={cn(
          'px-3 py-4 border-t border-sidebar-border flex flex-col gap-3',
          collapsed && 'items-center px-2',
        )}
      >
        {!collapsed && (
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-semibold text-sidebar-accent-foreground truncate">
                {user.name}
              </p>
              <Badge
                className={cn('text-[10px] mt-0.5', roleColors[user.role])}
              >
                {roleLabels[user.role]}
              </Badge>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Sign Out"
          className={cn(
            'flex items-center gap-2 text-xs text-sidebar-foreground hover:text-rose-400 transition-colors px-1',
            collapsed && 'justify-center',
          )}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground z-10"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  );
}
