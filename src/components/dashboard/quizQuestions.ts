/**
 * The questions of "Can you spot the issue?" on the Playground overview. Every photo is a real one
 * from GSN's sample datasets, and every highlight is that photo's own labelled box.
 */

export type QuizProduct = "pcb" | "bottle" | "nail" | "tablets";

export type AnswerId =
  | "missing_hole"
  | "mouse_bite"
  | "open_circuit"
  | "short"
  | "spur"
  | "spurious_copper"
  | "no_cap"
  | "dirty_water"
  | "cracked"
  | "bad_head"
  | "no_head"
  | "bent"
  | "empty_pocket"
  | "broken_tablet"
  | "wrong_tablet"
  | "fine";

/** `a` is how the defect is named inside a sentence */
export const ANSWERS: Record<AnswerId, { label: string; a: string; meaning: string }> = {
  missing_hole: { label: "Missing hole", a: "a missing hole", meaning: "a pad that should be drilled through has no hole." },
  mouse_bite: { label: "Mouse bite", a: "a mouse bite", meaning: "a small piece is bitten out of a track's edge, leaving it thin and weak." },
  open_circuit: { label: "Open circuit", a: "an open circuit", meaning: "a track is broken, so the signal can't get through." },
  short: { label: "Short circuit", a: "a short circuit", meaning: "copper joins two tracks that should stay apart." },
  spur: { label: "Spur", a: "a spur", meaning: "a thin sliver of copper sticks out from a track and could touch a neighbour." },
  spurious_copper: { label: "Spurious copper", a: "spurious copper", meaning: "an extra patch of copper is left where there should be none." },
  no_cap: { label: "Cap missing", a: "a missing cap", meaning: "the bottle is open, so the water can spill or get dirty." },
  dirty_water: { label: "Dirty water", a: "dirty water", meaning: "you can see something floating in the water." },
  cracked: { label: "Cracked bottle", a: "a cracked bottle", meaning: "the plastic is split, so the bottle can leak." },
  bad_head: { label: "Bad head", a: "a bad head", meaning: "the head is flattened or damaged, so the hammer can slip off it." },
  no_head: { label: "No head", a: "a nail with no head", meaning: "it's a plain rod, so it can't hold anything down." },
  bent: { label: "Bent nail", a: "a bent nail", meaning: "the body is curved, so it won't go in straight." },
  empty_pocket: { label: "Empty pocket", a: "an empty pocket", meaning: "a tablet is missing, so the patient misses a dose." },
  broken_tablet: { label: "Broken tablet", a: "a broken tablet", meaning: "a piece of the tablet has come off, so the dose isn't complete." },
  wrong_tablet: { label: "Wrong tablet", a: "a wrong tablet", meaning: "one tablet looks different from the others in the strip." },
  fine: { label: "Nothing is wrong", a: "a good part", meaning: "nothing to flag here." },
};

export const PRODUCTS: Record<QuizProduct, { photo: string; ask: string }> = {
  pcb: { photo: "Real board", ask: "A circuit board." },
  bottle: { photo: "Real bottle", ask: "A water bottle." },
  nail: { photo: "Real nail", ask: "A steel nail." },
  tablets: { photo: "Real tablet strip", ask: "A strip of tablets." },
};

export interface QuizQuestion {
  /** Also how a half-finished quiz is remembered: don't rename */
  id: string;
  product: QuizProduct;
  image: string;
  alt: string;
  hint: string;
  /** what the photo actually shows, used in the explanation */
  observed: string;
  answer: AnswerId;
  options: [AnswerId, AnswerId, AnswerId, AnswerId];
  /** the labelled defects, as a percentage of the photo: left, top, width, height. None on a good part. */
  boxes: [number, number, number, number][];
}

const photo = (name: string) => `/playground/quiz/${name}.jpg`;
const BOTTLE: QuizQuestion["options"] = ["no_cap", "dirty_water", "cracked", "fine"];
const NAIL: QuizQuestion["options"] = ["bent", "bad_head", "no_head", "fine"];
const TABLETS: QuizQuestion["options"] = ["broken_tablet", "empty_pocket", "wrong_tablet", "fine"];

