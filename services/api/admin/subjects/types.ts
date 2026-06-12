export interface Subject {
  id: string;
  subjectName: string;
  subjectCode: string;
  isActive: boolean;
  createdAt: Date;
  deletedAt: null;
  levels: Level[];
}

export interface Level {
  subjectId: string;
  level: string;
}
