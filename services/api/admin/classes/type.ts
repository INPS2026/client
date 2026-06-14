import { Level } from '@/lib/constants';

export const STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export type Status = (typeof STATUSES)[number];

export interface Class {
  id: string;
  name: string;
  level: Level;
  status: Status;
  sections: Section[];
}

export interface Section {
  id: string;
  name: string;
  classId: string;
  color: null | string;
  classTeacher: null | string;
  assistantTeacher: null | string;
  roomNumber: null | number;
  status: Status;
  currentEnrollment: number;
}

export type CreateClassPayload = {
  name: string;
  level: Level;
  status: Status;
};

export type UpdateClassPayload = Partial<CreateClassPayload>;
export type CreateSectionPayload = {
  classId: string;
  name: string;
  color: string | null;
  classTeacher: string | null;
  assistantTeacher: string | null;
  roomNumber: number | null;
  status: Status;
};
export type UpdateSectionPayload = Partial<
  Omit<CreateSectionPayload, 'classId'>
>;

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type GetClassesResponse = ApiResponse<Class[]>;
export type GetClassResponse = ApiResponse<Class>;
export type GetSectionResponse = ApiResponse<
  Omit<Section, 'currentEnrollment'>
>;

export type DeleteClassResponse = ApiResponse<null>;
export type DeleteSectionResponse = ApiResponse<null>;
