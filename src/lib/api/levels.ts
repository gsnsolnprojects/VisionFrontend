import { apiRequest } from "./config";
import { notifyProgressSaved } from "./badges";

/** A student's progress through one Playground level, saved on the server so it resumes anywhere */
export interface LevelProgress {
  level: number;
  mission: string;
  industry: string | null;
  /** the GSN sample's project name in the library (Beginner) */
  sample: string | null;
  projectId: string | null;
  /** false once the project (or practice space) it was built in is deleted */
  projectExists: boolean;
  steps: string[];
  completedSteps: string[];
  /** the first step not done yet; null once the level is finished */
  nextStep: string | null;
  /** best label practice score, 0-1 */
  practiceScore: number | null;
  /** best score in Beginner's final test, 0-1 */
  assessmentScore: number | null;
  trainingJobId: string | null;
  /** The level's training run: queued (waiting for a GPU), running, or done */
  training: {
    status: string;
    queuedAt?: string;
    startedAt?: string | null;
    completedAt?: string | null;
    /** Queued, and AWS has no GPU free right now */
    noGpuAvailable?: boolean;
  } | null;
  finishedAt: string | null;
  startedAt?: string;
  updatedAt: string;
}

export const BEGINNER = 1;
/** Practice on GSN's photos, in a practice space: it isn't a project */
export const MODERATE = 2;
/** The student's own project */
export const ADVANCED = 3;

const LEVEL_NAMES: Record<number, string> = { [BEGINNER]: "Beginner", [MODERATE]: "Moderate", [ADVANCED]: "Advanced" };
export const levelName = (level: number) => LEVEL_NAMES[level] ?? `Level ${level}`;

/** What a level is about: "Nails" for a practice space called "Practice - Nails" or, a classmate having one, "Practice - Nails-2" */
export const missionLabel = (mission: string) => mission.replace(/^practice - (.+?)(-\d+)?$/i, "$1");

/** Beginner needs no project; the others last as long as theirs does */
export const isLive = (level: LevelProgress) => level.level === BEGINNER || level.projectExists;

/** GET /api/playground/levels - the student's levels, the one they touched last first */
export const getLevels = () => apiRequest<{ levels: LevelProgress[] }>("/playground/levels", { maxRetries: 1 });

/**
 * When the student first started a level. What a browser remembers about a student's progress is
 * saved under this, so an account reset to fresh doesn't get its earlier progress back.
 */
export const firstLevelStart = (levels: LevelProgress[]) => levels.map((l) => l.startedAt ?? "").filter(Boolean).sort()[0] ?? "";

/** POST /api/playground/levels/start - starts a level, or re-opens it; a changed projectId (null: none now) starts it over */
export const startLevel = (body: { level: number; mission: string; industry?: string; sample?: string; projectId?: string | null }) =>
  apiRequest<{ level: LevelProgress }>("/playground/levels/start", { method: "POST", body: JSON.stringify(body), maxRetries: 1 });

/** POST /api/playground/levels/progress - a convenience for the student, so a failed save never interrupts them */
/** Saves steps one after another and resolves when they're saved, so the last one can finish the level */
export const saveLevelSteps = async (mission: string, steps: string[], skippedSteps: string[] = []) => {
  for (const step of steps) {
    const body = { mission, step, ...(skippedSteps.includes(step) ? { skipped: true } : {}) };
    await apiRequest("/playground/levels/progress", { method: "POST", body: JSON.stringify(body), maxRetries: 1 }).catch(() => undefined);
  }
  notifyProgressSaved();
};

export const saveLevelProgress = (body: {
  mission: string;
  step?: string;
  practiceScore?: number;
  assessmentScore?: number;
  cleanPhotos?: number;
  /** Practice photos labelled, and how many there were */
  practicePhotos?: number;
  practiceTotal?: number;
  trainingJobId?: string;
}) => {
  apiRequest("/playground/levels/progress", { method: "POST", body: JSON.stringify(body), maxRetries: 1 })
    .then(notifyProgressSaved)
    .catch(() => undefined);
};
