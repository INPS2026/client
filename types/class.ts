import { Level, Status } from '@/lib/constants';
import { ApiResponse } from '@/types/api';

export type Class = {
  id: string;
  name: string;
  level: Level;
  classTeacherId: string;
  assistantTeacherId: string;
  status: Status;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
};

export type Section = {
  id: string;
  name: string;
  classId: string;
  color: string;
  currentEnrollment: number;
  roomNumber: number;
  status: Status;
  classTeacher: string;
  assistantTeacher: string;
  createdAt: string;
  updatedAt: string;
};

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

export type GetClassesResponse = ApiResponse<Class[]>;
export type GetClassResponse = ApiResponse<Class>;
export type GetSectionResponse = ApiResponse<
  Omit<Section, 'currentEnrollment'>
>;

export type DeleteClassResponse = ApiResponse<null>;
export type DeleteSectionResponse = ApiResponse<null>;
