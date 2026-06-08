export type Student = {
  admissionNumber: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: Date;
  nationality: string;
  state: string;
  lga: string;
  religion: string;
  healthInfo: string;
  sportHouse: string;
  address: string;
  status: string;
  intakeType: string;
  passportPhoto: string;
  admissionDocs: string[];
  biometricId: string | null;
  admissionDate: Date;
  graduationDate: string | null;
  createdAt: Date;
  updatedAt: Date;
  parent: Parent;
  enrollments: Enrollment[];
};

export type Enrollment = {
  classId: string;
  sectionId: string;
  academicYear: string;
  term: string;
  status: string;
  transferredAt: string | null;
  previousSectionId: string | null;
  transferCount: number;
  createdAt: Date;
  updatedAt: Date;
  class: Class;
  section: Section;
};

export type Class = {
  name: string;
  level: string;
  classTeacherId: string;
  assistantTeacherId: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Section = {
  classId: string;
  name: string;
  currentEnrollment: number;
  color: string;
  roomNumber: number | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Parent = {
  accountEmail: string;
  accountPhone: string;
  fatherFirstName: string;
  fatherLastName: string;
  fatherPhone: string;
  fatherEmail: string;
  fatherOccupation: string | null;
  motherFirstName: string;
  motherLastName: string;
  motherPhone: string;
  motherEmail: string;
  motherOccupation: string | null;
  address: string;
  maritalStatus: string;
  biometricId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type GetAllStudentsResponse = {
  success: boolean;
  data: Student[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export type CreateStudentResponse = {
  success: boolean;
  message: string;
  data: Student;
};
