/** The sums behind the study pages' diagrams, apart from the drawings so they can be checked */

export const precisionOf = (tp: number, fp: number) => (tp + fp ? tp / (tp + fp) : null);
export const recallOf = (tp: number, fn: number) => (tp + fn ? tp / (tp + fn) : null);
export const f1Of = (tp: number, fp: number, fn: number) => (tp + fp + fn ? (2 * tp) / (2 * tp + fp + fn) : null);

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const overlapOf = (a: Rect, b: Rect) => {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const shared = w * h;
  const together = a.w * a.h + b.w * b.h - shared;
  return { shared, together, iou: shared / together };
};

/** Answers in order of confidence, right or wrong, for an exam with REAL real defects */
export const RANKED = [true, true, false, true, false, true];
export const REAL = 5;
export const curve = RANKED.map((_, i) => {
  const right = RANKED.slice(0, i + 1).filter(Boolean).length;
  return { precision: right / (i + 1), recall: right / REAL };
});
/** The area under the curve, taking at each recall the best precision still to come */
export const averagePrecision = () => {
  let area = 0;
  let before = 0;
  curve.forEach((point, i) => {
    if (point.recall > before) {
      area += (point.recall - before) * Math.max(...curve.slice(i).map((p) => p.precision));
      before = point.recall;
    }
  });
  return area;
};

/** Walking down the curve "loss = w squared", whose slope is 2w */
export const walk = (rate: number, steps: number, start = 4) => {
  const path = [start];
  for (let i = 0; i < steps; i++) path.push(path[i] - rate * 2 * path[i]);
  return path;
};

export const updatesPerEpoch = (photos: number, batch: number) => Math.ceil(photos / batch);
export const defectPixels = (defect: number, view: number, image: number) => (defect / view) * image;
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

/** Softmax: scores to shares that add up to 1 */
export const softmax = (scores: number[]) => {
  const powers = scores.map(Math.exp);
  const all = powers.reduce((a, b) => a + b, 0);
  return powers.map((p) => p / all);
};

/** Made-up loss curves that behave like real ones: training keeps falling, validation turns back up */
export const trainLoss = (e: number) => 0.15 + 2.6 * Math.exp(-e / 22);
export const valLoss = (e: number) => 0.5 + 2.4 * Math.exp(-e / 20) + 0.00005 * Math.max(0, e - 60) ** 2;
export const BEST_EPOCH = Array.from({ length: 201 }, (_, e) => e).reduce((best, e) => (valLoss(e) < valLoss(best) ? e : best), 0);

/** The chance that at least one of `taken` parts is bad, when one part in `oneIn` is */
export const chanceToSeeOne = (oneIn: number, taken: number) => 1 - (1 - 1 / oneIn) ** taken;

/** What a model does with 10,000 parts, from how it did in its test */
export const onTheLine = (oneIn: number, recall: number, falseAlarmRate: number, parts = 10000) => {
  const bad = parts / oneIn;
  const found = bad * recall;
  const alarms = (parts - bad) * falseAlarmRate;
  return { bad, found, alarms, precision: found / (found + alarms) };
};
