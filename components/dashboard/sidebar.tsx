'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Settings2,
  LogOut,
  Leaf,
  ChevronLeft,
  ChevronRight,
  ChevronDownIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '../ui/collapsible';

const ALL_NAV = [
  {
    key: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    href: '/dashboard',
    items: [{ key: 'overview', label: 'Overview', href: '/dashboard' }],
  },
  {
    key: 'students',
    label: 'Students',
    icon: Users,
    href: '/dashboard/students',
    items: [
      {
        key: 'all-students',
        label: 'All Students',
        href: '/dashboard/students',
      },
      {
        key: 'results',
        label: 'Results',
        href: '/dashboard/students/results',
      },
      {
        key: 'enrollments',
        label: 'Enrollments',
        href: '/dashboard/students/enrollments',
      },
    ],
  },
  {
    key: 'staff',
    label: 'Staff',
    icon: UserCog,
    href: '/dashboard/staff',
    items: [{ key: 'all-staff', label: 'All Staff', href: '/dashboard/staff' }],
  },
  {
    key: 'attendance',
    label: 'Attendance',
    icon: CalendarCheck,
    href: '/dashboard/attendance',
    items: [
      { key: 'attendance', label: 'Attendance', href: '/dashboard/attendance' },
    ],
  },
  {
    key: 'gradebook',
    label: 'Gradebook',
    icon: BookOpen,
    href: '/dashboard/gradebook',
    items: [
      { key: 'gradebook', label: 'Gradebook', href: '/dashboard/gradebook' },
    ],
  },
  {
    key: 'timetable',
    label: 'Timetable',
    icon: CalendarDays,
    href: '/dashboard/timetable',
    items: [
      { key: 'timetable', label: 'Timetable', href: '/dashboard/timetable' },
    ],
  },
  {
    key: 'fees',
    label: 'Fees',
    icon: Wallet,
    href: '/dashboard/fees',
    items: [{ key: 'fees', label: 'Fees', href: '/dashboard/fees' }],
  },
  {
    key: 'store',
    label: 'Store',
    icon: Package,
    href: '/dashboard/store',
    items: [{ key: 'store', label: 'Store', href: '/dashboard/store' }],
  },
  {
    key: 'communication',
    label: 'Communication',
    icon: MessageSquare,
    href: '/dashboard/communication',
    items: [
      {
        key: 'communication',
        label: 'Communication',
        href: '/dashboard/communication',
      },
    ],
  },
  {
    key: 'academic-config',
    label: 'Academic Config',
    icon: Settings2,
    href: '/dashboard/academic-config/sessions',
    items: [
      {
        key: 'sessions-terms',
        label: 'Sessions & Terms',
        href: '/dashboard/academic-config/sessions',
      },
      {
        key: 'academic-calendar',
        label: 'Academic Calendar',
        href: '/dashboard/academic-config/calendar',
      },
      {
        key: 'promotion-policy',
        label: 'Promotion Policy',
        href: '/dashboard/academic-config/promotion',
      },
      {
        key: 'class-management',
        label: 'Class Management',
        href: '/dashboard/academic-config/classes',
      },
      {
        key: 'subject-management',
        label: 'Subject Management',
        href: '/dashboard/academic-config/subjects',
      },
      {
        key: 'teacher-assignments',
        label: 'Teacher Assignments',
        href: '/dashboard/academic-config/assignments',
      },
    ],
  },
];

function matchesNavHref(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getActiveNavHref(pathname: string, hrefs: string[]) {
  const matches = hrefs.filter((href) => matchesNavHref(pathname, href));
  if (matches.length === 0) return undefined;
  return matches.sort((a, b) => b.length - a.length)[0];
}

export function Sidebar() {
  const { user, logout } = useStaffAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const allowed = roleNav[user.role];
  const navItems = ALL_NAV.flatMap((group) => {
    if (!allowed.includes(group.key)) return [];

    return group;
  });

  function handleLogout() {
    logout();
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
      <nav className="flex-1 px-2 py-4 flex flex-col gap-3 overflow-y-auto">
        {navItems.map((item) => {
          const siblingHrefs = item.items.map((subitem) => subitem.href);
          const activeHref = getActiveNavHref(pathname, siblingHrefs);
          const groupActive = activeHref !== undefined;

          return (
            <Collapsible key={item.key} defaultOpen={item.key === 'overview'}>
              <CollapsibleTrigger
                className={cn(
                  'flex items-center gap-3 w-full',
                  groupActive
                    ? 'text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground',
                )}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
                <ChevronDownIcon className="w-4 h-4 shrink-0 ml-auto" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                {item.items.map((subitem) => {
                  const isSubitemActive = activeHref === subitem.href;

                  return (
                    <Link
                      key={subitem.key}
                      href={subitem.href}
                      title={collapsed ? subitem.label : undefined}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        collapsed && 'justify-center px-0',
                        isSubitemActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
                      )}
                    >
                      {subitem.label}
                    </Link>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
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

