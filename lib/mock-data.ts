// ─── Types ────────────────────────────────────────────────────────────────────

export type Role =
  | 'CLASS_TEACHER'
  | 'SUBJECT_TEACHER'
  | 'ADMIN'
  | 'HEAD_TEACHER'
  | 'BURSARY'
  | 'STOREKEEPER'
  | 'SUPPORT'

export interface StaffUser {
  id: string
  name: string
  role: Role
  email: string
  phone: string
  subject?: string
  className?: string
  joinDate: string
  status: 'active' | 'on-leave' | 'inactive'
  password: string
}

export interface Student {
  id: string
  name: string
  admissionNo: string
  class: string
  level: 'Nursery' | 'Primary'
  gender: 'Male' | 'Female'
  age: number
  parentName: string
  parentEmail: string
  parentPhone: string
  address: string
  admissionDate: string
  status: 'active' | 'transferred' | 'graduated'
}

export interface AttendanceRecord {
  id: string
  studentId: string
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  class: string
}

export interface GradeRecord {
  id: string
  studentId: string
  class: string
  subject: string
  term: string
  year: number
  score: number
  maxScore: number
  grade: string
  remarks: string
}

export interface FeeRecord {
  id: string
  studentId: string
  studentName: string
  class: string
  feeType: string
  term: string
  year: number
  amount: number
  amountPaid: number
  dueDate: string
  status: 'paid' | 'pending' | 'overdue' | 'partial'
  receiptNo?: string
}

export interface TimetableSlot {
  id: string
  class: string
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'
  startTime: string
  endTime: string
  subject: string
  teacherName: string
  room: string
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  quantity: number
  unit: string
  reorderLevel: number
  unitPrice: number
  supplier: string
  lastRestocked: string
  status: 'in-stock' | 'low-stock' | 'out-of-stock'
}

export interface StoreRequest {
  id: string
  requestedBy: string
  department: string
  date: string
  items: { name: string; quantity: number }[]
  status: 'pending' | 'approved' | 'rejected' | 'fulfilled'
  notes?: string
}

export interface Announcement {
  id: string
  title: string
  body: string
  author: string
  authorRole: Role
  date: string
  audience: ('all' | 'staff' | 'parents')[]
  priority: 'normal' | 'urgent'
  class?: string
}

export interface ParentUser {
  id: string
  name: string
  email: string
  phone: string
  password: string
  childIds: string[]
}

// ─── Staff ────────────────────────────────────────────────────────────────────

export const staff: StaffUser[] = [
  { id: 'ST001', name: 'Mrs. Adaeze Okafor', role: 'HEAD_TEACHER',     email: 'adaeze.okafor@greenleaf.edu', phone: '0801-234-5678', joinDate: '2018-09-01', status: 'active', password: 'head123' },
  { id: 'ST002', name: 'Mr. Emeka Nwosu',    role: 'ADMIN',             email: 'emeka.nwosu@greenleaf.edu',   phone: '0802-345-6789', joinDate: '2019-01-15', status: 'active', password: 'admin123' },
  { id: 'ST003', name: 'Mrs. Ngozi Eze',     role: 'CLASS_TEACHER',    email: 'ngozi.eze@greenleaf.edu',     phone: '0803-456-7890', joinDate: '2020-09-01', status: 'active', className: 'Primary 1A', password: 'class123' },
  { id: 'ST004', name: 'Mr. Chidi Obi',      role: 'CLASS_TEACHER',    email: 'chidi.obi@greenleaf.edu',     phone: '0804-567-8901', joinDate: '2021-01-10', status: 'active', className: 'Primary 2B', password: 'class456' },
  { id: 'ST005', name: 'Miss Amaka Igwe',    role: 'CLASS_TEACHER',    email: 'amaka.igwe@greenleaf.edu',    phone: '0805-678-9012', joinDate: '2021-09-01', status: 'active', className: 'Nursery 1', password: 'class789' },
  { id: 'ST006', name: 'Mr. Kelechi Anya',   role: 'SUBJECT_TEACHER',  email: 'kelechi.anya@greenleaf.edu',  phone: '0806-789-0123', joinDate: '2020-09-01', status: 'active', subject: 'Mathematics', password: 'subj123' },
  { id: 'ST007', name: 'Mrs. Ifeoma Nze',    role: 'SUBJECT_TEACHER',  email: 'ifeoma.nze@greenleaf.edu',    phone: '0807-890-1234', joinDate: '2019-09-01', status: 'on-leave', subject: 'English Language', password: 'subj456' },
  { id: 'ST008', name: 'Mr. Uche Dim',       role: 'SUBJECT_TEACHER',  email: 'uche.dim@greenleaf.edu',      phone: '0808-901-2345', joinDate: '2022-01-01', status: 'active', subject: 'Basic Science', password: 'subj789' },
  { id: 'ST009', name: 'Mrs. Chioma Otu',    role: 'BURSARY',          email: 'chioma.otu@greenleaf.edu',    phone: '0809-012-3456', joinDate: '2018-09-01', status: 'active', password: 'bursary123' },
  { id: 'ST010', name: 'Mr. Sunday Aleke',   role: 'STOREKEEPER',      email: 'sunday.aleke@greenleaf.edu',  phone: '0810-123-4567', joinDate: '2019-06-01', status: 'active', password: 'store123' },
  { id: 'ST011', name: 'Miss Blessing Onu',  role: 'SUPPORT',          email: 'blessing.onu@greenleaf.edu',  phone: '0811-234-5678', joinDate: '2022-09-01', status: 'active', password: 'support123' },
  { id: 'ST012', name: 'Mr. Tobenna Mba',    role: 'CLASS_TEACHER',    email: 'tobenna.mba@greenleaf.edu',   phone: '0812-345-6789', joinDate: '2023-01-01', status: 'active', className: 'Primary 3A', password: 'class321' },
]

