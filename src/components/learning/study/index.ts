import type { TopicId } from "../topics";
import { BASICS } from "./basics";
import { DATA } from "./data";
import { FACTORY } from "./factory";
import { TYPES } from "./modelTypes";
import { RESULTS } from "./results";
import { TRAINING } from "./training";
import type { Study } from "./types";

const ALL: Study[] = [...BASICS, ...TYPES, ...DATA, ...TRAINING, ...RESULTS, ...FACTORY];
export const studyOf = (id: TopicId): Study => ALL.find((s) => s.id === id)!;
export const ALL_STUDIES = ALL;
