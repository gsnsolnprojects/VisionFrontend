import React, { useEffect, useRef, useState } from "react";
import { Check, X as Cross } from "lucide-react";
import { Pills, Slide, TryIt } from "@/components/beginner/lessonKit";
import { cn } from "@/lib/utils";
import { chanceToSeeOne, onTheLine, overlapOf, type Rect } from "./sums";
import { ACCENT, BAD, count, Figure, GOOD, MUTED, pct, Say, SECOND, Small, Two } from "./visualKit";

/** More of the study pages' diagrams (the others are in ./visuals) */

const CAP = "/playground/exam/bottle-1.jpg";
const NO_CAP = "/playground/exam/bottle-2.jpg";
const share = (v: number) => (v >= 0.995 && v < 1 ? "over 99%" : v < 0.01 ? `${(v * 100).toFixed(1)}%` : pct(v));

/** How likely a sample is to hold one of the bad parts */
export const Sampling: React.FC = () => {
  const [oneIn, setOneIn] = useState(1000);
  const [taken, setTaken] = useState(50);
  const chance = chanceToSeeOne(oneIn, taken);
  return (
    <>
      <TryIt>Take a sample. Will there be a bad part in it?</TryIt>
      <Two>
        <div className="space-y-3">
          <p className="text-sm text-pg-muted">How many parts are bad</p>
          <Pills label="How many parts are bad" value={oneIn} onChange={(v) => setOneIn(v)} options={[50, 1000, 10000].map((n) => ({ id: n, label: `1 in ${count(n)}` }))} />
          <Slide label="Parts you check" min={10} max={500} step={10} value={taken} shown={count(taken)} onChange={setTaken} />
        </div>
        <div className="space-y-3">
          <Figure value={share(chance)} label="chance that your sample holds a bad part" />
          <div className="h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div className="h-full rounded-full" style={{ width: `${chance * 100}%`, background: ACCENT }} />
          </div>
          <Say>
            {chance > 0.9
              ? "With a fault this common, a sample will almost certainly show it."
              : chance > 0.4
                ? "It's a matter of luck whether you notice anything."
                : "Most samples look perfect, and the bad parts leave the factory anyway."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const RULE_CASES = [
  { id: "cap", label: "Blue cap", photo: CAP, filter: undefined, truth: "good", blue: true, say: "There's blue at the top, so the rule says good. That's right." },
  { id: "none", label: "Cap missing", photo: NO_CAP, filter: undefined, truth: "bad", blue: true, say: "The cap is gone, but its blue ring is still on the neck. The rule sees blue and lets the bottle pass." },
  { id: "other", label: "Another cap colour", photo: CAP, filter: "hue-rotate(150deg)", truth: "good", blue: false, say: "A new supplier sends caps in another colour. The rule finds no blue and throws a good bottle away." },
  { id: "lamp", label: "Warm lamp", photo: CAP, filter: "sepia(1) saturate(1.8) brightness(0.9)", truth: "good", blue: false, say: "Under a yellow lamp, blue no longer looks blue. Every good bottle is thrown away." },
] as const;
/** A rule somebody wrote, against four bottles */
export const Rule: React.FC = () => {
  const [id, setId] = useState<(typeof RULE_CASES)[number]["id"]>("cap");
  const now = RULE_CASES.find((c) => c.id === id)!;
  const says = now.blue ? "good" : "bad";
  const right = says === now.truth;
  return (
    <>
      <TryIt>Test this rule: “If there&apos;s blue at the top, the bottle is good.”</TryIt>
      <Pills label="Bottles" value={id} onChange={(v) => setId(v)} options={RULE_CASES.map((c) => ({ id: c.id, label: c.label }))} />
      <Two>
        <img src={now.photo} alt={`A bottle: ${now.label.toLowerCase()}`} width={300} height={300} className="mx-auto block aspect-square w-full max-w-xs rounded-xl object-cover" style={{ filter: now.filter }} />
        <div className="space-y-3">
          <dl className="grid grid-cols-2 gap-3">
            {[
              ["The rule says", says],
              ["The bottle is", now.truth],
            ].map(([term, text]) => (
              <div key={term} className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
                <dt className="text-sm text-pg-muted">{term}</dt>
                <dd className="text-xl font-bold capitalize">{text}</dd>
              </div>
            ))}
          </dl>
          <p role="status" className="flex items-start gap-2 text-sm md:text-base">
            {right ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-300" aria-hidden="true" /> : <Cross className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />}
            <span>
              <strong>{right ? "Right." : "Wrong."}</strong> {now.say}
            </span>
          </p>
          <Small>The other colour and the lamp are made on the computer from the first photo.</Small>
        </div>
      </Two>
    </>
  );
};

const WINDOWS = [
  { id: "up", label: "Upright edges", weights: [-1, 0, 1, -1, 0, 1, -1, 0, 1], say: "Left is taken away from right. Where both sides are alike, the sum is 0 and stays dark. The nail's long sides light up." },
  { id: "level", label: "Level edges", weights: [-1, -1, -1, 0, 0, 0, 1, 1, 1], say: "Top is taken away from bottom. Now the flat head lights up, and the long upright sides nearly vanish." },
  { id: "same", label: "Even area", weights: [1, 1, 1, 1, 1, 1, 1, 1, 1], say: "All weights are the same, so this window only adds up brightness. It gives a slightly softer copy of the photo." },
] as const;
const SIDE = 120;
/** A straight nail: a level head and an upright shaft */
const NAIL = "/playground/exam/nails-1.jpg";
/** One 3 x 3 window slid over a real photo */
export const WindowFilter: React.FC = () => {
  const [id, setId] = useState<(typeof WINDOWS)[number]["id"]>("up");
  const now = WINDOWS.find((w) => w.id === id)!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [grey, setGrey] = useState<number[] | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = SIDE;
      const pen = c.getContext("2d", { willReadFrequently: true });
      if (!pen) return;
      pen.drawImage(img, 45, 0, 210, 210, 0, 0, SIDE, SIDE);
      const d = pen.getImageData(0, 0, SIDE, SIDE).data;
      setGrey(Array.from({ length: SIDE * SIDE }, (_, i) => 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]));
    };
    img.src = NAIL;
    return () => {
      img.onload = null;
    };
  }, []);
  useEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (!grey || !pen) return;
    const out = pen.createImageData(SIDE, SIDE);
    for (let y = 0; y < SIDE; y++)
      for (let x = 0; x < SIDE; x++) {
        let sum = 0;
        for (let k = 0; k < 9; k++) {
          const px = Math.min(SIDE - 1, Math.max(0, x + (k % 3) - 1));
          const py = Math.min(SIDE - 1, Math.max(0, y + Math.floor(k / 3) - 1));
          sum += grey[py * SIDE + px] * now.weights[k];
        }
        const v = id === "same" ? sum / 9 : Math.abs(sum) / 1.6;
        out.data.set([v, v, v, 255], (y * SIDE + x) * 4);
      }
    pen.putImageData(out, 0, 0);
  }, [grey, id, now]);
  return (
    <>
      <TryIt>Slide three different windows over the same nail.</TryIt>
      <Pills label="Windows" value={id} onChange={(v) => setId(v)} options={WINDOWS.map((w) => ({ id: w.id, label: w.label }))} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <figure>
          <span className="block aspect-square overflow-hidden rounded-xl bg-white">
            <img src={NAIL} alt="The head of a nail" className="block h-auto w-[142.9%] max-w-none grayscale" style={{ marginLeft: "-21.4%" }} />
          </span>
          <figcaption className="mt-1 text-sm text-pg-muted">The photo</figcaption>
        </figure>
        <div className="order-last col-span-2 mx-auto grid w-36 grid-cols-3 gap-1 sm:order-none sm:col-span-1" role="img" aria-label={`The nine weights: ${now.weights.join(", ")}`}>
          {now.weights.map((w, i) => (
            <span key={i} className={cn("flex h-11 items-center justify-center rounded-md border text-base font-bold tabular-nums", w > 0 ? "border-pg-accent text-pg-accent" : w < 0 ? "border-red-400 text-red-300" : "border-pg-line text-pg-muted")}>
              {w < 0 ? `−${-w}` : w}
            </span>
          ))}
        </div>
        <figure>
          <canvas ref={canvas} width={SIDE} height={SIDE} className="block aspect-square w-full rounded-xl bg-black" role="img" aria-label={`What the window finds: ${now.label.toLowerCase()}`} />
          <figcaption className="mt-1 text-sm text-pg-muted">What the window finds</figcaption>
        </figure>
      </div>
      <Say>{now.say}</Say>
      <Small>Worked out live from the photo. Here the weights are chosen by hand; a model finds its own while it trains.</Small>
    </>
  );
};

