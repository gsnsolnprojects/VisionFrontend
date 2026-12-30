import { useEffect, useState } from "react";
import { DoorOpen, type LucideIcon } from "lucide-react";
import { BEGINNER_STEPS, stepIndexOf } from "@/components/beginner/steps";
import { BEGINNER, getLevels, type LevelProgress } from "@/lib/api/levels";
import { getSamples } from "@/lib/api/samples";
import { TOPICS, type StageId, type TopicInfo } from "./topics";

/** The course the Learning centre follows: the Introduction, then Beginner's lessons, each with its topics */
export interface Stage {
  id: StageId;
  /** 0 for the Introduction, then the lesson's number */
  number: number;
  /** "Lesson 8" */
  kicker: string;
  /** Its name in the menu: "Settings" */
  label: string;
  title: string;
  intro: string;
  Icon: LucideIcon;
  topics: TopicInfo[];
}

const topicsOf = (id: StageId) => TOPICS.filter((t) => t.stage === id);

export const INTRODUCTION_STAGE: Stage = {
  id: "introduction",
  number: 0,
  kicker: "Before you begin",
  label: "Introduction",
  title: "What can vision AI do?",
  intro: "Be the inspector, see where it's used, and meet the four types of AI model.",
  Icon: DoorOpen,
  topics: topicsOf("introduction"),
};

export const LESSON_STAGES: Stage[] = BEGINNER_STEPS.flatMap(({ id, label, title, intro, Icon }, i) =>
  id === "assessment" ? [] : [{ id, number: i + 1, kicker: `Lesson ${i + 1}`, label, title, intro, Icon, topics: topicsOf(id) }]
);

const STAGES = [INTRODUCTION_STAGE, ...LESSON_STAGES];
export const stageOf = (id: StageId) => STAGES.find((s) => s.id === id)!;
/** "Introduction" or "Lesson 8: Settings" */
export const stageName = (stage: Stage) => (stage.number ? `${stage.kicker}: ${stage.label}` : stage.label);
export const stagePath = (id: StageId) => `/learn#${id}`;

/** "Lesson 5", "Lessons 5 and 9", "the Introduction, lessons 2, 9 and 11" */
export const alsoIn = (topic: TopicInfo) => {
  const lessons = topic.also.map((id) => stageOf(id).number).filter(Boolean);
  const list = lessons.length > 1 ? `${lessons.slice(0, -1).join(", ")} and ${lessons[lessons.length - 1]}` : `${lessons[0]}`;
  const parts = [
    ...(topic.also.includes("introduction") ? ["the Introduction"] : []),
    ...(lessons.length ? [`${lessons.length > 1 ? "lessons" : "lesson"} ${list}`] : []),
  ];
  return parts.join(" and ");
};

/** The Beginner mission the student worked on last */
export interface BeginnerPlace {
  sampleId: string;
  mission: string;
  completed: string[];
  /** Index in BEGINNER_STEPS of the furthest step they may open */
  furthest: number;
  finished: boolean;
}

const placeIn = (row: LevelProgress, sampleId: string): BeginnerPlace => {
  const next = stepIndexOf(row.nextStep);
  const finished = !!row.finishedAt;
  return { sampleId, mission: row.mission, completed: row.completedSteps, finished, furthest: finished || next === -1 ? BEGINNER_STEPS.length - 1 : next };
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** undefined until it's known (or if it can't be), null for someone who hasn't started Beginner */
export const useBeginnerPlace = (userId?: string) => {
  const [place, setPlace] = useState<BeginnerPlace | null | undefined>(undefined);
  useEffect(() => {
    if (!userId) return;
    let current = true;
    (async () => {
      const { levels } = await getLevels();
      // The one touched last comes first
      const rows = levels.filter((l) => l.level === BEGINNER && l.sample);
      const datasets = rows.length ? (await getSamples()).datasets : [];
      for (const row of rows) {
        const sample = datasets.find((d) => same(d.project, row.sample!));
        if (sample) return placeIn(row, sample.id);
      }
      return null;
    })()
      .then((found) => current && setPlace(found))
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [userId]);
  return place;
};
