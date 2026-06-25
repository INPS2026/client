'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { timetable } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Eye, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useClasses } from '@/services/api/admin/classes/classes.hook';
import { useSubjects } from '@/services/api/admin/subjects/subjects.hook';
import { useGetTeachers } from '@/services/api/admin/staffs/staff.hook';
import { SearchType } from '@/services/api/search';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
const DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const subjectColors: Record<string, string> = {
  Mathematics: 'bg-blue-100 text-blue-800 border-blue-200',
  'English Language': 'bg-violet-100 text-violet-800 border-violet-200',
  'Basic Science': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Social Studies': 'bg-amber-100 text-amber-800 border-amber-200',
  'Physical Education': 'bg-rose-100 text-rose-800 border-rose-200',
  'Rhymes & Numbers': 'bg-pink-100 text-pink-800 border-pink-200',
  'Phonics & Reading': 'bg-teal/10 text-teal border-teal/30',
  'Creative Arts': 'bg-orange-100 text-orange-800 border-orange-200',
};

const allClasses = [...new Set(timetable.map((t) => t.class))].sort();

export default function TimetablePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [queryType, setQueryType] = useState<SearchType[]>([
    'classes',
    'staff',
  ]);

  const { data: classesData } = useClasses();
  const { data: subjectsData } = useSubjects();
  const {
    allTeachers,
    isLoading: isLoadingTeachers,
    error: teacherError,
  } = useGetTeachers();

  const classes = classesData?.data ?? [];
  const sections = classes.flatMap((klass) => ({
    className: klass.name,
    ...klass.sections.find((section) => section.status === 'ACTIVE'),
  }));
  const subjects = subjectsData?.data ?? [];

  // const [selectedClass, setSelectedClass] = useState(allClasses[0]);

  // const slots = timetable.filter((t) => t.class === selectedClass);

  // const byDay: Record<Day, typeof slots> = {
  //   Monday: [],
  //   Tuesday: [],
  //   Wednesday: [],
  //   Thursday: [],
  //   Friday: [],
  // };
  // slots.forEach((s) => byDay[s.day].push(s));
  // DAYS.forEach((d) =>
  //   byDay[d].sort((a, b) => a.startTime.localeCompare(b.startTime)),
  // );

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Timetable" subtitle="Class schedules and periods" />

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        <Tabs defaultValue="sections">
          <TabsList>
            <TabsTrigger value="sections">Sections</TabsTrigger>
            <TabsTrigger value="teachers">Teachers</TabsTrigger>
          </TabsList>
          <TabsContent value="sections">
            <div className="rounded-xl border border-border bg-card overflow-auto">
              <table className="w-full min-w-[980px]">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Section
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Class
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Room
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sections.length > 0 &&
                    sections.map((section) => (
                      <tr
                        key={section.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="py-3 px-4">{section.name}</td>
                        <td className="py-3 px-4">{section.className}</td>
                        <td className="py-3 px-4">{section.roomNumber}</td>
                        <td className="py-3 px-4">
                          <Button size="sm" variant="outline" asChild>
                            <Link
                              href={`/dashboard/timetable/sections/${section.id}`}
                            >
                              View Schedule
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
        {/* Class tabs */}
        {/* <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap flex-1">
            {allClasses.map((cls) => (
              <button
                key={cls}
                onClick={() => setSelectedClass(cls)}
                className={cn(
                  'px-4 py-2 text-sm rounded-lg border font-medium transition-colors',
                  selectedClass === cls
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:border-primary hover:text-primary bg-card',
                )}
              >
                {cls}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
          >
            <PlusCircle className="w-4 h-4" /> Add Period
          </Button>
        </div> */}

        {/* Grid */}
        {/* <div className="grid grid-cols-5 gap-3 flex-1">
          {DAYS.map((day) => (
            <div key={day} className="flex flex-col gap-2">
              <div className="bg-sidebar text-sidebar-foreground rounded-lg px-3 py-2 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide">
                  {day}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {byDay[day].length === 0 ? (
                  <div className="bg-muted/40 border border-dashed border-border rounded-lg px-3 py-6 text-center">
                    <p className="text-xs text-muted-foreground">No periods</p>
                  </div>
                ) : (
                  byDay[day].map((slot) => {
                    const color =
                      subjectColors[slot.subject] ||
                      'bg-slate-100 text-slate-700 border-slate-200';
                    return (
                      <div
                        key={slot.id}
                        className={cn(
                          'rounded-lg border px-3 py-3 text-xs flex flex-col gap-1',
                          color,
                        )}
                      >
                        <p className="font-semibold leading-tight">
                          {slot.subject}
                        </p>
                        <p className="opacity-70">
                          {slot.startTime} – {slot.endTime}
                        </p>
                        <p className="opacity-70 truncate">
                          {slot.teacherName.split(' ').slice(0, 2).join(' ')}
                        </p>
                        <p className="opacity-60">{slot.room}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div> */}

        {/* Legend */}
        {/* <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground font-medium">
            Subjects:
          </span>
          {Object.entries(subjectColors).map(([subject, color]) => (
            <span
              key={subject}
              className={cn(
                'text-xs px-2 py-0.5 rounded border font-medium',
                color,
              )}
            >
              {subject}
            </span>
          ))}
        </div> */}
      </div>
    </div>
  );
}