/** The open neck of the bottle in NO_CAP, as shares of the photo */
const NECK: Rect = { x: 0.4, y: 0.11, w: 0.195, h: 0.105 };
const BOXES: { id: string; label: string; box: Rect | null; good?: boolean; say: string }[] = [
  { id: "good", label: "Tight", box: NECK, good: true, say: "It touches the open neck on all four sides. The model learns exactly this." },
  { id: "large", label: "Too large", box: { x: 0.28, y: 0.03, w: 0.46, h: 0.36 }, say: "Most of the box is background and bottle. The model learns that they belong to the defect." },
  { id: "small", label: "Too small", box: { x: 0.45, y: 0.115, w: 0.1, h: 0.05 }, say: "Only a piece of the open neck is inside, so the model learns only a piece of it." },
  { id: "slipped", label: "Slipped", box: { x: 0.49, y: 0.165, w: 0.195, h: 0.105 }, say: "The size is right, but the place isn't. The model learns to point beside the defect." },
  { id: "none", label: "Forgotten", box: null, say: "Without a box, this photo says: a bottle with an open neck is fine. That's the most harmful mistake of all." },
];
const Outline: React.FC<{ box: Rect; colour: string; dashed?: boolean; children?: React.ReactNode }> = ({ box, colour, dashed, children }) => (
  <span className={cn("absolute rounded-sm border-[3px]", dashed && "border-dashed")} style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, borderColor: colour }}>
    {children}
  </span>
);
/** One defect labelled well and badly */
export const BoxQuality: React.FC = () => {
  const [id, setId] = useState("good");
  const now = BOXES.find((b) => b.id === id)!;
  return (
    <>
      <TryIt>Compare a good label with four bad ones.</TryIt>
      <Pills label="Labels" value={id} onChange={(v) => setId(v)} options={BOXES} />
      <Two>
        <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-xl">
          <img src={NO_CAP} alt={`A bottle without its cap, label: ${now.label.toLowerCase()}`} className="block w-full" width={300} height={300} />
          {now.box && <Outline box={now.box} colour={now.good ? GOOD : BAD} />}
        </div>
        <div className="space-y-3">
          <p role="status" className="flex items-start gap-2 text-sm md:text-base">
            {now.good ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-300" aria-hidden="true" /> : <Cross className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />}
            <span>
              <strong>{now.label}.</strong> {now.say}
            </span>
          </p>
          {now.box && !now.good && <Small>Overlap with the right box (IoU): {overlapOf(NECK, now.box).iou.toFixed(2)}</Small>}
        </div>
      </Two>
    </>
  );
};

const RAW: { sure: number; box: Rect }[] = [
  { sure: 91, box: NECK },
  { sure: 78, box: { x: 0.422, y: 0.118, w: 0.2, h: 0.112 } },
  { sure: 64, box: { x: 0.372, y: 0.098, w: 0.205, h: 0.108 } },
  { sure: 47, box: { x: 0.403, y: 0.083, w: 0.215, h: 0.13 } },
];
/** Several boxes on one defect, cleaned up step by step */
export const Duplicates: React.FC = () => {
  const [step, setStep] = useState(0);
  const says = [
    "Four neighbouring places have all seen the same open neck. Counted like this, one missing cap would be four.",
    "The surest box, 91%, is kept.",
    "The other three are compared with it. They all overlap it by more than half, so they mean the same defect.",
    "They are removed. One defect, one box.",
  ];
  return (
    <>
      <TryIt>Clean up the model&apos;s raw answer, step by step.</TryIt>
      <Pills label="Steps" value={step} onChange={(v) => setStep(v)} options={["Raw answer", "Keep the surest", "Compare", "Remove"].map((label, i) => ({ id: i, label }))} />
      <Two>
        <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl">
          <div className="absolute" style={{ width: "200%", left: "-52%", top: 0 }}>
            <img src={NO_CAP} alt={`The open neck of a bottle with ${step === 3 ? "one box" : "four boxes"}`} className="block w-full" width={300} height={300} />
            {RAW.map((r, i) => (i && step === 3 ? null : <Outline key={r.sure} box={r.box} colour={!i && step ? GOOD : step === 2 ? BAD : ACCENT} dashed={i > 0 && step > 0} />))}
          </div>
        </div>
        <div className="space-y-3">
          <ul className="space-y-1.5 text-sm">
            {RAW.map((r, i) => (
              <li key={r.sure} className={cn("flex items-center justify-between rounded-lg border px-3 py-1.5", !i && step ? "border-green-400" : "border-pg-line", i > 0 && step === 3 && "line-through opacity-50")}>
                <span>
                  no cap, <b className="tabular-nums">{r.sure}%</b>
                </span>
                {i > 0 && step >= 2 && <span className="tabular-nums text-pg-muted">IoU {overlapOf(NECK, r.box).iou.toFixed(2)}</span>}
                {!i && step > 0 && <span className="text-green-300">kept</span>}
              </li>
            ))}
          </ul>
          <Say>{says[step]}</Say>
        </div>
      </Two>
    </>
  );
};

const LIGHTS = [
  { id: "front", label: "Soft, from the front", say: "The blue print is clear and the light is even. But the scratches are faint, and there's a dent at the bottom right that you can hardly see." },
  { id: "low", label: "From a low angle", say: "The same part. Now both scratches shine, and the dent has a dark and a bright side. You'd find both at once." },
  { id: "behind", label: "From behind", say: "Only the outline is left. The print and the scratches are gone, but the holes and edges are so clear that you could measure them." },
] as const;
/** One metal part under three lights */
export const Lighting: React.FC = () => {
  const [id, setId] = useState<(typeof LIGHTS)[number]["id"]>("front");
  const now = LIGHTS.find((l) => l.id === id)!;
  return (
    <>
      <TryIt>Light the same metal plate in three ways. Which defects can you find?</TryIt>
      <Pills label="Light" value={id} onChange={(v) => setId(v)} options={LIGHTS.map((l) => ({ id: l.id, label: l.label }))} />
      <Two>
        <img src={`/playground/study/light-${id}.jpg`} alt={`A metal plate with two holes, lit ${now.label.toLowerCase()}`} width={428} height={428} className="mx-auto block aspect-square w-full max-w-xs rounded-xl" />
        <div className="space-y-3">
          <Say>{now.say}</Say>
          <Small>A computer model of a plate with two holes, a blue print, two scratches and a dent. Only the light changes.</Small>
        </div>
      </Two>
    </>
  );
};

/** The same model where defects are common, as in a test, and where they are rare, as on a line */
export const Rare: React.FC = () => {
  const [oneIn, setOneIn] = useState(2);
  const [rate, setRate] = useState(1);
  const { bad, found, alarms, precision } = onTheLine(oneIn, 0.9, rate / 100);
  return (
    <>
      <TryIt>Keep the model, and make the defects rarer.</TryIt>
      <Two>
        <div className="space-y-3">
          <p className="text-sm text-pg-muted">How many parts are bad</p>
          <Pills label="How many parts are bad" value={oneIn} onChange={(v) => setOneIn(v)} options={[2, 10, 100, 1000].map((n) => ({ id: n, label: `1 in ${count(n)}` }))} />
          <Slide label="Good parts that raise a false alarm" min={0.1} max={5} step={0.1} value={rate} shown={`${rate.toFixed(1)}%`} onChange={setRate} />
          <Small>The model finds 90% of the bad parts, whatever you choose here.</Small>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Figure value={pct(precision)} label="Precision" />
            <Figure value="90%" label="Recall" />
          </div>
          <Say>
            Of 10,000 parts, {count(bad)} are bad. The model finds {count(Math.round(found))} of them and raises {count(Math.round(alarms))} false alarms.{" "}
            {precision < 0.5 ? "Most of its alarms are false, although the model hasn't changed." : precision < 0.9 ? "Quite a few alarms are false now." : "Nearly every alarm is real."}
          </Say>
        </div>
      </Two>
    </>
  );
};

/** When the arm must get its signal */
export const Delay: React.FC = () => {
  const [distance, setDistance] = useState(0.4);
  const [speed, setSpeed] = useState(0.5);
  const [reaction, setReaction] = useState(50);
  const arrives = (distance / speed) * 1000;
  const signal = arrives - reaction;
  const READY = 60;
  const fits = signal >= READY;
  const scale = Math.max(arrives, READY) * 1.04;
  const at = (ms: number) => `${(Math.max(0, ms) / scale) * 100}%`;
  return (
    <>
      <TryIt>Move the arm, and see when it needs its signal.</TryIt>
      <Two>
        <div>
          <Slide label="From the camera to the arm" min={0.05} max={2} step={0.05} value={distance} shown={`${distance.toFixed(2)} m`} onChange={setDistance} />
          <Slide label="Speed of the belt" min={0.1} max={2} step={0.1} value={speed} shown={`${speed.toFixed(1)} m a second`} onChange={setSpeed} />
          <Slide label="Time the arm needs to move" min={0} max={200} step={10} value={reaction} shown={`${reaction} ms`} onChange={setReaction} />
        </div>
        <div className="space-y-3">
          <Figure value={fits ? `${(signal / 1000).toFixed(2)} s` : "Too late"} label="after the photo, the arm needs its signal" note={`${distance.toFixed(2)} ÷ ${speed.toFixed(1)} = ${(arrives / 1000).toFixed(2)} s, less ${(reaction / 1000).toFixed(2)} s for the arm`} />
          <div className="relative h-8 overflow-hidden rounded-md bg-white/10" aria-hidden="true">
            <span className="absolute inset-y-0 left-0" style={{ width: at(READY), background: SECOND }} />
            <span className="absolute inset-y-0" style={{ left: at(signal), width: at(Math.min(reaction, arrives)), background: fits ? GOOD : BAD, opacity: 0.8 }} />
          </div>
          <ul className="space-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: SECOND }} aria-hidden="true" /> Photo and decision <b className="ml-auto tabular-nums">{READY} ms</b>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: fits ? GOOD : BAD }} aria-hidden="true" /> The arm moves <b className="ml-auto tabular-nums">{reaction} ms</b>
            </li>
          </ul>
          <Say>{fits ? "The decision is ready before the arm needs it." : "The part reaches the arm before it can strike. Move the arm further away, or slow the belt down."}</Say>
        </div>
      </Two>
    </>
  );
};

const WEEKS = [1, 1.5, 1, 1.5, 2, 1.5, 2.5, 3, 3.5, 4.5, 5.5, 7];
/** False alarms over twelve weeks, and the value at which somebody acts */
export const Drift: React.FC = () => {
  const [limit, setLimit] = useState(3);
  const week = WEEKS.findIndex((w) => w >= limit) + 1;
  const X = (i: number) => 44 + i * 30;
  const Y = (v: number) => 176 - v * 21;
  return (
    <>
      <TryIt>Decide from which value you&apos;ll act.</TryIt>
      <Two>
        <svg viewBox="0 0 400 206" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`False alarms rise from 1 to 7 percent in twelve weeks. A limit of ${limit}% is reached in week ${week}`}>
          <line x1={34} x2={390} y1={176} y2={176} stroke={MUTED} opacity={0.5} />
          <line x1={34} x2={390} y1={Y(limit)} y2={Y(limit)} stroke={BAD} strokeWidth={2} strokeDasharray="6 4" />
          <text x={36} y={Y(limit) - 6} fontSize={12} fill={BAD}>
            act from {limit}%
          </text>
          <polyline points={WEEKS.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={ACCENT} strokeWidth={2.5} />
          {WEEKS.map((v, i) => (
            <circle key={i} cx={X(i)} cy={Y(v)} r={i + 1 === week ? 8 : 4} fill={i + 1 === week ? BAD : ACCENT} />
          ))}
          <text x={X(0)} y={196} textAnchor="middle" fontSize={12} fill={MUTED}>
            week 1
          </text>
          <text x={X(11)} y={196} textAnchor="middle" fontSize={12} fill={MUTED}>
            week 12
          </text>
        </svg>
        <div className="space-y-3">
          <Slide label="Act from this many false alarms" min={1.5} max={7} step={0.5} value={limit} shown={`${limit}%`} onChange={setLimit} />
          <Figure value={`Week ${week}`} label="is when you'd act" />
          <Say>
            {limit <= 2
              ? "Too nervous. The normal ups and downs of a healthy line already set it off."
              : limit <= 3.5
                ? "A good choice: above the normal ups and downs, and early enough to act."
                : "Late. For weeks, more and more good parts have been thrown away."}
          </Say>
          <Small>An example. Every line has its own normal value, so measure yours first.</Small>
        </div>
      </Two>
    </>
  );
};
