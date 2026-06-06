'use client';

import { z } from 'zod';
import { GENDERS, ROLES, TEACHER_ROLES } from '@/lib/constants';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, FieldError, FieldGroup, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';
import { UseMutateAsyncFunction } from '@tanstack/react-query';
import { CreateStaffResponse, Staff } from '@/services/api/admin/staffs/types';
import dayjs from 'dayjs';
import { UpdateStaffArgs } from '@/services/api/admin/staffs/staff.service';

const formSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  email: z.string().email({ message: 'Invalid email address' }),
  phone: z.string().min(1, { message: 'Phone number is required' }),
  role: z.enum(ROLES),
  secondaryRole: z.enum(TEACHER_ROLES).nullable().optional(),
  gender: z.enum(GENDERS),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required' }),
  address: z.string().min(1, { message: 'Address is required' }),
});

export type CreateStaffFormData = z.infer<typeof formSchema>;

const getDefaults = (staff: Staff | null) => {
  if (!staff) return undefined;

  const defaults: Partial<CreateStaffFormData> = {};

  const keys = Object.keys(staff).filter((key) =>
    Object.keys(formSchema.shape).includes(key),
  ) as Array<keyof CreateStaffFormData>;

  const s = staff as unknown as Record<string, any>;

  for (const key of keys) {
    if (key === 'dateOfBirth') {
      defaults[key] = dayjs(s[key]).format('YYYY-MM-DD');
    } else {
      defaults[key] = s[key] as any;
    }
  }

  return defaults as CreateStaffFormData;
};

export const CreateStaffForm = ({
  closeForm,
  create,
  staff,
  update,
}: {
  closeForm: () => void;
  create: UseMutateAsyncFunction<
    CreateStaffResponse,
    Error,
    CreateStaffFormData
  >;
  update: UseMutateAsyncFunction<CreateStaffResponse, Error, UpdateStaffArgs>;
  staff: Staff | null;
}) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaults(staff) ?? {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'CLASS_TEACHER',
      secondaryRole: undefined,
      gender: 'MALE',
      dateOfBirth: '',
      address: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    if (staff) {
      // Edit staff
      try {
        const response = await update({
          staffId: staff.staffId,
          data,
        });
        if (response.success) {
          toast.success(response.message);
          form.reset();
          closeForm();
        }
      } catch {}
    } else {
      // Create staff
      try {
        const response = await create(data);
        if (response.success) {
          toast.success(response.message);
          form.reset();
          closeForm();
        }
      } catch {}
    }
  };

  return (
    <form
      id="create-staff-form"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-8 -mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4"
    >
      <FieldGroup>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="firstName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>First Name</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="eg. John"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="lastName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Last Name</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="eg. Doe"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  {...field}
                  type="email"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="eg. john@example.com"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="phone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                <Input
                  {...field}
                  type="tel"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="eg. +2348123456789"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="role"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Role</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="secondaryRole"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Secondary Role</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value ?? ''}
                  onValueChange={field.onChange}
                  disabled={!form.watch('role').includes('TEACHER')}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEACHER_ROLES.map((sr) => (
                      <SelectItem key={sr} value={sr}>
                        {sr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={form.control}
            name="gender"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Gender</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDERS.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="dateOfBirth"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Date of Birth</FieldLabel>
                <Input
                  {...field}
                  type="date"
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="eg. 1990-01-01"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
        <Controller
          control={form.control}
          name="address"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Address</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="eg. 123 Main St, Anytown, USA"
                className="h-24"
              />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
    </form>
  );
};
