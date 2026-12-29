import { useEffect, useState } from "react";
import type { TopicId } from "./topics";

/** Where a student came from, carried along while they read, so they can go back to the very same slide */
export interface CameFrom {
  to: string;
  label: string;
}
export interface LearnState {
  from?: CameFrom;
}

const PLACES: [string, string][] = [
  ["/beginner/", "your lesson"],
  ["/introduction", "the Introduction"],
];

/** The page a "Know more" button is on */
export const placeOf = (pathname: string, search: string): CameFrom => ({
  to: pathname + search,
  label: PLACES.find(([start]) => pathname.startsWith(start))?.[1] ?? "where you were",
});

const key = (userId?: string) => `visionm_learning_topics_${userId ?? "anon"}`;

/** Topics this student has finished, kept in this browser */
export const readLearned = (userId?: string): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key(userId)) || "[]") as string[]);
  } catch {
    return new Set();
  }
};

export const saveLearned = (userId: string | undefined, id: TopicId) => {
  const next = readLearned(userId).add(id);
  try {
    localStorage.setItem(key(userId), JSON.stringify([...next]));
  } catch {
    // only a convenience
  }
  return next;
};

let detour: string | null = null;
const kept = new Map<string, unknown>();

/** Called when a student follows a "Know more" button */
export const startDetour = (place: string) => {
  detour = place;
};

/** Like useState, but as the student left it when they come back from the Learning centre to the same address */
export function useKept<T>(name: string, first: T): [T, (value: T | ((before: T) => T)) => void] {
  const [value, setValue] = useState<T>(() =>
    kept.has(name) && detour === window.location.pathname + window.location.search ? (kept.get(name) as T) : first
  );
  useEffect(() => {
    kept.set(name, value);
  }, [name, value]);
  return [value, setValue];
}
