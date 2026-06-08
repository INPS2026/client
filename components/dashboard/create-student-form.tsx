'use client';

import { useEffect, useState } from 'react';
import { GENDERS } from '@/lib/constants';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Field, FieldError, FieldGroup, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { cn } from '@/lib/utils';
import {
  useRegisterStudent,
  useUpdateStudent,
} from '@/services/api/admin/students/students.hook';
import { Student } from '@/services/api/admin/students/types';
import { toast } from 'sonner';
import dayjs from 'dayjs';

const SPORT_HOUSES = ['RED', 'BLUE', 'GREEN', 'YELLOW'] as const;
const INTAKE_TYPES = ['NEW', 'TRANSFER'] as const;
const RELIGIONS = ['CHRISTIANITY', 'ISLAM', 'OTHER'] as const;
const MARITAL_STATUSES = [
  'MARRIED',
  'DIVORCED',
  'WIDOWED',
  'SEPARATED',
] as const;

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_DOC_TYPES = ['application/pdf', ...ACCEPTED_IMAGE_TYPES];

const fileRequired = (message: string) =>
  z.custom<File>((val) => val instanceof File, { message });

const optionalImageFile = z
  .instanceof(File)
  .refine((file) => file.size <= MAX_FILE_SIZE, 'Photo must be less than 5MB')
  .refine(
    (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
    'Photo must be JPEG, PNG, or WebP',
  )
  .optional();

const parentDataSchema = z.object({
  fatherFirstName: z
    .string()
    .min(1, { message: "Father's first name is required" }),
  fatherLastName: z
    .string()
    .min(1, { message: "Father's last name is required" }),
  fatherPhone: z
    .string()
    .min(1, { message: "Father's phone number is required" }),
  fatherEmail: z
    .string()
    .email({ message: 'Invalid email address' })
    .min(1, { message: "Father's email is required" }),
  fatherOccupation: z
    .string()
    .min(1, { message: "Father's occupation is required" }),
  motherFirstName: z
    .string()
    .min(1, { message: "Mother's first name is required" }),
  motherLastName: z
    .string()
    .min(1, { message: "Mother's last name is required" }),
  motherPhone: z
    .string()
    .min(1, { message: "Mother's phone number is required" }),
  motherEmail: z
    .string()
    .email({ message: 'Invalid email address' })
    .min(1, { message: "Mother's email is required" }),
  motherOccupation: z
    .string()
    .min(1, { message: "Mother's occupation is required" }),
  address: z.string().min(1, { message: "Parent's address is required" }),
  maritalStatus: z.string().min(1, { message: 'Marital status is required' }),
});

const baseStudentFormSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  gender: z.enum(GENDERS),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required' }),
  nationality: z.string().min(1, { message: 'Nationality is required' }),
  state: z.string().min(1, { message: 'State is required' }),
  lga: z.string().min(1, { message: 'LGA is required' }),
  religion: z.string().min(1, { message: 'Religion is required' }),
  healthInfo: z.string().min(1, { message: 'Health information is required' }),
  sportHouse: z.string().min(1, { message: 'Sport house is required' }),
  address: z.string().min(1, { message: 'Address is required' }),
  intakeType: z.string().min(1, { message: 'Intake type is required' }),
  admissionDate: z.string().min(1, { message: 'Admission date is required' }),
  accountEmail: z
    .string()
    .email({ message: 'Invalid email address' })
    .min(1, { message: 'Email is required' }),
  accountPhone: z.string().min(1, { message: 'Phone number is required' }),
  parentData: parentDataSchema,
});

const createStudentFormSchema = baseStudentFormSchema.extend({
  passportPhoto: fileRequired('Passport photo is required')
    .refine((file) => file.size <= MAX_FILE_SIZE, 'Photo must be less than 5MB')
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Photo must be JPEG, PNG, or WebP',
    ),
  admissionDocs: z
    .array(z.instanceof(File))
    .min(1, { message: 'At least one admission document is required' }),
});

const editStudentFormSchema = baseStudentFormSchema.extend({
  passportPhoto: optionalImageFile,
  admissionDocs: z.array(z.instanceof(File)).optional(),
});

