export type UserRole = "ADMIN" | "TEACHER" | "STUDENT";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface ClassGroup {
  id: string;
  name: string; // e.g., "Form 5 A", "Grade 12"
  academicYear: string;
}

export interface Subject {
  id: string;
  name: string; // e.g., "Mathematics", "History"
  coefficient: number;
  classId: string; // Foreign Key to ClassGroup
  teacherId?: string; // Foreign Key to User (Teacher)
}

export interface Student {
  id: string;
  fullName: string;
  matricule: string; // Unique ID like "ST-2024-001"
  classId: string; // Foreign Key to ClassGroup
  parentEmail?: string;
  parentPhone?: string;
  photoUrl?: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  caScore: number; // Continuous Assessment (e.g. out of 20)
  examScore: number; // Exam (e.g. out of 20)
  term: "TERM_1" | "TERM_2" | "TERM_3";
}