// ─── Students ─────────────────────────────────────────────────────────────────

export const students: Student[] = [
  { id: 'S001', name: 'Adanna Obi',      admissionNo: 'GLS/2022/001', class: 'Primary 1A', level: 'Primary', gender: 'Female', age: 7,  parentName: 'Mr. Emeka Obi',    parentEmail: 'parent1@mail.com', parentPhone: '0801-111-2222', address: '12 Aba Road, Enugu',    admissionDate: '2022-09-05', status: 'active' },
  { id: 'S002', name: 'Chukwuemeka Eze', admissionNo: 'GLS/2022/002', class: 'Primary 1A', level: 'Primary', gender: 'Male',   age: 7,  parentName: 'Mrs. Ada Eze',     parentEmail: 'parent2@mail.com', parentPhone: '0802-222-3333', address: '45 Trans-Ekulu, Enugu', admissionDate: '2022-09-05', status: 'active' },
  { id: 'S003', name: 'Zara Mohammed',   admissionNo: 'GLS/2021/003', class: 'Primary 2B', level: 'Primary', gender: 'Female', age: 8,  parentName: 'Alhaji Mohammed',  parentEmail: 'parent3@mail.com', parentPhone: '0803-333-4444', address: '7 Independence Layout', admissionDate: '2021-09-06', status: 'active' },
  { id: 'S004', name: 'Ikenna Nwosu',    admissionNo: 'GLS/2021/004', class: 'Primary 2B', level: 'Primary', gender: 'Male',   age: 8,  parentName: 'Mr. Paul Nwosu',   parentEmail: 'parent4@mail.com', parentPhone: '0804-444-5555', address: '23 Ogui Road, Enugu',   admissionDate: '2021-09-06', status: 'active' },
  { id: 'S005', name: 'Toluwalope Ade',  admissionNo: 'GLS/2023/005', class: 'Primary 3A', level: 'Primary', gender: 'Female', age: 9,  parentName: 'Mr. Tunde Ade',    parentEmail: 'tunde.ade@mail.com', parentPhone: '0805-555-6666', address: '11 GRA Enugu', admissionDate: '2023-01-10', status: 'active' },
  { id: 'S006', name: 'David Okeke',     admissionNo: 'GLS/2023/006', class: 'Primary 3A', level: 'Primary', gender: 'Male',   age: 9,  parentName: 'Mrs. Grace Okeke', parentEmail: 'parent6@mail.com', parentPhone: '0806-666-7777', address: '88 Nike Lake Road',     admissionDate: '2023-01-10', status: 'active' },
  { id: 'S007', name: 'Simi Lawal',      admissionNo: 'GLS/2023/007', class: 'Nursery 1',  level: 'Nursery', gender: 'Female', age: 4,  parentName: 'Mr. Femi Lawal',   parentEmail: 'femi.lawal@mail.com', parentPhone: '0807-777-8888', address: '3 Asata, Enugu', admissionDate: '2023-09-04', status: 'active' },
  { id: 'S008', name: 'Kolade Bello',    admissionNo: 'GLS/2023/008', class: 'Nursery 1',  level: 'Nursery', gender: 'Male',   age: 4,  parentName: 'Mrs. Yetunde Bello', parentEmail: 'parent8@mail.com', parentPhone: '0808-888-9999', address: '6 Obiagu Road', admissionDate: '2023-09-04', status: 'active' },
  { id: 'S009', name: 'Precious Onah',   admissionNo: 'GLS/2020/009', class: 'Primary 3A', level: 'Primary', gender: 'Female', age: 10, parentName: 'Mr. John Onah',    parentEmail: 'parent9@mail.com', parentPhone: '0809-999-0000', address: '55 Coal Camp, Enugu',   admissionDate: '2020-09-07', status: 'active' },
  { id: 'S010', name: 'Emmanuel Ugwu',   admissionNo: 'GLS/2022/010', class: 'Primary 1A', level: 'Primary', gender: 'Male',   age: 7,  parentName: 'Mrs. Helen Ugwu',  parentEmail: 'parent10@mail.com', parentPhone: '0810-000-1111', address: '14 New Haven, Enugu', admissionDate: '2022-09-05', status: 'active' },
  { id: 'S011', name: 'Fatima Suleiman', admissionNo: 'GLS/2021/011', class: 'Primary 2B', level: 'Primary', gender: 'Female', age: 8,  parentName: 'Mr. Abubakar Suleiman', parentEmail: 'parent11@mail.com', parentPhone: '0811-111-2222', address: '32 Uwani, Enugu', admissionDate: '2021-09-06', status: 'active' },
  { id: 'S012', name: 'Miracle Nnaji',   admissionNo: 'GLS/2024/012', class: 'Nursery 1',  level: 'Nursery', gender: 'Female', age: 3,  parentName: 'Mr. Victor Nnaji', parentEmail: 'parent12@mail.com', parentPhone: '0812-222-3333', address: '9 Enugu-Onitsha Exp.', admissionDate: '2024-01-08', status: 'active' },
]

