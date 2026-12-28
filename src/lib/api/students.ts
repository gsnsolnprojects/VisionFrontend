import { apiRequest } from "./config";
import type { BadgeTier } from "./badges";

/** My Students: what an organisation's admin sees of the users in it (backend routes/students.js) */

export interface StudentRow {
  id: string;
  name: string | null;
  email: string;
  projects: number;
  /** The highest level they have started; null before the first */
  level: number | null;
  levelsFinished: number[];
  badges: number;
  trainings: number;
  tests: number;
  lastActiveAt: string | null;
}

export interface StudentProject {
  id: string;
  name: string;
  /** a Moderate practice space, not one of their projects */
  isPractice: boolean;
  createdAt: string;
  photos: number;
  models: { name: string; type: string | null; score: number | null; createdAt: string }[];
  trainings: { id: string; status: string; startedAt: string }[];
  tests: number;
  lastTestAt: string | null;
  reports: { id: string; title: string; photos: number; createdAt: string }[];
}

export interface StudentDetail {
  id: string;
  name: string | null;
  email: string;
  lastActiveAt: string | null;
  levels: { level: number; mission: string; steps: number; stepsDone: number; practiceScore: number | null; finishedAt: string | null }[];
  badges: { id: string; tier: BadgeTier | null; mission: string | null; detail: string | null; earnedAt: string }[];
  projects: StudentProject[];
}

export const countStudents = () => apiRequest<{ count: number }>("/students/count", { maxRetries: 1 });

export const getStudents = () => apiRequest<{ students: StudentRow[] }>("/students", { maxRetries: 1 });

export const getStudent = (id: string) => apiRequest<{ student: StudentDetail }>(`/students/${encodeURIComponent(id)}`, { maxRetries: 1 });
