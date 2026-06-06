'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/dashboard/topbar';
import { roleLabels, roleColors } from '@/lib/auth-context';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, UserPlus, Mail, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/mock-data';
import {
  useAllStaffsQuery,
  useCreateStaffMutation,
  useDeactivateStaff,
  useReactivateStaff,
  useResetStaffPasswordMutation,
  useUpdateStaffMutation,
} from '@/services/api/admin/staffs/staff.hook';
import { Staff } from '@/services/api/admin/staffs/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CreateStaffForm } from '@/components/dashboard/create-staff-form';
import { toast } from 'sonner';

const statusColors = {
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  'on-leave': 'bg-amber-100 text-amber-700',
  INACTIVE: 'bg-slate-100 text-slate-600',
};

export default function StaffPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<Role | 'All'>('All');
  const [selected, setSelected] = useState<string | null>(null);
  const { data: staffs } = useAllStaffsQuery();
  const [filteredStaffs, setFilteredStaffs] = useState<Staff[] | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState<Staff | null>(null);

  const {
    mutateAsync: createStaff,
    isPending,
    isError,
    error,
  } = useCreateStaffMutation();
  const {
    mutateAsync: updateStaff,
    isPending: isUpdatingStaff,
    isError: isUpdateStaffError,
    error: updateStaffError,
  } = useUpdateStaffMutation();
  const { mutateAsync: resetPassword, isPending: isResettingPassword } =
    useResetStaffPasswordMutation();
  const { mutateAsync: deactivateStaff, isPending: isDeactivating } =
    useDeactivateStaff();
  const { mutateAsync: reactivateStaff, isPending: isReactivating } =
    useReactivateStaff();

  const roles: (Role | 'All')[] = [
    'All',
    'HEAD_TEACHER',
    'ADMIN',
    'CLASS_TEACHER',
    'SUBJECT_TEACHER',
    'BURSARY',
    'STOREKEEPER',
    'SUPPORT',
  ];

  useEffect(() => {
    if (!staffs) return;

    const filtered = staffs.data.filter((s) => {
      const matchSearch =
        s.firstName.toLowerCase().includes(search.toLowerCase()) ||
        s.lastName.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === 'All' || s.role === roleFilter;
      return matchSearch && matchRole;
    });
    setFilteredStaffs(filtered);
  }, [staffs, search, roleFilter]);

  // show error when create staff fails
  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);

  const selectedStaff = selected
    ? staffs?.data.find((s) => s.staffId === selected)
    : null;

  const openEdit = (staffId: string) => {
    setIsEdit(
      staffs?.data?.find((s) => s.staffId === selectedStaff?.staffId) ?? null,
    );
    setIsOpen(true);
  };

  const closeForm = () => {
    setIsOpen(false);
    setIsEdit(null);
  };

  const handleResetPassword = async (staffId: string) => {
    try {
      const response = await resetPassword(staffId);
      if (response.success) {
        toast.success(response.message);
      }
    } catch {}
  };

  const handleDeactivate = async (staffId: string) => {
    try {
      const response = await deactivateStaff(staffId);
      if (response.success) {
        toast.success(response.message);
      }
    } catch {}
  };

  const handleReactivate = async (staffId: string) => {
    try {
      const response = await reactivateStaff(staffId);
      if (response.success) {
        toast.success(response.message);
      }
    } catch {}
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Staff Management"
        subtitle={`${staffs?.data.length} staff members`}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden p-6 gap-4">
          {/* Toolbar */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button
              size="sm"
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setIsOpen(true)}
              disabled={isOpen}
            >
              <UserPlus className="w-4 h-4" /> Add Staff
            </Button>
          </div>

          {/* Role filter chips */}
          <div className="flex gap-2 flex-wrap">
            {roles.map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={cn(
                  'px-3 py-1 text-xs rounded-full border transition-colors font-medium',
                  roleFilter === r
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:border-primary hover:text-primary',
                )}
              >
                {r === 'All' ? 'All Roles' : roleLabels[r]}
              </button>
            ))}
          </div>

          {/* Cards grid */}
          <div className="flex-1 overflow-auto">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredStaffs?.map((s) => (
                <button
                  key={s.staffId}
                  onClick={() =>
                    setSelected(s.staffId === selected ? null : s.staffId)
                  }
                  className={cn(
                    'text-left bg-card border rounded-xl p-4 flex flex-col gap-3 transition-all hover:shadow-md',
                    selected === s.staffId
                      ? 'border-primary ring-1 ring-primary'
                      : 'border-border',
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold shrink-0">
                      {s.firstName[0].concat(s.lastName[0]).toUpperCase()}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {s.firstName} {s.lastName}
                      </p>
                      <Badge className={cn('text-xs mt-1', roleColors[s.role])}>
                        {roleLabels[s.role]}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">{s.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3 shrink-0" />
                      <span>{s.phone}</span>
                    </div>
                  </div>
                  <Badge
                    className={cn(
                      'text-xs self-start capitalize',
                      statusColors[s.status],
                    )}
                  >
                    {s.status}
                  </Badge>
                </button>
              ))}
              {filteredStaffs?.length === 0 && (
                <div className="col-span-full py-16 text-center text-muted-foreground">
                  No staff found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail panel */}
        {selectedStaff && (
          <aside className="w-72 border-l border-border bg-card p-5 overflow-y-auto shrink-0">
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                {selectedStaff.firstName[0]
                  .concat(selectedStaff.lastName[0])
                  .toUpperCase()}
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground">
                  {selectedStaff.firstName} {selectedStaff.lastName}
                </p>
                <Badge
                  className={cn('text-xs mt-1', roleColors[selectedStaff.role])}
                >
                  {roleLabels[selectedStaff.role]}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              {[
                { label: 'Staff ID', value: selectedStaff.staffId },
                { label: 'Email', value: selectedStaff.email },
                { label: 'Phone', value: selectedStaff.phone },
                {
                  label: 'Join Date',
                  value: new Date(selectedStaff.createdAt).toLocaleDateString(
                    'en-GB',
                  ),
                },
                {
                  label: 'Status',
                  value: selectedStaff.status.replace('-', ' '),
                },
              ].map((f) => (
                <div key={f.label} className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">
                    {f.label}
                  </span>
                  <span className="text-foreground font-medium capitalize">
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
                onClick={() => openEdit(selectedStaff.staffId)}
                disabled={isOpen}
              >
                Edit Profile
              </Button>
              {selectedStaff.status === 'ACTIVE' ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDeactivate(selectedStaff.staffId)}
                  className="w-full text-amber-600 border-amber-200"
                  disabled={isDeactivating}
                >
                  Mark On Leave
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleReactivate(selectedStaff.staffId)}
                  className="w-full text-emerald-600 border-emerald-200"
                  disabled={isReactivating}
                >
                  Mark Active
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className="w-full text-red-600 border-red-200"
                onClick={() => handleResetPassword(selectedStaff.staffId)}
                disabled={isResettingPassword}
              >
                Reset Password
              </Button>
            </div>
          </aside>
        )}
      </div>

      {/* Create/Edit Staff Modal */}
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeForm();
          } else {
            setIsOpen(open);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? 'Edit Staff' : 'Create New Staff'}
            </DialogTitle>
            <DialogDescription>
              {isEdit ? 'Edit the staff details' : 'Create a new staff account'}
            </DialogDescription>
          </DialogHeader>
          <CreateStaffForm
            closeForm={closeForm}
            create={createStaff}
            update={updateStaff}
            staff={isEdit}
          />
          <DialogFooter>
            <Button
              type="submit"
              form="create-staff-form"
              disabled={isPending || isUpdatingStaff}
            >
              {isEdit ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