// ─── Attendance ───────────────────────────────────────────────────────────────

export const attendance: AttendanceRecord[] = [
  { id: 'A001', studentId: 'S001', date: '2024-11-18', status: 'present', class: 'Primary 1A' },
  { id: 'A002', studentId: 'S002', date: '2024-11-18', status: 'absent',  class: 'Primary 1A' },
  { id: 'A003', studentId: 'S010', date: '2024-11-18', status: 'late',    class: 'Primary 1A' },
  { id: 'A004', studentId: 'S003', date: '2024-11-18', status: 'present', class: 'Primary 2B' },
  { id: 'A005', studentId: 'S004', date: '2024-11-18', status: 'present', class: 'Primary 2B' },
  { id: 'A006', studentId: 'S011', date: '2024-11-18', status: 'excused', class: 'Primary 2B' },
  { id: 'A007', studentId: 'S005', date: '2024-11-18', status: 'present', class: 'Primary 3A' },
  { id: 'A008', studentId: 'S006', date: '2024-11-18', status: 'present', class: 'Primary 3A' },
  { id: 'A009', studentId: 'S009', date: '2024-11-18', status: 'absent',  class: 'Primary 3A' },
  { id: 'A010', studentId: 'S007', date: '2024-11-18', status: 'present', class: 'Nursery 1' },
  { id: 'A011', studentId: 'S008', date: '2024-11-18', status: 'present', class: 'Nursery 1' },
  { id: 'A012', studentId: 'S012', date: '2024-11-18', status: 'present', class: 'Nursery 1' },
]

// ─── Grades ───────────────────────────────────────────────────────────────────

function grade(score: number, max: number): string {
  const pct = (score / max) * 100
  if (pct >= 75) return 'A'
  if (pct >= 60) return 'B'
  if (pct >= 50) return 'C'
  if (pct >= 40) return 'D'
  return 'F'
}

function remarks(score: number, max: number): string {
  const pct = (score / max) * 100
  if (pct >= 75) return 'Excellent'
  if (pct >= 60) return 'Good'
  if (pct >= 50) return 'Average'
  if (pct >= 40) return 'Below Average'
  return 'Needs Improvement'
}