export type CreateStudentFormData = z.infer<typeof createStudentFormSchema>;
export type EditStudentFormData = z.infer<typeof editStudentFormSchema>;
export type StudentFormData = CreateStudentFormData | EditStudentFormData;

const EMPTY_DEFAULTS: EditStudentFormData = {
  firstName: '',
  lastName: '',
  gender: 'MALE',
  dateOfBirth: '',
  nationality: '',
  state: '',
  lga: '',
  religion: '',
  healthInfo: '',
  sportHouse: '',
  address: '',
  intakeType: '',
  admissionDate: '',
  admissionDocs: undefined,
  accountEmail: '',
  accountPhone: '',
  parentData: {
    fatherFirstName: '',
    fatherLastName: '',
    fatherPhone: '',
    fatherEmail: '',
    fatherOccupation: '',
    motherFirstName: '',
    motherLastName: '',
    motherPhone: '',
    motherEmail: '',
    motherOccupation: '',
    address: '',
    maritalStatus: '',
  },
};

function getDefaultValues(student: Student | null): EditStudentFormData {
  if (!student) return EMPTY_DEFAULTS;

  const gender = GENDERS.includes(student.gender as (typeof GENDERS)[number])
    ? (student.gender as (typeof GENDERS)[number])
    : 'MALE';

  return {
    firstName: student.firstName,
    lastName: student.lastName,
    gender,
    dateOfBirth: dayjs(student.dateOfBirth).format('YYYY-MM-DD'),
    nationality: student.nationality,
    state: student.state,
    lga: student.lga,
    religion: student.religion,
    healthInfo: student.healthInfo,
    sportHouse: student.sportHouse,
    address: student.address,
    intakeType: student.intakeType,
    admissionDate: dayjs(student.admissionDate).format('YYYY-MM-DD'),
    passportPhoto: undefined,
    admissionDocs: undefined,
    accountEmail: student.parent.accountEmail,
    accountPhone: student.parent.accountPhone,
    parentData: {
      fatherFirstName: student.parent.fatherFirstName,
      fatherLastName: student.parent.fatherLastName,
      fatherPhone: student.parent.fatherPhone,
      fatherEmail: student.parent.fatherEmail,
      fatherOccupation: student.parent.fatherOccupation ?? '',
      motherFirstName: student.parent.motherFirstName,
      motherLastName: student.parent.motherLastName,
      motherPhone: student.parent.motherPhone,
      motherEmail: student.parent.motherEmail,
      motherOccupation: student.parent.motherOccupation ?? '',
      address: student.parent.address,
      maritalStatus: student.parent.maritalStatus,
    },
  };
}

const STEPS = [
  { id: 1, title: 'Student Info' },
  { id: 2, title: 'Documents' },
  { id: 3, title: 'Parent & Account' },
] as const;

const STEP_FIELDS: Record<
  number,
  (
    | keyof EditStudentFormData
    | `parentData.${keyof EditStudentFormData['parentData']}`
  )[]
> = {
  1: [
    'firstName',
    'lastName',
    'gender',
    'dateOfBirth',
    'nationality',
    'state',
    'lga',
    'religion',
    'healthInfo',
    'sportHouse',
    'address',
    'intakeType',
    'admissionDate',
  ],
  2: ['passportPhoto', 'admissionDocs'],
  3: [
    'accountEmail',
    'accountPhone',
    'parentData.fatherFirstName',
    'parentData.fatherLastName',
    'parentData.fatherPhone',
    'parentData.fatherEmail',
    'parentData.fatherOccupation',
    'parentData.motherFirstName',
    'parentData.motherLastName',
    'parentData.motherPhone',
    'parentData.motherEmail',
    'parentData.motherOccupation',
    'parentData.address',
    'parentData.maritalStatus',
  ],
};

