import type { Question } from "@/components/beginner/lessonKit";
import type { TopicId } from "../topics";
import type { VisualId } from "./visuals";

/** One piece of a study page. Text may hold **bold** words. */
export type Block =
  | { kind: "text"; text: string }
  | { kind: "list"; items: string[]; numbered?: boolean }
  | { kind: "terms"; items: [term: string, meaning: string][] }
  /** name = top / bottom, or name = plain */
  | { kind: "formula"; name: string; top?: string; bottom?: string; plain?: string; where?: [symbol: string, meaning: string][] }
  | { kind: "example"; title: string; steps: string[]; answer: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "flow"; steps: [name: string, text: string][]; loop?: string }
  | { kind: "visual"; id: VisualId }
  | { kind: "vision"; text: string };

export interface Section {
  title: string;
  blocks: Block[];
}

export interface Study {
  id: TopicId;
  /** The idea in one or two sentences */
  definition: string;
  /** What the student can do after reading */
  goals: string[];
  sections: Section[];
  mistakes: [wrong: string, instead: string][];
  summary: string[];
  questions: Question[];
  /** Good to read next */
  related: TopicId[];
}

export const t = (text: string): Block => ({ kind: "text", text });
export const list = (...items: string[]): Block => ({ kind: "list", items });
export const steps = (...items: string[]): Block => ({ kind: "list", items, numbered: true });
export const terms = (...items: [string, string][]): Block => ({ kind: "terms", items });
export const visual = (id: VisualId): Block => ({ kind: "visual", id });
export const vision = (text: string): Block => ({ kind: "vision", text });
/** The right answer comes first here; the page mixes the order */
export const ask = (question: string, right: [string, string], ...wrong: [string, string][]): Question => ({
  ask: question,
  options: [{ text: right[0], why: right[1], right: true }, ...wrong.map(([text, why]) => ({ text, why }))],
});