export const grades: GradeRecord[] = [
  { id: 'G001', studentId: 'S001', class: 'Primary 1A', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 82, maxScore: 100, grade: grade(82, 100), remarks: remarks(82, 100) },
  { id: 'G002', studentId: 'S001', class: 'Primary 1A', subject: 'English Language', term: 'First Term', year: 2024, score: 74, maxScore: 100, grade: grade(74, 100), remarks: remarks(74, 100) },
  { id: 'G003', studentId: 'S002', class: 'Primary 1A', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 55, maxScore: 100, grade: grade(55, 100), remarks: remarks(55, 100) },
  { id: 'G004', studentId: 'S002', class: 'Primary 1A', subject: 'English Language', term: 'First Term', year: 2024, score: 60, maxScore: 100, grade: grade(60, 100), remarks: remarks(60, 100) },
  { id: 'G005', studentId: 'S003', class: 'Primary 2B', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 91, maxScore: 100, grade: grade(91, 100), remarks: remarks(91, 100) },
  { id: 'G006', studentId: 'S003', class: 'Primary 2B', subject: 'Basic Science',    term: 'First Term', year: 2024, score: 88, maxScore: 100, grade: grade(88, 100), remarks: remarks(88, 100) },
  { id: 'G007', studentId: 'S004', class: 'Primary 2B', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 43, maxScore: 100, grade: grade(43, 100), remarks: remarks(43, 100) },
  { id: 'G008', studentId: 'S004', class: 'Primary 2B', subject: 'Social Studies',   term: 'First Term', year: 2024, score: 67, maxScore: 100, grade: grade(67, 100), remarks: remarks(67, 100) },
  { id: 'G009', studentId: 'S005', class: 'Primary 3A', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 78, maxScore: 100, grade: grade(78, 100), remarks: remarks(78, 100) },
  { id: 'G010', studentId: 'S005', class: 'Primary 3A', subject: 'English Language', term: 'First Term', year: 2024, score: 83, maxScore: 100, grade: grade(83, 100), remarks: remarks(83, 100) },
  { id: 'G011', studentId: 'S006', class: 'Primary 3A', subject: 'Basic Science',    term: 'First Term', year: 2024, score: 70, maxScore: 100, grade: grade(70, 100), remarks: remarks(70, 100) },
  { id: 'G012', studentId: 'S009', class: 'Primary 3A', subject: 'Mathematics',      term: 'First Term', year: 2024, score: 38, maxScore: 100, grade: grade(38, 100), remarks: remarks(38, 100) },
  { id: 'G013', studentId: 'S010', class: 'Primary 1A', subject: 'Social Studies',   term: 'First Term', year: 2024, score: 65, maxScore: 100, grade: grade(65, 100), remarks: remarks(65, 100) },
  { id: 'G014', studentId: 'S011', class: 'Primary 2B', subject: 'English Language', term: 'First Term', year: 2024, score: 79, maxScore: 100, grade: grade(79, 100), remarks: remarks(79, 100) },
]

// ─── Fees ─────────────────────────────────────────────────────────────────────

