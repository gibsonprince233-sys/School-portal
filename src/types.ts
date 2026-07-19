/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum StudentGender {
  MALE = "Male",
  FEMALE = "Female",
}

export enum AcademicClass {
  JSS1 = "JSS 1",
  JSS2 = "JSS 2",
  JSS3 = "JSS 3",
  SS1 = "SS 1",
  SS2 = "SS 2",
  SS3 = "SS 3",
}

export enum SchoolTerm {
  FIRST = "First Term",
  SECOND = "Second Term",
  THIRD = "Third Term",
}

export interface Student {
  id: string;
  fullName: string;
  admissionNumber: string;
  examNumber: string;
  gender: StudentGender;
  currentClass: AcademicClass;
  passportUrl: string;
  registeredSubjects?: string[];
  pin?: string; // 4-digit security PIN for student login
}

export interface PinRequest {
  id: string;
  admissionNumber: string;
  fullName: string;
  contactMethod: string;
  message: string;
  timestamp: string;
  resolved: boolean;
}

export interface SubjectScore {
  subjectName: string;
  caScore: number; // Max 30 or 40 depending on system, let's use Max 30 (Continuous Assessment)
  examScore: number; // Max 70 (Examination)
  totalScore: number; // caScore + examScore
  grade: string; // A, B, C, D, E, F
  remark: string; // Excellent, Very Good, Credit, Pass, Fair, Fail
}

export interface AcademicResult {
  id: string; // Unique result ID
  studentId: string;
  examNumber: string; // Stored to map queries
  class: AcademicClass;
  session: string; // e.g. "2025/2026"
  term: SchoolTerm;
  scores: SubjectScore[];
  attendance: number; // Number of days present
  principalsComment: string;
  teachersComment: string;
  nextTermResumptionDate: string;
  isPublished: boolean;
  
  // Computed fields (can be cached or recalculated)
  totalScore: number;
  averageScore: number;
  classPosition: number;
  classSize: number;
  passStatus: "PASS" | "FAIL";
  isPositionManual?: boolean;
}

export interface NewsAnnouncement {
  id: string;
  title: string;
  date: string; // e.g. "2026-05-17"
  excerpt: string;
  content: string;
  category: "Academics" | "Admission" | "General" | "Events";
}

export interface CalendarEvent {
  id: string;
  date: string; // e.g. "2026-05-10"
  title: string;
  description: string;
  type: "Resumption" | "Holiday" | "Exam" | "Meeting" | "General";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string; // e.g. "Principal Admin"
  action: string; // e.g. "Result Published"
  details: string; // e.g. "Published results for SS3 Second Term"
}