function buildFormData(data: EditStudentFormData) {
  const fd = new FormData();

  fd.append('firstName', data.firstName);
  fd.append('lastName', data.lastName);
  fd.append('gender', data.gender);
  fd.append('dateOfBirth', data.dateOfBirth);
  fd.append('nationality', data.nationality);
  fd.append('state', data.state);
  fd.append('lga', data.lga);
  fd.append('religion', data.religion);
  fd.append('healthInfo', data.healthInfo);
  fd.append('sportHouse', data.sportHouse);
  fd.append('address', data.address);
  fd.append('intakeType', data.intakeType);
  fd.append('admissionDate', data.admissionDate);
  if (data.passportPhoto instanceof File) {
    fd.append('passportPhoto', data.passportPhoto);
  }
  data.admissionDocs?.forEach((file) => fd.append('admissionDocs', file));
  fd.append('accountEmail', data.accountEmail);
  fd.append('accountPhone', data.accountPhone);
  fd.append('parentData', JSON.stringify(data.parentData));

  return fd;
}

export const CreateStudentForm = ({
  close,
  student,
}: {
  close: () => void;
  student: Student | null;
}) => {
  const [step, setStep] = useState(1);
  const isEdit = !!student;

  const form = useForm<EditStudentFormData>({
    resolver: zodResolver(
      isEdit ? editStudentFormSchema : createStudentFormSchema,
    ),
    defaultValues: getDefaultValues(student),
  });

  const {
    mutateAsync: register,
    isPending: isRegistering,
    isError: isRegisterError,
    error: registerError,
  } = useRegisterStudent();

  const {
    mutateAsync: update,
    isPending: isUpdating,
    isError: isUpdateError,
    error: updateError,
  } = useUpdateStudent();

  const isPending = isRegistering || isUpdating;
  const mutationError = registerError ?? updateError;

  useEffect(() => {
    if (isRegisterError || isUpdateError) {
      toast.error(mutationError?.message ?? 'Something went wrong');
    }
  }, [isRegisterError, isUpdateError, mutationError]);

  const onSubmit = async (data: EditStudentFormData) => {
    const formData = buildFormData(data);

    try {
      if (student) {
        const response = await update({
          admissionNumber: student.admissionNumber,
          data: formData,
        });
        if (response.success) {
          toast.success(response.message ?? 'Student updated successfully');
          form.reset(getDefaultValues(null));
          close();
        }
      } else {
        const response = await register(formData);
        if (response.success) {
          toast.success(response.message ?? 'Student registered successfully');
          form.reset(getDefaultValues(null));
          close();
        }
      }
    } catch {}
  };

  const goToNextStep = async () => {
    const fields = STEP_FIELDS[step];
    const valid = await form.trigger(fields);
    setTimeout(() => {
      if (valid) setStep((s) => Math.min(s + 1, STEPS.length));
    }, 100);
  };

  const goToPrevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < STEPS.length) {
      await goToNextStep();
      return;
    }
    form.handleSubmit(onSubmit)(e);
  };

  return (
    <form
      id="create-student-form"
      onSubmit={handleFormSubmit}
      className="space-y-6 -mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4"
    >
      <nav aria-label="Form progress" className="flex items-center gap-2">
        {STEPS.map((s, index) => (
          <div key={s.id} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                step === s.id
                  ? 'bg-primary text-primary-foreground'
                  : step > s.id
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground',
              )}
            >
              {s.id}
            </div>
            <span
              className={cn(
                'hidden text-xs font-medium sm:inline',
                step === s.id ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {s.title}
            </span>
            {index < STEPS.length - 1 && (
              <div className="mx-1 h-px flex-1 bg-border" />
            )}
          </div>
        ))}
      </nav>

      {step === 1 && (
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
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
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
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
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
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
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
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="nationality"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nationality</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="eg. Nigerian"
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="religion"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Religion</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select religion" />
                    </SelectTrigger>
                    <SelectContent>
                      {RELIGIONS.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="state"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>State</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="eg. Lagos"
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="lga"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>LGA</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="eg. Ikeja"
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="sportHouse"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Sport House</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select sport house" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPORT_HOUSES.map((h) => (
                        <SelectItem key={h} value={h}>
                          {h}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="intakeType"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Intake Type</FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select intake type" />
                    </SelectTrigger>
                    <SelectContent>
                      {INTAKE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="admissionDate"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Admission Date</FieldLabel>
                  <Input
                    {...field}
                    type="date"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="healthInfo"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Health Information</FieldLabel>
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="Allergies, conditions, etc."
                  className="h-20"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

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
                  placeholder="Student residential address"
                  className="h-20"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      )}

      {step === 2 && (
        <FieldGroup>
          {isEdit && student?.passportPhoto && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Current passport photo
              </span>
              <a
                href={student.passportPhoto}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-primary hover:underline truncate"
              >
                {student.passportPhoto}
              </a>
            </div>
          )}

          <Controller
            control={form.control}
            name="passportPhoto"
            render={({ field: { onChange, ref, name }, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>
                  {isEdit
                    ? 'Replace Passport Photo (optional)'
                    : 'Passport Photo'}
                </FieldLabel>
                <Input
                  id={name}
                  name={name}
                  ref={ref}
                  type="file"
                  accept={ACCEPTED_IMAGE_TYPES.join(',')}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => onChange(e.target.files?.[0])}
                />
                {form.watch('passportPhoto') instanceof File && (
                  <p className="text-xs text-muted-foreground">
                    Selected: {form.watch('passportPhoto')?.name}
                  </p>
                )}
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {isEdit && (student?.admissionDocs ?? []).length > 0 && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Current admission documents
              </span>
              <ul className="text-xs text-muted-foreground space-y-0.5">
                {student.admissionDocs.map((doc) => (
                  <li key={doc}>
                    <a
                      href={doc}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline truncate block"
                    >
                      {doc}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Controller
            control={form.control}
            name="admissionDocs"
            render={({ field: { onChange, ref, name }, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>
                  {isEdit
                    ? 'Add Admission Documents (optional)'
                    : 'Admission Documents'}
                </FieldLabel>
                <Input
                  id={name}
                  name={name}
                  ref={ref}
                  type="file"
                  multiple
                  accept={ACCEPTED_DOC_TYPES.join(',')}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => onChange(Array.from(e.target.files ?? []))}
                />
                {(form.watch('admissionDocs') ?? []).length > 0 && (
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {form.watch('admissionDocs')?.map((file) => (
                      <li key={`${file.name}-${file.size}`}>{file.name}</li>
                    ))}
                  </ul>
                )}
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      )}

      {step === 3 && (
        <FieldGroup>
          <p className="text-sm font-medium text-foreground">Account</p>
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="accountEmail"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Account Email</FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="eg. parent@example.com"
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="accountPhone"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Account Phone</FieldLabel>
                  <Input
                    {...field}
                    type="tel"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="eg. +2348123456789"
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <p className="text-sm font-medium text-foreground pt-2">
            Parent / Guardian
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="parentData.fatherFirstName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Father&apos;s First Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="parentData.fatherLastName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Father&apos;s Last Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="parentData.fatherPhone"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Father&apos;s Phone
                  </FieldLabel>
                  <Input
                    {...field}
                    type="tel"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="parentData.fatherEmail"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Father&apos;s Email
                  </FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="parentData.fatherOccupation"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  Father&apos;s Occupation
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="parentData.motherFirstName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Mother&apos;s First Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="parentData.motherLastName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Mother&apos;s Last Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={form.control}
              name="parentData.motherPhone"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Mother&apos;s Phone
                  </FieldLabel>
                  <Input
                    {...field}
                    type="tel"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="parentData.motherEmail"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Mother&apos;s Email
                  </FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={form.control}
            name="parentData.motherOccupation"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  Mother&apos;s Occupation
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="parentData.address"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Parent Address</FieldLabel>
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  className="h-20"
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="parentData.maritalStatus"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Marital Status</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select marital status" />
                  </SelectTrigger>
                  <SelectContent>
                    {MARITAL_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      )}

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={goToPrevStep}
          disabled={step === 1}
        >
          Back
        </Button>
        {step < STEPS.length ? (
          <Button type="button" onClick={goToNextStep}>
            Next
          </Button>
        ) : (
          <Button type="submit" disabled={isPending}>
            {isEdit ? 'Update' : 'Submit'}
          </Button>
        )}
      </div>
    </form>
  );
};
