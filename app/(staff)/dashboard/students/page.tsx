'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { students } from '@/lib/mock-data';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, UserPlus, Filter, Users, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStudents } from '@/services/api/admin/students/students.hook';
import { DefaultFallback } from '@/components/DefaultFallback';
import { Student } from '@/services/api/admin/students/types';
import dayjs from 'dayjs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/dialog';
import { DialogTitle } from '@radix-ui/react-dialog';
import { CreateStudentForm } from '@/components/dashboard/create-student-form';

const statusColors = {
  active: 'bg-emerald-100 text-emerald-700',
  transferred: 'bg-amber-100 text-amber-700',
  graduated: 'bg-blue-100 text-blue-700',
};

const levelColors = {
  Nursery: 'bg-violet-100 text-violet-700',
  Primary: 'bg-teal/10 text-teal',
};

export default function StudentsPage() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Nursery' | 'Primary'>(
    'All',
  );
  const [selected, setSelected] = useState<string | null>(null);
  const { data: students, isLoading } = useStudents();
  const [filteredStudents, setFilteredStudents] = useState<Student[] | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  useEffect(() => {
    if (!students) return;

    const filtered = students.data.filter((s) => {
      const matchSearch =
        s.firstName.toLowerCase().includes(search.toLowerCase()) ||
        s.lastName.toLowerCase().includes(search.toLowerCase()) ||
        s.admissionNumber.toLowerCase().includes(search.toLowerCase()) ||
        s.enrollments[0]?.class.name
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchLevel =
        levelFilter === 'All' ||
        s.enrollments[0]?.class.level.toLowerCase().includes(levelFilter);

      return matchSearch && matchLevel;
    });

    setFilteredStudents(filtered);
  }, [search, levelFilter, students]);

  const selectedStudent = selected
    ? students?.data.find((s) => s.admissionNumber === selected)
    : null;

  if (isLoading) {
    return <DefaultFallback />;
  }

  const closeForm = () => {
    setIsOpen(false);
    setEditingStudent(null);
  };

  const openCreateForm = () => {
    setEditingStudent(null);
    setIsOpen(true);
  };

  const openEditForm = () => {
    if (!selectedStudent) return;
    setEditingStudent(selectedStudent);
    setIsOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Students"
        subtitle={`${students?.data?.length ?? 0} total enrollments`}
      />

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
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              {(['All', 'Nursery', 'Primary'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevelFilter(l)}
                  className={cn(
                    'px-3 py-1 text-sm rounded-md transition-colors font-medium',
                    levelFilter === l
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <Button
              size="sm"
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={openCreateForm}
              disabled={isOpen}
            >
              <UserPlus className="w-4 h-4" /> Add Student
            </Button>
          </div>

          {/* Stats strip */}
          <div className="flex gap-4 flex-wrap">
            {[
              {
                label: 'Total',
                value: students?.data?.length ?? 0,
                icon: Users,
              },
              {
                label: 'Nursery',
                value: students?.data?.filter((s) =>
                  s.enrollments[0]?.class?.level?.includes('NURSERY'),
                ).length,
                icon: GraduationCap,
              },
              {
                label: 'Primary',
                value: students?.data?.filter((s) =>
                  s.enrollments[0]?.class?.level?.includes('PRIMARY'),
                ).length,
                icon: GraduationCap,
              },
              {
                label: 'Active',
                value: students?.data?.filter((s) => s.status === 'ACTIVE')
                  .length,
                icon: Users,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2"
              >
                <stat.icon className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="flex-1 overflow-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Student
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Admission No.
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Class
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Level
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Gender
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents &&
                  filteredStudents.map((s) => (
                    <tr
                      key={s.admissionNumber}
                      onClick={() =>
                        setSelected(
                          s.admissionNumber === selected
                            ? null
                            : s.admissionNumber,
                        )
                      }
                      className={cn(
                        'border-b border-border last:border-0 cursor-pointer transition-colors',
                        selected === s.admissionNumber
                          ? 'bg-accent'
                          : 'hover:bg-muted/40',
                      )}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                            {s.firstName[0].toUpperCase()}
                            {s.lastName[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {s.firstName} {s.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Age {dayjs().diff(dayjs(s.dateOfBirth), 'year')}{' '}
                              years
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                        {s.admissionNumber}
                      </td>
                      <td className="py-3 px-4 text-foreground">
                        {s.enrollments[0]?.class.name ?? (
                          <span className="py-3 px-4 font-mono text-xs text-muted-foreground">
                            NIL
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            'text-xs',
                            levelColors[
                              s.enrollments[0]?.class.level.includes('Nursery')
                                ? 'Nursery'
                                : 'Primary'
                            ],
                          )}
                        >
                          {s.enrollments[0]?.class.level ?? (
                            <span className="py-3 px-4 font-mono text-xs text-muted-foreground">
                              NIL
                            </span>
                          )}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {s.gender}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            'text-xs capitalize',
                            statusColors[
                              s.status.toLowerCase() as keyof typeof statusColors
                            ],
                          )}
                        >
                          {s.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                {filteredStudents && filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No students found.
                    </td>
                  </tr>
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
                {selectedStudent.firstName[0].toUpperCase()}
                {selectedStudent.lastName[0].toUpperCase()}
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground">
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  {selectedStudent.admissionNumber}
                </p>
                <Badge
                  className={cn(
                    'text-xs mt-1',
                    statusColors[
                      selectedStudent.status as keyof typeof statusColors
                    ],
                  )}
                >
                  {selectedStudent.status}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              {[
                {
                  label: 'Class',
                  value: selectedStudent.enrollments[0]?.class.name,
                },
                {
                  label: 'Level',
                  value: selectedStudent.enrollments[0]?.class.level,
                },
                { label: 'Gender', value: selectedStudent.gender },
                {
                  label: 'Age',
                  value: `${dayjs().diff(dayjs(selectedStudent.dateOfBirth), 'years')} years`,
                },
                {
                  label: 'Admission Date',
                  value: new Date(
                    selectedStudent.admissionDate,
                  ).toLocaleDateString('en-GB'),
                },
                {
                  label: 'Parent',
                  value: selectedStudent.parent.fatherFirstName,
                },
                {
                  label: 'Parent Phone',
                  value: selectedStudent.parent.fatherPhone,
                },
                {
                  label: 'Parent Email',
                  value: selectedStudent.parent.fatherEmail,
                },
                { label: 'Address', value: selectedStudent.address },
              ].map((f) => (
                <div key={f.label} className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">
                    {f.label}
                  </span>
                  <span className="text-foreground font-medium text-sm">
                    {f.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 mt-6">
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                onClick={openEditForm}
              >
                Edit Student
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                Transfer / Deactivate
              </Button>
            </div>
          </aside>
        )}
      </div>

      {/* Create/Edit student modal */}
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          !open ? closeForm() : setIsOpen(true);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingStudent ? 'Edit Student' : 'Add New Student'}
            </DialogTitle>
          </DialogHeader>
          <CreateStudentForm
            key={editingStudent?.admissionNumber ?? 'new'}
            close={closeForm}
            student={editingStudent}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
