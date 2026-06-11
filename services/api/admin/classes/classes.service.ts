import { request } from '@/lib/axios';
import {
  Class,
  CreateClassPayload,
  CreateSectionPayload,
  DeleteClassResponse,
  DeleteSectionResponse,
  GetClassResponse,
  GetClassesResponse,
  GetSectionResponse,
  Section,
  UpdateClassPayload,
  UpdateSectionPayload,
} from './type';

let classesDb: Class[] = [
  {
    id: 'cls-nur-1',
    name: 'Nursery 1',
    level: 'NURSERY',
    status: 'ACTIVE',
    sections: [
      {
        id: 'sec-nur-1a',
        name: 'A',
        classId: 'cls-nur-1',
        color: 'violet',
        classTeacher: 'Amina Yusuf',
        assistantTeacher: 'Grace Obi',
        roomNumber: 3,
        status: 'ACTIVE',
        currentEnrollment: 24,
      },
    ],
  },
  {
    id: 'cls-pry-4',
    name: 'Primary 4',
    level: 'PRIMARY',
    status: 'ACTIVE',
    sections: [
      {
        id: 'sec-pry-4b',
        name: 'B',
        classId: 'cls-pry-4',
        color: 'teal',
        classTeacher: 'Chinedu Eze',
        assistantTeacher: null,
        roomNumber: 12,
        status: 'ACTIVE',
        currentEnrollment: 31,
      },
    ],
  },
];

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const makeId = () =>
  `cls-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
const makeSectionId = () =>
  `sec-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;

export const getClasses = async (): Promise<GetClassesResponse> => {
  const res = await request({ url: '/admin/classes', method: 'GET' });
  return res;
};

export const getClass = async (id: string): Promise<GetClassResponse> => {
  const res = await request({ url: `/admin/classes/${id}`, method: 'GET' });
  return res;
};

export const createClass = async (
  payload: CreateClassPayload,
): Promise<GetClassResponse> => {
  await wait();
  const created: Class = {
    id: makeId(),
    name: payload.name,
    level: payload.level,
    status: payload.status,
    sections: [],
  };
  classesDb = [created, ...classesDb];
  return { success: true, message: 'Class created', data: created };
};

export const updateClass = async (
  id: string,
  payload: UpdateClassPayload,
): Promise<GetClassResponse> => {
  await wait();
  const idx = classesDb.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw { message: 'Class not found', status: 404 };
  }
  classesDb[idx] = { ...classesDb[idx], ...payload };
  return { success: true, message: 'Class updated', data: classesDb[idx] };
};

export const deleteClass = async (id: string): Promise<DeleteClassResponse> => {
  await wait();
  const exists = classesDb.some((c) => c.id === id);
  if (!exists) {
    throw { message: 'Class not found', status: 404 };
  }
  classesDb = classesDb.filter((c) => c.id !== id);
  return { success: true, message: 'Class deleted', data: null };
};

export const createSection = async (
  payload: CreateSectionPayload,
): Promise<GetSectionResponse> => {
  await wait();
  const idx = classesDb.findIndex((c) => c.id === payload.classId);
  if (idx === -1) {
    throw { message: 'Class not found', status: 404 };
  }
  const created: Section = {
    id: makeSectionId(),
    ...payload,
  };
  classesDb[idx].sections = [...classesDb[idx].sections, created];
  return { success: true, message: 'Section created', data: created };
};

export const updateSection = async (
  id: string,
  payload: UpdateSectionPayload,
): Promise<GetSectionResponse> => {
  await wait();
  for (const cls of classesDb) {
    const sectionIdx = cls.sections.findIndex((s) => s.id === id);
    if (sectionIdx !== -1) {
      cls.sections[sectionIdx] = { ...cls.sections[sectionIdx], ...payload };
      return {
        success: true,
        message: 'Section updated',
        data: cls.sections[sectionIdx],
      };
    }
  }
  throw { message: 'Section not found', status: 404 };
};

export const deleteSection = async (
  id: string,
): Promise<DeleteSectionResponse> => {
  await wait();
  for (const cls of classesDb) {
    const before = cls.sections.length;
    cls.sections = cls.sections.filter((s) => s.id !== id);
    if (cls.sections.length !== before) {
      return { success: true, message: 'Section deleted', data: null };
    }
  }
  throw { message: 'Section not found', status: 404 };
};