export const fees: FeeRecord[] = [
  { id: 'F001', studentId: 'S001', studentName: 'Adanna Obi',      class: 'Primary 1A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 55000, amountPaid: 55000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-001' },
  { id: 'F002', studentId: 'S002', studentName: 'Chukwuemeka Eze', class: 'Primary 1A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 55000, amountPaid: 27500, dueDate: '2024-09-30', status: 'partial', receiptNo: 'RCP-2024-002' },
  { id: 'F003', studentId: 'S003', studentName: 'Zara Mohammed',   class: 'Primary 2B', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 58000, amountPaid: 58000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-003' },
  { id: 'F004', studentId: 'S004', studentName: 'Ikenna Nwosu',    class: 'Primary 2B', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 58000, amountPaid: 0,     dueDate: '2024-09-30', status: 'overdue' },
  { id: 'F005', studentId: 'S005', studentName: 'Toluwalope Ade',  class: 'Primary 3A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 62000, amountPaid: 62000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-005' },
  { id: 'F006', studentId: 'S006', studentName: 'David Okeke',     class: 'Primary 3A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 62000, amountPaid: 31000, dueDate: '2024-09-30', status: 'partial', receiptNo: 'RCP-2024-006' },
  { id: 'F007', studentId: 'S007', studentName: 'Simi Lawal',      class: 'Nursery 1',  feeType: 'School Fees', term: 'First Term', year: 2024, amount: 48000, amountPaid: 48000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-007' },
  { id: 'F008', studentId: 'S008', studentName: 'Kolade Bello',    class: 'Nursery 1',  feeType: 'School Fees', term: 'First Term', year: 2024, amount: 48000, amountPaid: 0,     dueDate: '2024-09-30', status: 'overdue' },
  { id: 'F009', studentId: 'S009', studentName: 'Precious Onah',   class: 'Primary 3A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 62000, amountPaid: 62000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-009' },
  { id: 'F010', studentId: 'S010', studentName: 'Emmanuel Ugwu',   class: 'Primary 1A', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 55000, amountPaid: 55000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-010' },
  { id: 'F011', studentId: 'S001', studentName: 'Adanna Obi',      class: 'Primary 1A', feeType: 'Bus Fee',     term: 'First Term', year: 2024, amount: 15000, amountPaid: 15000, dueDate: '2024-09-30', status: 'paid',    receiptNo: 'RCP-2024-011' },
  { id: 'F012', studentId: 'S011', studentName: 'Fatima Suleiman', class: 'Primary 2B', feeType: 'School Fees', term: 'First Term', year: 2024, amount: 58000, amountPaid: 0,     dueDate: '2024-09-30', status: 'pending' },
]

// ─── Timetable ────────────────────────────────────────────────────────────────

export const timetable: TimetableSlot[] = [
  // Primary 1A
  { id: 'T001', class: 'Primary 1A', day: 'Monday',    startTime: '08:00', endTime: '09:00', subject: 'Mathematics',      teacherName: 'Mr. Kelechi Anya',  room: 'Room 3' },
  { id: 'T002', class: 'Primary 1A', day: 'Monday',    startTime: '09:00', endTime: '10:00', subject: 'English Language',  teacherName: 'Mrs. Ifeoma Nze',   room: 'Room 3' },
  { id: 'T003', class: 'Primary 1A', day: 'Tuesday',   startTime: '08:00', endTime: '09:00', subject: 'Basic Science',     teacherName: 'Mr. Uche Dim',      room: 'Room 3' },
  { id: 'T004', class: 'Primary 1A', day: 'Tuesday',   startTime: '09:00', endTime: '10:00', subject: 'Mathematics',       teacherName: 'Mr. Kelechi Anya',  room: 'Room 3' },
  { id: 'T005', class: 'Primary 1A', day: 'Wednesday', startTime: '08:00', endTime: '09:00', subject: 'Social Studies',    teacherName: 'Mrs. Ngozi Eze',    room: 'Room 3' },
  { id: 'T006', class: 'Primary 1A', day: 'Wednesday', startTime: '09:00', endTime: '10:30', subject: 'Physical Education',teacherName: 'Mrs. Ngozi Eze',    room: 'Field' },
  { id: 'T007', class: 'Primary 1A', day: 'Thursday',  startTime: '08:00', endTime: '09:00', subject: 'English Language',  teacherName: 'Mrs. Ifeoma Nze',   room: 'Room 3' },
  { id: 'T008', class: 'Primary 1A', day: 'Friday',    startTime: '08:00', endTime: '09:00', subject: 'Creative Arts',     teacherName: 'Mrs. Ngozi Eze',    room: 'Art Room' },
  // Primary 2B
  { id: 'T009', class: 'Primary 2B', day: 'Monday',    startTime: '08:00', endTime: '09:00', subject: 'Mathematics',       teacherName: 'Mr. Kelechi Anya',  room: 'Room 5' },
  { id: 'T010', class: 'Primary 2B', day: 'Monday',    startTime: '09:00', endTime: '10:00', subject: 'Social Studies',    teacherName: 'Mr. Chidi Obi',     room: 'Room 5' },
  { id: 'T011', class: 'Primary 2B', day: 'Tuesday',   startTime: '08:00', endTime: '09:30', subject: 'English Language',  teacherName: 'Mrs. Ifeoma Nze',   room: 'Room 5' },
  { id: 'T012', class: 'Primary 2B', day: 'Wednesday', startTime: '08:00', endTime: '09:00', subject: 'Basic Science',     teacherName: 'Mr. Uche Dim',      room: 'Science Lab' },
  { id: 'T013', class: 'Primary 2B', day: 'Thursday',  startTime: '08:00', endTime: '09:00', subject: 'Mathematics',       teacherName: 'Mr. Kelechi Anya',  room: 'Room 5' },
  { id: 'T014', class: 'Primary 2B', day: 'Friday',    startTime: '08:00', endTime: '09:30', subject: 'Physical Education',teacherName: 'Mr. Chidi Obi',     room: 'Field' },
  // Nursery 1
  { id: 'T015', class: 'Nursery 1', day: 'Monday',     startTime: '08:00', endTime: '09:00', subject: 'Rhymes & Numbers',  teacherName: 'Miss Amaka Igwe',   room: 'Nursery Block' },
  { id: 'T016', class: 'Nursery 1', day: 'Tuesday',    startTime: '08:00', endTime: '09:00', subject: 'Phonics & Reading', teacherName: 'Miss Amaka Igwe',   room: 'Nursery Block' },
  { id: 'T017', class: 'Nursery 1', day: 'Wednesday',  startTime: '08:00', endTime: '09:30', subject: 'Creative Arts',     teacherName: 'Miss Amaka Igwe',   room: 'Art Room' },
  { id: 'T018', class: 'Nursery 1', day: 'Thursday',   startTime: '08:00', endTime: '09:00', subject: 'Rhymes & Numbers',  teacherName: 'Miss Amaka Igwe',   room: 'Nursery Block' },
  { id: 'T019', class: 'Nursery 1', day: 'Friday',     startTime: '08:00', endTime: '09:00', subject: 'Phonics & Reading', teacherName: 'Miss Amaka Igwe',   room: 'Nursery Block' },
  // Primary 3A
  { id: 'T020', class: 'Primary 3A', day: 'Monday',    startTime: '08:00', endTime: '09:00', subject: 'Mathematics',       teacherName: 'Mr. Kelechi Anya',  room: 'Room 7' },
  { id: 'T021', class: 'Primary 3A', day: 'Tuesday',   startTime: '08:00', endTime: '09:00', subject: 'English Language',  teacherName: 'Mrs. Ifeoma Nze',   room: 'Room 7' },
  { id: 'T022', class: 'Primary 3A', day: 'Wednesday', startTime: '08:00', endTime: '09:00', subject: 'Basic Science',     teacherName: 'Mr. Uche Dim',      room: 'Science Lab' },
  { id: 'T023', class: 'Primary 3A', day: 'Thursday',  startTime: '08:00', endTime: '09:30', subject: 'Social Studies',    teacherName: 'Mr. Tobenna Mba',   room: 'Room 7' },
  { id: 'T024', class: 'Primary 3A', day: 'Friday',    startTime: '08:00', endTime: '09:30', subject: 'Physical Education',teacherName: 'Mr. Tobenna Mba',   room: 'Field' },
]

// ─── Inventory ────────────────────────────────────────────────────────────────

export const inventory: InventoryItem[] = [
  { id: 'I001', name: 'Exercise Books (40 leaves)', category: 'Stationery', quantity: 350, unit: 'pcs',    reorderLevel: 100, unitPrice: 150,   supplier: 'ABC Supplies Ltd',     lastRestocked: '2024-10-01', status: 'in-stock' },
  { id: 'I002', name: 'Biro Pens (Blue)',           category: 'Stationery', quantity: 15,  unit: 'boxes',  reorderLevel: 20,  unitPrice: 800,   supplier: 'ABC Supplies Ltd',     lastRestocked: '2024-09-15', status: 'low-stock' },
  { id: 'I003', name: 'Chalk (White)',              category: 'Stationery', quantity: 8,   unit: 'boxes',  reorderLevel: 10,  unitPrice: 350,   supplier: 'Edu Mart',             lastRestocked: '2024-10-10', status: 'low-stock' },
  { id: 'I004', name: 'Whiteboard Markers',         category: 'Stationery', quantity: 0,   unit: 'pcs',    reorderLevel: 15,  unitPrice: 250,   supplier: 'Edu Mart',             lastRestocked: '2024-08-20', status: 'out-of-stock' },
  { id: 'I005', name: 'A4 Printing Paper',          category: 'Stationery', quantity: 40,  unit: 'reams',  reorderLevel: 10,  unitPrice: 4500,  supplier: 'PaperWorks Ltd',       lastRestocked: '2024-11-01', status: 'in-stock' },
  { id: 'I006', name: 'Liquid Soap (5L)',           category: 'Sanitary',   quantity: 6,   unit: 'bottles',reorderLevel: 5,   unitPrice: 3500,  supplier: 'CleanHome Supplies',   lastRestocked: '2024-10-25', status: 'in-stock' },
  { id: 'I007', name: 'Hand Sanitizer (500ml)',     category: 'Sanitary',   quantity: 3,   unit: 'bottles',reorderLevel: 10,  unitPrice: 2200,  supplier: 'CleanHome Supplies',   lastRestocked: '2024-09-30', status: 'low-stock' },
  { id: 'I008', name: 'Toilet Paper Rolls',         category: 'Sanitary',   quantity: 24,  unit: 'packs',  reorderLevel: 8,   unitPrice: 1800,  supplier: 'CleanHome Supplies',   lastRestocked: '2024-11-05', status: 'in-stock' },
  { id: 'I009', name: 'Paracetamol (100 tabs)',     category: 'First Aid',  quantity: 4,   unit: 'packs',  reorderLevel: 3,   unitPrice: 800,   supplier: 'PharmaCare Ltd',       lastRestocked: '2024-10-15', status: 'in-stock' },
  { id: 'I010', name: 'Plasters (assorted)',        category: 'First Aid',  quantity: 2,   unit: 'boxes',  reorderLevel: 3,   unitPrice: 1200,  supplier: 'PharmaCare Ltd',       lastRestocked: '2024-08-01', status: 'low-stock' },
  { id: 'I011', name: 'Printer Ink Cartridge',      category: 'Equipment',  quantity: 1,   unit: 'pcs',    reorderLevel: 2,   unitPrice: 12000, supplier: 'TechSolutions Ltd',    lastRestocked: '2024-11-01', status: 'low-stock' },
  { id: 'I012', name: 'Art Brushes (set)',          category: 'Art & Craft',quantity: 20,  unit: 'sets',   reorderLevel: 5,   unitPrice: 1500,  supplier: 'Creative Supplies Co.',lastRestocked: '2024-09-01', status: 'in-stock' },
]

// ─── Store Requests ───────────────────────────────────────────────────────────

export const storeRequests: StoreRequest[] = [
  { id: 'SR001', requestedBy: 'Mrs. Ngozi Eze',    department: 'Class 1A',  date: '2024-11-15', items: [{ name: 'Exercise Books', quantity: 30 }, { name: 'Biro Pens', quantity: 1 }], status: 'pending',   notes: 'Needed urgently for new students.' },
  { id: 'SR002', requestedBy: 'Miss Amaka Igwe',   department: 'Nursery',   date: '2024-11-14', items: [{ name: 'Art Brushes', quantity: 5 }],                                          status: 'approved' },
  { id: 'SR003', requestedBy: 'Mr. Kelechi Anya',  department: 'Maths Dept',date: '2024-11-12', items: [{ name: 'Whiteboard Markers', quantity: 10 }, { name: 'Chalk', quantity: 2 }], status: 'pending',   notes: 'Class boards urgently need markers.' },
  { id: 'SR004', requestedBy: 'Admin Office',       department: 'Admin',     date: '2024-11-10', items: [{ name: 'A4 Paper', quantity: 5 }, { name: 'Printer Ink', quantity: 1 }],       status: 'fulfilled' },
  { id: 'SR005', requestedBy: 'Mrs. Chioma Otu',   department: 'Bursary',   date: '2024-11-08', items: [{ name: 'Biro Pens', quantity: 2 }],                                             status: 'rejected',  notes: 'Insufficient stock.' },
]

// ─── Announcements ────────────────────────────────────────────────────────────

export const announcements: Announcement[] = [
  {
    id: 'AN001',
    title: 'End of Term Examinations — Schedule Released',
    body: 'The First Term examination timetable has been finalised. Examinations commence Monday 25th November 2024. Class teachers should ensure all students are well prepared. Parents are reminded to pay outstanding fees before examination week.',
    author: 'Mrs. Adaeze Okafor',
    authorRole: 'HEAD_TEACHER',
    date: '2024-11-15',
    audience: ['all'],
    priority: 'urgent',
  },
  {
    id: 'AN002',
    title: 'Outstanding Fees Reminder',
    body: 'This is a gentle reminder to parents and guardians with outstanding school fees for First Term 2024. Kindly clear all outstanding balances on or before 22nd November 2024 to avoid disruption to your ward\'s participation in end-of-term activities.',
    author: 'Mrs. Chioma Otu',
    authorRole: 'BURSARY',
    date: '2024-11-14',
    audience: ['parents'],
    priority: 'urgent',
  },
  {
    id: 'AN003',
    title: 'Staff Professional Development Day — 20th November',
    body: 'All teaching and non-teaching staff are required to attend the Professional Development Day scheduled for Wednesday 20th November 2024. The session will run from 9:00am to 3:00pm in the school hall. Attendance is compulsory.',
    author: 'Mr. Emeka Nwosu',
    authorRole: 'ADMIN',
    date: '2024-11-13',
    audience: ['staff'],
    priority: 'normal',
  },
  {
    id: 'AN004',
    title: 'Nursery 1 End-of-Term Concert',
    body: 'Parents of Nursery 1 pupils are invited to the End-of-Term Concert on Friday 29th November 2024 at 10:00am. Please come with your wards dressed in their cultural attire. Refreshments will be provided.',
    author: 'Miss Amaka Igwe',
    authorRole: 'CLASS_TEACHER',
    date: '2024-11-12',
    audience: ['parents'],
    priority: 'normal',
    class: 'Nursery 1',
  },
  {
    id: 'AN005',
    title: 'Storeroom Restocking Notice',
    body: 'The storeroom will be restocked with new supplies on Thursday 21st November. All pending store requests have been reviewed. Approved requests will be fulfilled on that date. Kindly note that whiteboard markers are currently out of stock.',
    author: 'Mr. Sunday Aleke',
    authorRole: 'STOREKEEPER',
    date: '2024-11-11',
    audience: ['staff'],
    priority: 'normal',
  },
]

// ─── Parent Users ─────────────────────────────────────────────────────────────

export const parentUsers: ParentUser[] = [
  { id: 'P001', name: 'Mr. Emeka Obi',      email: 'parent1@mail.com',   phone: '0801-111-2222', password: 'parent123', childIds: ['S001'] },
  { id: 'P002', name: 'Mr. Femi Lawal',     email: 'femi.lawal@mail.com',phone: '0807-777-8888', password: 'parent456', childIds: ['S007'] },
  { id: 'P003', name: 'Mr. Tunde Ade',      email: 'tunde.ade@mail.com', phone: '0805-555-6666', password: 'parent789', childIds: ['S005'] },
]

// ─── Overview helpers ─────────────────────────────────────────────────────────

export function getOverviewStats() {
  const totalStudents   = students.filter(s => s.status === 'active').length
  const totalStaff      = staff.filter(s => s.status === 'active').length
  const todayAtt        = attendance.filter(a => a.date === '2024-11-18')
  const presentToday    = todayAtt.filter(a => a.status === 'present' || a.status === 'late').length
  const totalToday      = todayAtt.length || totalStudents
  const attendanceRate  = Math.round((presentToday / totalToday) * 100)
  const totalRevenue    = fees.reduce((s, f) => s + f.amountPaid, 0)
  const outstandingFees = fees.reduce((s, f) => s + (f.amount - f.amountPaid), 0)
  const lowStockItems   = inventory.filter(i => i.status === 'low-stock' || i.status === 'out-of-stock').length
  const pendingRequests = storeRequests.filter(r => r.status === 'pending').length
  return { totalStudents, totalStaff, attendanceRate, presentToday, totalToday, totalRevenue, outstandingFees, lowStockItems, pendingRequests }
}

export function getAttendanceTrend() {
  return [
    { day: 'Mon', present: 10, absent: 2 },
    { day: 'Tue', present: 11, absent: 1 },
    { day: 'Wed', present: 9,  absent: 3 },
    { day: 'Thu', present: 11, absent: 1 },
    { day: 'Fri', present: 10, absent: 2 },
  ]
}

export function getFeeBreakdown() {
  const paid        = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amountPaid, 0)
  const partial     = fees.filter(f => f.status === 'partial').reduce((s, f) => s + f.amountPaid, 0)
  const outstanding = fees.reduce((s, f) => s + (f.amount - f.amountPaid), 0)
  return [
    { name: 'Paid', value: paid },
    { name: 'Partial', value: partial },
    { name: 'Outstanding', value: outstanding },
  ]
}
