export interface Class {
  id: string;
  name: string;
  level: string;
  status: string;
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
  status: string;
  currentEnrollment: number;
}

export type CreateClassPayload = {
  name: string;
  level: string;
  status: string;
};

export type UpdateClassPayload = Partial<CreateClassPayload>;
export type CreateSectionPayload = {
  classId: string;
  name: string;
  color: string | null;
  classTeacher: string | null;
  assistantTeacher: string | null;
  roomNumber: number | null;
  status: string;
  currentEnrollment: number;
};
export type UpdateSectionPayload = Partial<Omit<CreateSectionPayload, 'classId'>>;

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type GetClassesResponse = ApiResponse<Class[]>;
export type GetClassResponse = ApiResponse<Class>;
export type GetSectionResponse = ApiResponse<Section>;

export type DeleteClassResponse = ApiResponse<null>;
export type DeleteSectionResponse = ApiResponse<null>;