export const QUESTIONS: QuizQuestion[] = [
  {
    id: "pcb-open-circuit",
    product: "pcb",
    image: "/playground/quiz-pcb-open-circuit.jpg", // open_circuit_14
    alt: "Close-up of a circuit board with parallel copper tracks",
    hint: "Look closely at the copper tracks.",
    observed: "one copper track is cut in the middle",
    answer: "open_circuit",
    options: ["missing_hole", "short", "open_circuit", "spurious_copper"],
    boxes: [[41.7, 44.9, 16.7, 10.3]],
  },
  {
    id: "pcb-short",
    product: "pcb",
    image: "/playground/quiz-pcb-short.jpg", // short_10
    alt: "Close-up of a circuit board with long tracks running down to a row of pins",
    hint: "Follow the long tracks running down to the pins.",
    observed: "a thin strip of copper bridges two neighbouring tracks",
    answer: "short",
    options: ["open_circuit", "short", "spur", "mouse_bite"],
    boxes: [[41.7, 43.4, 16.7, 13.3]],
  },
  {
    id: "pcb-mouse-bite",
    product: "pcb",
    image: "/playground/quiz-pcb-mouse-bite.jpg", // mouse_bite_14
    alt: "Close-up of a circuit board with a horizontal copper track",
    hint: "Check the edges of the horizontal track.",
    observed: "a small round piece is missing from the edge of a track",
    answer: "mouse_bite",
    options: ["mouse_bite", "open_circuit", "spur", "missing_hole"],
    boxes: [[40, 40.8, 20, 18.4]],
  },
  {
    id: "pcb-spur",
    product: "pcb",
    image: "/playground/quiz-pcb-spur.jpg", // spur_02
    alt: "Close-up of a circuit board with tracks between two rows of solder pads",
    hint: "Look at the tracks between the solder pads.",
    observed: "a thin sliver of copper sticks out beside a track",
    answer: "spur",
    options: ["short", "spur", "mouse_bite", "open_circuit"],
    boxes: [[40, 41.7, 20, 16.6]],
  },
  {
    id: "pcb-missing-hole",
    product: "pcb",
    image: photo("pcb-missing-hole"), // 06_missing_hole_08
    alt: "Close-up of a circuit board with a row of silver pads",
    hint: "Compare the silver pads in the row.",
    observed: "the centre of one pad looks different from all the others in the row",
    answer: "missing_hole",
    options: ["spurious_copper", "open_circuit", "mouse_bite", "missing_hole"],
    boxes: [[41.7, 41.7, 16.7, 16.7]],
  },
  {
    id: "pcb-spurious-copper",
    product: "pcb",
    image: photo("pcb-spurious-copper"), // 10_spurious_copper_03
    alt: "Close-up of a circuit board with round pads and wide tracks",
    hint: "Check the dark gaps between the tracks.",
    observed: "a small strip of copper sits alone in the gap, touching nothing",
    answer: "spurious_copper",
    options: ["short", "spurious_copper", "missing_hole", "open_circuit"],
    boxes: [[45.5, 41.7, 8.9, 16.7]],
  },
  {
    id: "pcb-open-circuit-2",
    product: "pcb",
    image: photo("pcb-open-circuit-2"), // 11_open_circuit_03
    alt: "Close-up of a circuit board with three short tracks between silver pads",
    hint: "Follow each track from the top pad to the bottom pad.",
    observed: "the middle track has a gap, so it never reaches the bottom pad",
    answer: "open_circuit",
    options: ["open_circuit", "mouse_bite", "short", "missing_hole"],
    boxes: [[41.7, 43.2, 16.7, 13.7]],
  },
  {
    id: "pcb-short-2",
    product: "pcb",
    image: photo("pcb-short-2"), // 05_short_06
    alt: "Close-up of a circuit board with parallel horizontal tracks",
    hint: "Look at the gaps between the long tracks.",
    observed: "a small bridge of copper joins two tracks",
    answer: "short",
    options: ["mouse_bite", "spurious_copper", "open_circuit", "short"],
    boxes: [[42.3, 41.7, 15.4, 16.7]],
  },
  {
    id: "bottle-no-cap-1",
    product: "bottle",
    image: photo("bottle-no-cap-1"),
    alt: "A small water bottle on a black chair",
    hint: "Check the bottle from top to bottom.",
    observed: "the neck is open and only the blue ring is left",
    answer: "no_cap",
    options: BOTTLE,
    boxes: [[35.9, 16.6, 28.1, 14.9]],
  },
  {
    id: "bottle-good-1",
    product: "bottle",
    image: photo("bottle-good-1"),
    alt: "A small water bottle on a black chair",
    hint: "Check the bottle from top to bottom.",
    observed: "the cap is on, the water is clear and the bottle is whole",
    answer: "fine",
    options: BOTTLE,
    boxes: [],
  },
  {
    id: "bottle-no-cap-2",
    product: "bottle",
    image: photo("bottle-no-cap-2"),
    alt: "A small water bottle on a dark table",
    hint: "Decide if it's ready to be packed.",
    observed: "the neck is open, with no cap on it",
    answer: "no_cap",
    options: BOTTLE,
    boxes: [[38.8, 18.7, 22.3, 16.7]],
  },
  {
    id: "bottle-good-2",
    product: "bottle",
    image: photo("bottle-good-2"),
    alt: "A small water bottle on a white table",
    hint: "Decide if it's ready to be packed.",
    observed: "the cap is on, the water is clear and the bottle is whole",
    answer: "fine",
    options: BOTTLE,
    boxes: [],
  },
  {
    id: "nail-bad-head-1",
    product: "nail",
    image: photo("nail-bad-head-1"),
    alt: "A single steel nail on a white background",
    hint: "Look at both ends of the nail.",
    observed: "the top of the nail is flattened and its head is bent to one side",
    answer: "bad_head",
    options: NAIL,
    boxes: [[44, 10, 12, 80]],
  },
  {
    id: "nail-no-head",
    product: "nail",
    image: photo("nail-no-head"),
    alt: "A single steel nail on a white background",
    hint: "Look at both ends of the nail.",
    observed: "the nail is the same thickness all the way up, with no round head",
    answer: "no_head",
    options: NAIL,
    boxes: [[47.2, 10, 5.6, 80]],
  },
  {
    id: "nail-good",
    product: "nail",
    image: photo("nail-good"),
    alt: "A single steel nail on a white background",
    hint: "Look at both ends, and along the body.",
    observed: "the head is round and whole, and the body is straight",
    answer: "fine",
    options: NAIL,
    boxes: [],
  },
  {
    id: "nail-bad-head-2",
    product: "nail",
    image: photo("nail-bad-head-2"),
    alt: "A single steel nail on a white background",
    hint: "Look at both ends, and along the body.",
    observed: "the metal just below the head is crushed flat and the head is out of shape",
    answer: "bad_head",
    options: NAIL,
    boxes: [[43.1, 10, 13.7, 80]],
  },
  {
    id: "tablets-empty-1",
    product: "tablets",
    image: photo("tablets-empty-1"),
    alt: "Part of a red tablet strip",
    hint: "Check every pocket, one by one.",
    observed: "the pocket in the top right corner has no tablet in it",
    answer: "empty_pocket",
    options: TABLETS,
    boxes: [[52.9, 36.4, 23.2, 19.1]],
  },
  {
    id: "tablets-good-1",
    product: "tablets",
    image: photo("tablets-good-1"),
    alt: "A silver strip with yellow capsules",
    hint: "Check every pocket, one by one.",
    observed: "every pocket has a whole capsule in it, and they all look the same",
    answer: "fine",
    options: TABLETS,
    boxes: [],
  },
  {
    id: "tablets-empty-2",
    product: "tablets",
    image: photo("tablets-empty-2"),
    alt: "Part of a blue tablet strip",
    hint: "Compare the rows with each other.",
    observed: "three pockets in the bottom row are empty",
    answer: "empty_pocket",
    options: TABLETS,
    boxes: [[6.1, 59.7, 26.6, 30.9], [34, 59, 26.6, 33.7], [61.5, 58.4, 26, 32.8]],
  },
  {
    id: "tablets-good-2",
    product: "tablets",
    image: photo("tablets-good-2"),
    alt: "Part of a dark strip with brown tablets",
    hint: "Compare the rows with each other.",
    observed: "every pocket you can see has a whole tablet in it",
    answer: "fine",
    options: TABLETS,
    boxes: [],
  },
];

/** The questions in a new order, never two of the same product in a row */
export function mixedOrder(): QuizQuestion[] {
  const left = QUESTIONS.map((q) => ({ q, at: Math.random() })).sort((a, b) => a.at - b.at).map((x) => x.q);
  const order: QuizQuestion[] = [];
  while (left.length) {
    const many = (p: QuizProduct) => left.filter((q) => q.product === p).length;
    const last = order[order.length - 1]?.product;
    // A product with over half of what's left has to come now, or it would end up next to itself
    const next =
      left.find((q) => q.product !== last && many(q.product) * 2 > left.length) ?? left.find((q) => q.product !== last) ?? left[0];
    order.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return order;
}
