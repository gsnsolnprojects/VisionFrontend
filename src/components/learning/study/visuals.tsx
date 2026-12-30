import React, { useEffect, useRef, useState } from "react";
import { Check, X as Cross } from "lucide-react";
import { Board, Pills, Slide, TryIt } from "@/components/beginner/lessonKit";
import { TONES } from "@/components/beginner/zoneTones";
import { ApplePhoto } from "@/components/introduction/ApplePhoto";
import { MODEL_TYPES, type ModelTypeId } from "@/components/introduction/modelTypes";
import { cn } from "@/lib/utils";
import {
  averagePrecision, BEST_EPOCH, curve, defectPixels, f1Of, overlapOf, precisionOf, RANKED, REAL, recallOf, sigmoid, softmax, trainLoss,
  updatesPerEpoch, valLoss, walk,
} from "./sums";

/** The study pages' diagrams. Everything in them is worked out live from what the student sets. */

const ACCENT = "var(--pg-accent-c)";
const SECOND = "var(--pg-second-c)";
const MUTED = "var(--pg-muted-c)";
const GOOD = "#22c55e";
const BAD = "#f87171";
const pct = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)}%`);
const count = (n: number) => n.toLocaleString("en-IN");

const Two: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 sm:items-center md:grid-cols-[1.25fr_1fr]">{children}</div>;
const Say: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p role="status" className="text-sm md:text-base">
    {children}
  </p>
);
const Small: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs text-pg-muted">{children}</p>;
const Figure: React.FC<{ value: string; label: string; note?: string }> = ({ value, label, note }) => (
  <div className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
    <p className="text-2xl font-bold tabular-nums text-pg-accent">{value}</p>
    <p className="text-sm">{label}</p>
    {note && <p className="text-xs text-pg-muted">{note}</p>}
  </div>
);

const PHOTO = "/playground/exam/nails-2.jpg";

/** The photo as the numbers a computer gets, on a grid the student makes finer */
const Pixels: React.FC = () => {
  const [side, setSide] = useState(8);
  const [values, setValues] = useState<number[]>([]);
  const image = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      image.current = img;
      setLoaded(true);
    };
    img.src = PHOTO;
    return () => {
      img.onload = null;
    };
  }, []);
  useEffect(() => {
    if (!loaded || !image.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = side;
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    if (!pen) return;
    pen.imageSmoothingQuality = "high";
    // The head of the nail, where there is something to see
    pen.drawImage(image.current, 45, 0, 210, 210, 0, 0, side, side);
    const data = pen.getImageData(0, 0, side, side).data;
    setValues(Array.from({ length: side * side }, (_, i) => Math.round(0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2])));
  }, [loaded, side]);
  return (
    <>
      <TryIt>Give the computer more pixels and watch the nail appear.</TryIt>
      <Two>
        <div
          className="mx-auto grid aspect-square w-full max-w-xs overflow-hidden rounded-xl bg-white"
          style={{ gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`The head of a bad nail drawn with ${side} by ${side} pixels`}
        >
          {values.length === side * side &&
            values.map((v, i) => (
              <span
                key={i}
                className="flex aspect-square items-center justify-center text-[10px] tabular-nums sm:text-xs"
                style={{ background: `rgb(${v},${v},${v})`, color: v > 130 ? "#111" : "#fff" }}
              >
                {side <= 8 ? v : ""}
              </span>
            ))}
        </div>
        <div className="space-y-3">
          <Pills label="Pixels" value={side} onChange={(v) => setSide(v)} options={[8, 16, 32, 64].map((n) => ({ id: n, label: `${n} × ${n}` }))} />
          <Say>
            <strong>{count(side * side)} numbers.</strong>{" "}
            {side === 8
              ? "0 is black and 255 is white. This is all the computer gets. Could you tell it's a bad nail?"
              : side === 16
                ? "Something dark stands in the middle, but its shape isn't clear yet."
                : side === 32
                  ? "Now the bent head begins to show. The defect needs enough pixels to be seen."
                  : "Now you can see it. Still only numbers for the computer, but enough of them to show the defect."}
          </Say>
          <Small>A real photo of a nail, in shades of grey. A colour photo has three such tables: red, green and blue.</Small>
        </div>
      </Two>
    </>
  );
};

const INPUTS = [
  { name: "Is it dark here?", value: 0.9 },
  { name: "Is there a sharp edge?", value: 0.7 },
];
/** One neuron: inputs times weights, plus a bias, squeezed between 0 and 1 */
const Neuron: React.FC = () => {
  const [weights, setWeights] = useState([1, 1]);
  const bias = -1;
  const sum = INPUTS.reduce((s, x, i) => s + x.value * weights[i], bias);
  const out = sigmoid(sum);
  return (
    <>
      <TryIt>Change the two weights. That&apos;s exactly what training does.</TryIt>
      <Two>
        <svg viewBox="0 0 360 200" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`A neuron whose answer is ${pct(out)}`}>
          {INPUTS.map((x, i) => (
            <g key={x.name}>
              <line x1={78} y1={55 + i * 90} x2={210} y2={100} stroke={weights[i] < 0 ? BAD : ACCENT} strokeWidth={1 + Math.abs(weights[i]) * 3} opacity={0.75} />
              <circle cx={50} cy={55 + i * 90} r={28} fill="var(--pg-ink-c)" stroke={MUTED} strokeWidth={2} />
              <text x={50} y={61 + i * 90} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--pg-text-c)">
                {x.value}
              </text>
              <text x={125} y={i ? 142 : 60} textAnchor="middle" fontSize={14} fill="var(--pg-text-c)">
                × {weights[i].toFixed(1)}
              </text>
            </g>
          ))}
          <circle cx={235} cy={100} r={38} fill={ACCENT} fillOpacity={0.15 + out * 0.85} stroke={ACCENT} strokeWidth={2} />
          <line x1={273} y1={100} x2={300} y2={100} stroke={MUTED} strokeWidth={2} />
          <text x={326} y={107} textAnchor="middle" fontSize={20} fontWeight={700} fill={ACCENT}>
            {pct(out)}
          </text>
          <text x={235} y={162} textAnchor="middle" fontSize={13} fill={MUTED}>
            sum {sum.toFixed(2)}
          </text>
        </svg>
        <div className="space-y-2">
          {INPUTS.map((x, i) => (
            <Slide key={x.name} label={`Weight of “${x.name}”`} min={-3} max={3} step={0.1} value={weights[i]} shown={weights[i].toFixed(1)} onChange={(v) => setWeights((w) => w.map((old, k) => (k === i ? v : old)))} />
          ))}
          <Say>
            0.9 × {weights[0].toFixed(1)} + 0.7 × {weights[1].toFixed(1)} − 1 = {sum.toFixed(2)}, so this neuron is <strong>{pct(out)}</strong> active.
          </Say>
        </div>
      </Two>
    </>
  );
};

const FourAnswers: React.FC<{ first: ModelTypeId }> = ({ first }) => {
  const [id, setId] = useState<ModelTypeId>(first);
  const type = MODEL_TYPES.find((m) => m.id === id)!;
  return (
    <>
      <TryIt>Ask each type about the same apple.</TryIt>
      <Pills label="Types of AI" value={id} onChange={(v) => setId(v)} options={MODEL_TYPES.map((m) => ({ id: m.id, label: m.name }))} />
      <Two>
        <ApplePhoto type={id} checked className="rounded-xl" />
        <dl className="space-y-3 text-sm md:text-base">
          {[
            ["It answers the question", type.question],
            ["You must prepare", type.give],
            ["Its answer", type.answer],
          ].map(([term, text]) => (
            <div key={term}>
              <dt className="text-sm font-semibold text-pg-accent">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Two>
    </>
  );
};
const AnswerClassification = () => <FourAnswers first="classification" />;
const AnswerDetection = () => <FourAnswers first="detection" />;
const AnswerSegmentation = () => <FourAnswers first="segmentation" />;
const AnswerAnomaly = () => <FourAnswers first="anomaly" />;

/** Softmax with two sliders */
const Shares: React.FC = () => {
  const [scores, setScores] = useState([1, 3]);
  const shares = softmax(scores);
  const names = ["Good", "Bad"];
  return (
    <>
      <TryIt>Change the raw scores and see the probabilities follow.</TryIt>
      <Two>
        <div>
          {names.map((n, i) => (
            <Slide key={n} label={`Raw score for “${n}”`} min={-3} max={5} step={0.5} value={scores[i]} shown={scores[i].toFixed(1)} onChange={(v) => setScores((s) => s.map((old, k) => (k === i ? v : old)))} />
          ))}
        </div>
        <div className="space-y-3">
          {names.map((n, i) => (
            <div key={n}>
              <p className="flex justify-between text-sm">
                <span>{n}</span>
                <span className="font-bold tabular-nums">{(shares[i] * 100).toFixed(1)}%</span>
              </p>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${shares[i] * 100}%`, background: i ? BAD : GOOD }} />
              </div>
            </div>
          ))}
          <Say>
            {shares[0] === shares[1] ? "Equal scores: the model has no idea." : `The answer is “${names[shares[1] > shares[0] ? 1 : 0]}”.`} The two always add up to 100%.
          </Say>
        </div>
      </Two>
    </>
  );
};

const SPLITS = [
  { id: "80", label: "80 / 10 / 10", parts: [80, 10, 10] },
  { id: "70", label: "70 / 20 / 10", parts: [70, 20, 10] },
  { id: "60", label: "60 / 20 / 20", parts: [60, 20, 20] },
];
const GROUPS = [
  { name: "Training", color: ACCENT },
  { name: "Validation", color: SECOND },
  { name: "Test", color: "#f59e0b" },
];
const Split: React.FC = () => {
  const [photos, setPhotos] = useState(300);
  const [id, setId] = useState("70");
  const parts = SPLITS.find((s) => s.id === id)!.parts;
  const val = Math.round((photos * parts[1]) / 100);
  const test = Math.round((photos * parts[2]) / 100);
  const counts = [photos - val - test, val, test];
  return (
    <>
      <TryIt>Choose how many photos you have and how to share them out.</TryIt>
      <Pills label="Shares" value={id} onChange={(v) => setId(v)} options={SPLITS} />
      <Slide label="Labelled photos" min={50} max={1000} step={50} value={photos} shown={count(photos)} onChange={setPhotos} />
      <div className="flex h-10 gap-0.5 overflow-hidden rounded-lg" aria-hidden="true">
        {GROUPS.map((g, i) => (
          <span key={g.name} style={{ width: `${parts[i]}%`, background: g.color }} />
        ))}
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {GROUPS.map((g, i) => (
          <li key={g.name}>
            <span className="flex items-center gap-1.5 text-xs sm:text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: g.color }} aria-hidden="true" />
              {g.name}
            </span>
            <span className="text-xl font-bold tabular-nums sm:text-2xl">{count(counts[i])}</span>
          </li>
        ))}
      </ul>
      <Say>
        With {count(test)} test photos, one photo more right or wrong moves the share of right answers by <strong>{(100 / test).toFixed(1)}%</strong>.{" "}
        {test < 20 ? "That's a lot, so don't read too much into the score." : test < 60 ? "Good enough to compare models that differ clearly." : "A steady score."}
      </Say>
    </>
  );
};

const LABELLED = "/playground/exam/bottle-2.jpg";
const inside = (v: number, half: number) => Math.min(1 - half, Math.max(half, v));
/** A box and the five numbers it is stored as */
const BoxNumbers: React.FC = () => {
  const [box, setBox] = useState({ cx: 0.5, cy: 0.18, w: 0.24, h: 0.16 });
  const cx = inside(box.cx, box.w / 2);
  const cy = inside(box.cy, box.h / 2);
  const set = (k: keyof typeof box) => (v: number) => setBox((b) => ({ ...b, [k]: v }));
  const line = [cx, cy, box.w, box.h].map((n) => n.toFixed(2)).join("  ");
  return (
    <>
      <TryIt>Move the box and watch the label&apos;s numbers change.</TryIt>
      <Two>
        <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-xl">
          <img src={LABELLED} alt="A bottle without its cap" className="block w-full" width={300} height={300} />
          <span
            className="absolute rounded-sm border-[3px] border-[#22c55e]"
            style={{ left: `${(cx - box.w / 2) * 100}%`, top: `${(cy - box.h / 2) * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
          />
        </div>
        <div>
          <Slide label="Centre, across" min={0} max={1} step={0.01} value={box.cx} shown={cx.toFixed(2)} onChange={set("cx")} />
          <Slide label="Centre, down" min={0} max={1} step={0.01} value={box.cy} shown={cy.toFixed(2)} onChange={set("cy")} />
          <Slide label="Width" min={0.05} max={1} step={0.01} value={box.w} shown={box.w.toFixed(2)} onChange={set("w")} />
          <Slide label="Height" min={0.05} max={1} step={0.01} value={box.h} shown={box.h.toFixed(2)} onChange={set("h")} />
          <p className="mt-2 whitespace-pre-wrap rounded-lg bg-black/40 px-3 py-2 font-mono text-sm" role="status">
            <span className="text-pg-accent">0</span>{"  "}
            {line}
          </p>
          <Small>The first number is the class: here 0 means “no cap”. The others are shares of the photo.</Small>
        </div>
      </Two>
    </>
  );
};

const QUALITY = [
  { id: "good", label: "Good", style: {}, good: true, say: "Sharp, evenly lit, the whole neck in view. The missing cap is easy to see." },
  { id: "blur", label: "Out of focus", style: { filter: "blur(6px)" }, say: "Blur mixes neighbouring pixels. The fine edges that show a defect are averaged away and can't be brought back." },
  { id: "dark", label: "Too dark", style: { filter: "brightness(0.22)" }, say: "Almost all pixel values are squeezed near 0. Differences between bottle and background nearly vanish." },
  { id: "bright", label: "Too bright", style: { filter: "brightness(3.4)" }, say: "Bright areas hit 255 and stay there. Detail in them is lost for good, even if you darken the photo later." },
  { id: "cut", label: "Cut off", style: { transform: "translateY(-24%) scale(1.5)" }, say: "The neck is out of the frame. No model can find what the camera didn't photograph." },
] as const;
const PhotoQuality: React.FC = () => {
  const [id, setId] = useState<(typeof QUALITY)[number]["id"]>("good");
  const now = QUALITY.find((q) => q.id === id)!;
  return (
    <>
      <TryIt>Ruin a good photo in four ways.</TryIt>
      <Pills label="Photo" value={id} onChange={(v) => setId(v)} options={QUALITY.map((q) => ({ id: q.id, label: q.label }))} />
      <Two>
        <div className="mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl bg-black">
          <img src={LABELLED} alt={`A bottle without its cap: ${now.label.toLowerCase()}`} className="h-full w-full object-cover" style={now.style} />
        </div>
        <Say>
          <strong className={id === "good" ? "text-green-300" : "text-red-300"}>{now.label}.</strong> {now.say}
        </Say>
      </Two>
    </>
  );
};

const CHANGES = [
  { id: "flip", label: "Flip", style: { transform: "scaleX(-1)" }, ok: true, say: "A bottle seen in a mirror is still a bottle. The box is mirrored too: its centre moves from x to 1 − x." },
  { id: "light", label: "A little brighter", style: { filter: "brightness(1.35)" }, ok: true, say: "Lamps age and the sun moves, so this could really happen. The box stays where it is." },
  { id: "turn", label: "Turn a little", style: { transform: "rotate(8deg) scale(1.15)" }, ok: true, say: "Fine if parts can arrive slightly crooked. The box is drawn again around the turned defect." },
  { id: "down", label: "Upside down", style: { transform: "rotate(180deg)" }, ok: false, say: "Bottles never stand on their neck on this line. For nails lying flat, the same change would be fine." },
  { id: "black", label: "Almost black", style: { filter: "brightness(0.08)" }, ok: false, say: "The defect can't be seen, but the label still says it's there. That teaches the model to guess." },
] as const;
const Augment: React.FC = () => {
  const [id, setId] = useState<(typeof CHANGES)[number]["id"]>("flip");
  const now = CHANGES.find((c) => c.id === id)!;
  return (
    <>
      <TryIt>Which copies would you keep?</TryIt>
      <Pills label="Changes" value={id} onChange={(v) => setId(v)} options={CHANGES.map((c) => ({ id: c.id, label: c.label }))} />
      <div className="grid grid-cols-2 gap-3 sm:max-w-lg">
        {[undefined, now].map((c, i) => (
          <figure key={i}>
            <div className="aspect-square overflow-hidden rounded-xl bg-black">
              <img src={LABELLED} alt={c ? `The copy: ${c.label.toLowerCase()}` : "The original photo of a bottle without its cap"} className="h-full w-full object-cover" style={c?.style} />
            </div>
            <figcaption className="mt-1 text-sm text-pg-muted">{c ? "Copy" : "Your photo"}</figcaption>
          </figure>
        ))}
      </div>
      <p role="status" className="flex items-start gap-2 text-sm md:text-base">
        {now.ok ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-300" aria-hidden="true" /> : <Cross className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />}
        <span>
          <strong>{now.ok ? "Useful here." : "Harmful here."}</strong> {now.say}
        </span>
      </p>
    </>
  );
};

/** Loss = w squared, walked down with the student's own learning rate */
const Descent: React.FC = () => {
  const [rate, setRate] = useState(0.2);
  const path = walk(rate, 8);
  const end = Math.abs(path[8]);
  const X = (w: number) => 200 + w * 40;
  const Y = (w: number) => 172 - w * w * 9;
  const shown = path.filter((w) => Math.abs(w) <= 4.2);
  const zone = rate > 1.001 ? 3 : rate > 0.8 ? 2 : rate < 0.08 ? 0 : 1;
  return (
    <>
      <TryIt>Set the learning rate, then follow eight corrections.</TryIt>
      <Two>
        <svg viewBox="0 0 400 200" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`After eight steps the weight is ${path[8].toFixed(2)}; the best is 0`}>
          <path d={Array.from({ length: 85 }, (_, i) => `${i ? "L" : "M"}${X(-4.2 + i / 10)},${Y(-4.2 + i / 10)}`).join("")} fill="none" stroke={MUTED} strokeWidth={2.5} />
          <polyline points={shown.map((w) => `${X(w)},${Y(w)}`).join(" ")} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 4" opacity={0.7} />
          {shown.map((w, i) => (
            <circle key={i} cx={X(w)} cy={Y(w)} r={i === shown.length - 1 ? 8 : 5} fill={ACCENT} opacity={0.35 + (0.65 * (i + 1)) / shown.length} />
          ))}
          <text x={200} y={192} textAnchor="middle" fontSize={13} fill={MUTED}>
            best weight = 0
          </text>
        </svg>
        <div className="space-y-3">
          <Slide label="Learning rate" min={0.02} max={1.1} step={0.02} value={rate} shown={rate.toFixed(2)} onChange={setRate} />
          <p className="rounded-lg bg-black/40 px-3 py-2 font-mono text-xs leading-relaxed sm:text-sm">{path.slice(0, 5).map((w) => w.toFixed(2)).join(" → ")} → …</p>
          <Say>
            <strong>{["Too small.", "Good.", "Too big.", "Far too big."][zone]}</strong>{" "}
            {
              [
                `After eight steps the weight is still ${path[8].toFixed(1)}. It gets there, but very slowly.`,
                `After eight steps it's ${end < 0.05 ? "practically at" : "close to"} the best answer.`,
                "It jumps from one side to the other, and settles only slowly.",
                "Every step lands further away. The training breaks down, and the loss grows instead of falling.",
              ][zone]
            }
          </Say>
          <Small>A model with one weight. In this small sum a rate like 0.3 is fine; real models need far smaller ones, such as 0.002.</Small>
        </div>
      </Two>
    </>
  );
};

/** Training and validation loss over the epochs, with the best moment marked */
const LossCurves: React.FC = () => {
  const [epoch, setEpoch] = useState(20);
  const MAX = 200;
  const X = (e: number) => 34 + (e / MAX) * 356;
  const Y = (l: number) => 176 - (l / 3) * 160;
  const line = (f: (e: number) => number) => Array.from({ length: MAX / 2 + 1 }, (_, i) => `${i ? "L" : "M"}${X(i * 2)},${Y(f(i * 2))}`).join("");
  const zone = epoch < 40 ? "few" : epoch <= BEST_EPOCH + 25 ? "right" : "many";
  return (
    <>
      <TryIt>Move through the training and watch the gap between the two lines.</TryIt>
      <Two>
        <svg viewBox="0 0 400 206" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`At epoch ${epoch} the training loss is ${trainLoss(epoch).toFixed(2)} and the validation loss ${valLoss(epoch).toFixed(2)}`}>
          <line x1={34} x2={390} y1={176} y2={176} stroke={MUTED} opacity={0.5} />
          <line x1={34} x2={34} y1={12} y2={176} stroke={MUTED} opacity={0.5} />
          <line x1={X(BEST_EPOCH)} x2={X(BEST_EPOCH)} y1={30} y2={176} stroke={GOOD} strokeDasharray="4 4" />
          <text x={X(BEST_EPOCH)} y={24} textAnchor="middle" fontSize={12} fill={GOOD}>
            best version
          </text>
          <path d={line(valLoss)} fill="none" stroke={SECOND} strokeWidth={3} strokeDasharray="7 4" />
          <path d={line(trainLoss)} fill="none" stroke={ACCENT} strokeWidth={3} />
          <line x1={X(epoch)} x2={X(epoch)} y1={34} y2={176} stroke="#fff" opacity={0.6} />
          <circle cx={X(epoch)} cy={Y(valLoss(epoch))} r={6} fill={SECOND} />
          <circle cx={X(epoch)} cy={Y(trainLoss(epoch))} r={6} fill={ACCENT} />
          <text x={34} y={196} fontSize={12} fill={MUTED}>
            0
          </text>
          <text x={390} y={196} textAnchor="end" fontSize={12} fill={MUTED}>
            200 epochs
          </text>
        </svg>
        <div className="space-y-3">
          <Slide label="Epoch" min={2} max={MAX} step={2} value={epoch} shown={String(epoch)} onChange={setEpoch} />
          <ul className="space-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-6" style={{ background: ACCENT }} aria-hidden="true" /> Training loss <b className="ml-auto tabular-nums">{trainLoss(epoch).toFixed(2)}</b>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-6 border-t-2 border-dashed" style={{ borderColor: SECOND }} aria-hidden="true" /> Validation loss <b className="ml-auto tabular-nums">{valLoss(epoch).toFixed(2)}</b>
            </li>
          </ul>
          <Say>
            <span className={cn("mr-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", TONES[zone].tab)}>{{ few: "Underfitting", right: "Good", many: "Overfitting" }[zone]}</span>
            {
              {
                few: "Both lines are still falling. The model hasn't learned enough yet.",
                right: "The validation loss is about as low as it gets. This is the version to keep.",
                many: "Training loss still falls, but validation loss rises: the model is learning these photos by heart.",
              }[zone]
            }
          </Say>
          <Small>An example. In a real training the lines are bumpier.</Small>
        </div>
      </Two>
    </>
  );
};

const Updates: React.FC = () => {
  const [photos, setPhotos] = useState(320);
  const [batch, setBatch] = useState(8);
  const [epochs, setEpochs] = useState(50);
  const per = updatesPerEpoch(photos, batch);
  return (
    <>
      <TryIt>Plan a training and count its corrections.</TryIt>
      <Two>
        <div className="space-y-1">
          <Slide label="Training photos" min={40} max={1000} step={40} value={photos} shown={count(photos)} onChange={setPhotos} />
          <Slide label="Epochs" min={10} max={200} step={10} value={epochs} shown={String(epochs)} onChange={setEpochs} />
          <p className="pb-1 text-sm text-pg-muted">Batch size</p>
          <Pills label="Batch size" value={batch} onChange={(v) => setBatch(v)} options={[4, 8, 16, 32].map((n) => ({ id: n, label: String(n) }))} />
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Figure value={count(per)} label="corrections in one epoch" note={`${count(photos)} ÷ ${batch}${photos % batch ? ", rounded up" : ""}`} />
            <Figure value={count(per * epochs)} label="corrections in all" note={`${count(per)} × ${epochs}`} />
          </div>
          <Say>
            {per < 10
              ? "Very few corrections per epoch. A smaller batch would let the model learn more from each pass."
              : `Every photo is seen ${epochs} times, and the model improves itself a little ${count(per * epochs)} times.`}
          </Say>
        </div>
      </Two>
    </>
  );
};

const DefectSize: React.FC = () => {
  const [view, setView] = useState(200);
  const [defect, setDefect] = useState(3);
  const [size, setSize] = useState(640);
  const px = defectPixels(defect, view, size);
  const tone = px < 16 ? "few" : "right";
  return (
    <>
      <TryIt>Will the model be able to see your defect?</TryIt>
      <Two>
        <div className="space-y-1">
          <Slide label="Width the camera sees" min={50} max={1000} step={10} value={view} shown={`${view} mm`} onChange={setView} />
          <Slide label="Width of the defect" min={0.5} max={20} step={0.5} value={defect} shown={`${defect} mm`} onChange={setDefect} />
          <p className="pb-1 text-sm text-pg-muted">Image size</p>
          <Pills label="Image size" value={size} onChange={(v) => setSize(v)} options={[320, 640, 960, 1280].map((n) => ({ id: n, label: String(n) }))} />
        </div>
        <div className="space-y-3">
          <Figure value={`${px < 10 ? px.toFixed(1) : Math.round(px)} pixels`} label="is all the model gets of the defect's width" note={`${defect} ÷ ${view} × ${size}`} />
          <Say>
            <span className={cn("mr-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", TONES[tone].tab)}>{px < 12 ? "Too small" : px < 16 ? "On the edge" : "Clear enough"}</span>
            {px < 12
              ? "It may disappear. Use a larger image size, or bring the camera closer."
              : px < 16
                ? "It might work. A little more would be safer."
                : px > 100
                  ? "More than enough. A smaller image size would train faster."
                  : "The model has something to work with."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const Outcomes: React.FC = () => {
  const [tp, setTp] = useState(18);
  const [fp, setFp] = useState(6);
  const [fn, setFn] = useState(2);
  const p = precisionOf(tp, fp);
  const r = recallOf(tp, fn);
  return (
    <>
      <TryIt>Change the counts and watch which score moves.</TryIt>
      <Two>
        <div>
          <Slide label="Found (TP)" min={0} max={50} value={tp} shown={String(tp)} onChange={setTp} />
          <Slide label="False alarms (FP)" min={0} max={50} value={fp} shown={String(fp)} onChange={setFp} />
          <Slide label="Missed (FN)" min={0} max={50} value={fn} shown={String(fn)} onChange={setFn} />
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <Figure value={pct(p)} label="Precision" note={`${tp} ÷ ${tp + fp}`} />
            <Figure value={pct(r)} label="Recall" note={`${tp} ÷ ${tp + fn}`} />
            <Figure value={pct(f1Of(tp, fp, fn))} label="F1" note="both in one" />
          </div>
          <Say>
            {p === null || r === null
              ? "Without any alarms or any defects, one of the scores can't be worked out."
              : r < p - 0.05
                ? "Its alarms can be trusted, but it misses too much. Bad parts leave the factory."
                : p < r - 0.05
                  ? "It finds most defects, but raises many false alarms. Good parts are pulled out."
                  : p > 0.9
                    ? "Few mistakes of either kind. That's what you want."
                    : "Both kinds of mistakes happen about equally often."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const TRUTH = { x: 90, y: 60, w: 120, h: 90 };
const Overlap: React.FC = () => {
  const [dx, setDx] = useState(40);
  const [dy, setDy] = useState(20);
  const [size, setSize] = useState(100);
  const box = { x: TRUTH.x + dx, y: TRUTH.y + dy, w: (TRUTH.w * size) / 100, h: (TRUTH.h * size) / 100 };
  const { shared, together, iou } = overlapOf(TRUTH, box);
  const left = Math.max(TRUTH.x, box.x);
  const top = Math.max(TRUTH.y, box.y);
  return (
    <>
      <TryIt>Move the model&apos;s box onto the label.</TryIt>
      <Two>
        <svg viewBox="0 0 360 260" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`The boxes overlap with an IoU of ${iou.toFixed(2)}`}>
          {shared > 0 && (
            <rect x={left} y={top} width={Math.min(TRUTH.x + TRUTH.w, box.x + box.w) - left} height={Math.min(TRUTH.y + TRUTH.h, box.y + box.h) - top} fill={ACCENT} opacity={0.35} />
          )}
          <rect {...{ x: TRUTH.x, y: TRUTH.y, width: TRUTH.w, height: TRUTH.h }} fill="none" stroke={GOOD} strokeWidth={3} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke={ACCENT} strokeWidth={3} strokeDasharray="7 5" />
          <text x={TRUTH.x} y={TRUTH.y - 8} fontSize={13} fill={GOOD}>
            your label
          </text>
          <text x={box.x + box.w} y={box.y + box.h + 16} textAnchor="end" fontSize={13} fill={ACCENT}>
            model&apos;s box
          </text>
        </svg>
        <div className="space-y-2">
          <Slide label="Left and right" min={-60} max={100} value={dx} shown={String(dx)} onChange={setDx} />
          <Slide label="Up and down" min={-50} max={60} value={dy} shown={String(dy)} onChange={setDy} />
          <Slide label="Size" min={50} max={150} value={size} shown={`${size}%`} onChange={setSize} />
          <Say>
            {count(Math.round(shared))} ÷ {count(Math.round(together))} = <strong className="text-pg-accent">{iou.toFixed(2)}</strong>. {iou >= 0.5 ? "At least 0.5, so it counts as found." : "Below 0.5, so it doesn't count as found."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const PrecisionRecallCurve: React.FC = () => {
  const [k, setK] = useState(3);
  const X = (r: number) => 40 + r * 300;
  const Y = (p: number) => 190 - p * 160;
  const now = curve[k - 1];
  const points = curve.slice(0, k);
  // The area counted so far: at each recall, the best precision at that recall or beyond
  const best = (i: number) => Math.max(...curve.slice(i).map((c) => c.precision));
  return (
    <>
      <TryIt>Accept the model&apos;s answers one by one, the surest first.</TryIt>
      <Two>
        <svg viewBox="0 0 360 226" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`After ${k} answers precision is ${pct(now.precision)} and recall ${pct(now.recall)}`}>
          {points.map((c, i) => {
            const before = i ? curve[i - 1].recall : 0;
            return c.recall > before ? <rect key={i} x={X(before)} y={Y(best(i))} width={X(c.recall) - X(before)} height={190 - Y(best(i))} fill={ACCENT} opacity={0.2} /> : null;
          })}
          <line x1={40} x2={340} y1={190} y2={190} stroke={MUTED} opacity={0.6} />
          <line x1={40} x2={40} y1={24} y2={190} stroke={MUTED} opacity={0.6} />
          <polyline points={points.map((c) => `${X(c.recall)},${Y(c.precision)}`).join(" ")} fill="none" stroke={ACCENT} strokeWidth={2.5} />
          {points.map((c, i) => (
            <circle key={i} cx={X(c.recall)} cy={Y(c.precision)} r={6} fill={RANKED[i] ? GOOD : BAD} stroke="var(--pg-ink-c)" strokeWidth={2} />
          ))}
          <text x={190} y={214} textAnchor="middle" fontSize={13} fill={MUTED}>
            recall
          </text>
          <text x={16} y={110} textAnchor="middle" fontSize={13} fill={MUTED} transform="rotate(-90 16 110)">
            precision
          </text>
          <text x={340} y={205} textAnchor="end" fontSize={12} fill={MUTED}>
            100%
          </text>
        </svg>
        <div className="space-y-3">
          <Slide label="Answers accepted" min={1} max={RANKED.length} value={k} shown={`${k} of ${RANKED.length}`} onChange={setK} />
          <ul className="flex flex-wrap gap-1.5" aria-label="The answers, from the surest down">
            {RANKED.map((right, i) => (
              <li key={i} className={cn("flex h-8 w-8 items-center justify-center rounded-md border", i >= k ? "border-dashed border-pg-line opacity-40" : right ? "border-green-400 bg-green-500/20" : "border-red-400 bg-red-500/20")}>
                {right ? <Check className="h-4 w-4" aria-label="Right" /> : <Cross className="h-4 w-4" aria-label="Wrong" />}
              </li>
            ))}
          </ul>
          <Say>
            Precision {pct(now.precision)}, recall {pct(now.recall)}. {k === RANKED.length ? `The shaded area is the average precision: ${averagePrecision().toFixed(2)}.` : RANKED[k - 1] ? "A right answer: recall goes up." : "A wrong answer: precision goes down, recall stays."}
          </Say>
          <Small>An example with {REAL} real defects. The model never finds the fifth.</Small>
        </div>
      </Two>
    </>
  );
};

const FINDS: [sure: number, real: boolean][] = [[94, true], [91, true], [86, true], [78, true], [66, false], [61, true], [48, true], [37, false], [31, true], [22, false], [17, true], [9, false]];
const REAL_FINDS = FINDS.filter(([, real]) => real).length;
const Limit: React.FC = () => {
  const [limit, setLimit] = useState(25);
  const kept = FINDS.filter(([sure]) => sure >= limit);
  const tp = kept.filter(([, real]) => real).length;
  const fp = kept.length - tp;
  return (
    <>
      <TryIt>Move the limit and see what is let through.</TryIt>
      <Slide label="Confidence limit" min={5} max={95} step={5} value={limit} shown={`${limit}%`} onChange={setLimit} />
      <ul className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12" aria-label="Twelve answers of a model">
        {FINDS.map(([sure, real]) => {
          const on = sure >= limit;
          return (
            <li key={sure} className={cn("rounded-lg border-2 px-1 py-2 text-center transition-opacity", !on ? "border-dashed border-pg-line opacity-45" : real ? "border-green-400 bg-green-500/15" : "border-red-400 bg-red-500/15")}>
              <span className="block text-sm font-bold tabular-nums">{sure}%</span>
              <span className="block text-[11px] text-pg-muted">{real ? "defect" : "good part"}</span>
            </li>
          );
        })}
      </ul>
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <Figure value={pct(precisionOf(tp, fp))} label="Precision" note={`${tp} right of ${kept.length} alarms`} />
        <Figure value={pct(recallOf(tp, REAL_FINDS - tp))} label="Recall" note={`${tp} of ${REAL_FINDS} defects found`} />
      </div>
      <Say>
        {fp === 0 ? `No false alarms, but ${REAL_FINDS - tp} defects are missed.` : tp === REAL_FINDS ? `Every defect is found, at the price of ${fp} false alarms.` : `${fp} false ${fp === 1 ? "alarm" : "alarms"} and ${REAL_FINDS - tp} missed. A different limit only trades one for the other.`}
      </Say>
    </>
  );
};

const STAGES = [
  { name: "Take the photo", ms: 15, color: SECOND },
  { name: "Send it to the computer", ms: 20, color: "#a78bfa" },
  { name: "The model decides", ms: 25, color: ACCENT },
  { name: "Signal and arm", ms: 60, color: "#f59e0b" },
];
const LineTime: React.FC = () => {
  const [perMinute, setPerMinute] = useState(120);
  const time = 60000 / perMinute;
  const used = STAGES.reduce((s, x) => s + x.ms, 0);
  const scale = Math.max(time, used);
  const fits = used <= time;
  return (
    <>
      <TryIt>Speed up the line until the computer can&apos;t keep up.</TryIt>
      <Slide label="Parts every minute" min={30} max={900} step={30} value={perMinute} shown={count(perMinute)} onChange={setPerMinute} />
      <div className="relative h-12 overflow-hidden rounded-lg bg-white/5" aria-hidden="true">
        <div className={cn("absolute inset-y-0 left-0 border-r-2 border-white/80", fits ? "bg-green-500/15" : "bg-red-500/20")} style={{ width: `${(time / scale) * 100}%` }} />
        <div className="absolute inset-y-2 left-0 flex w-full gap-0.5">
          {STAGES.map((s) => (
            <span key={s.name} style={{ width: `${(s.ms / scale) * 100}%`, background: s.color }} className="rounded-sm" />
          ))}
        </div>
      </div>
      <ul className="grid gap-x-5 gap-y-1 text-sm sm:grid-cols-2">
        {STAGES.map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden="true" /> {s.name} <b className="ml-auto tabular-nums">{s.ms} ms</b>
          </li>
        ))}
      </ul>
      <Say>
        A new part comes every <strong>{Math.round(time)} ms</strong>, and one check takes {used} ms. {fits ? "There's enough time." : "The next part arrives before this one is finished, so the steps must overlap or get faster."}
      </Say>
      <Small>Example times. Every line, camera and computer is different.</Small>
    </>
  );
};

/** What two kinds of mistakes cost in a day */
const MistakeCost: React.FC = () => {
  const [misses, setMisses] = useState(5);
  const [alarms, setAlarms] = useState(20);
  const [missCost, setMissCost] = useState(2000);
  const [alarmCost, setAlarmCost] = useState(10);
  const a = misses * missCost;
  const b = alarms * alarmCost;
  return (
    <>
      <TryIt>Enter your own mistakes and their costs.</TryIt>
      <Two>
        <div>
          <Slide label="Missed defects a day" min={0} max={20} value={misses} shown={String(misses)} onChange={setMisses} />
          <Slide label="Cost of one miss" min={100} max={5000} step={100} value={missCost} shown={`₹${count(missCost)}`} onChange={setMissCost} />
          <Slide label="False alarms a day" min={0} max={300} step={10} value={alarms} shown={String(alarms)} onChange={setAlarms} />
          <Slide label="Cost of one false alarm" min={0} max={500} step={10} value={alarmCost} shown={`₹${count(alarmCost)}`} onChange={setAlarmCost} />
        </div>
        <div className="space-y-3">
          <Figure value={`₹${count(a + b)}`} label="for all mistakes in a day" note={`${misses} × ${count(missCost)} + ${alarms} × ${count(alarmCost)}`} />
          <div className="flex h-6 gap-0.5 overflow-hidden rounded-md bg-white/10" aria-hidden="true">
            <span style={{ width: `${(a / (a + b || 1)) * 100}%`, background: BAD }} />
            <span style={{ width: `${(b / (a + b || 1)) * 100}%`, background: SECOND }} />
          </div>
          <ul className="space-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: BAD }} aria-hidden="true" /> Missed defects <b className="ml-auto tabular-nums">₹{count(a)}</b>
            </li>
            <li className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: SECOND }} aria-hidden="true" /> False alarms <b className="ml-auto tabular-nums">₹{count(b)}</b>
            </li>
          </ul>
          <Say>{a > b ? "The misses cost more. A lower confidence limit may save money." : a < b ? "The false alarms cost more. A higher confidence limit may save money." : "Both cost the same."}</Say>
        </div>
      </Two>
    </>
  );
};

/** The rule Vision-M uses for what fits on the graphics card */
const Memory: React.FC = () => {
  const [batch, setBatch] = useState(16);
  const [size, setSize] = useState(1280);
  const need = batch * (size / 640) ** 2;
  const fits = need <= 32;
  return (
    <>
      <TryIt>Find combinations that fit.</TryIt>
      <Two>
        <div className="space-y-3">
          <p className="text-sm text-pg-muted">Batch size</p>
          <Pills label="Batch size" value={batch} onChange={(v) => setBatch(v)} options={[4, 8, 16, 32].map((n) => ({ id: n, label: String(n) }))} />
          <p className="text-sm text-pg-muted">Image size</p>
          <Pills label="Image size" value={size} onChange={(v) => setSize(v)} options={[320, 640, 960, 1280].map((n) => ({ id: n, label: String(n) }))} />
        </div>
        <div className="space-y-3">
          <div className="relative h-8 overflow-hidden rounded-md bg-white/10" aria-hidden="true">
            <span className="absolute inset-y-0 left-0" style={{ width: `${Math.min(100, (need / 128) * 100)}%`, background: fits ? GOOD : BAD }} />
            <span className="absolute inset-y-0 border-r-2 border-white" style={{ left: "25%" }} />
          </div>
          <Small>The white line is the limit, 32.</Small>
          <Say>
            {batch} × ({size} ÷ 640)² = <strong>{need}</strong>. {fits ? "It fits." : "Too much. Use a smaller batch or a smaller image size."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const fromNothing = (e: number) => 0.3 * (1 - Math.exp(-e / 45));
const fromHeadStart = (e: number) => 0.88 * (1 - Math.exp(-e / 12));
/** Score over the epochs, with and without a pre-trained start */
const HeadStart: React.FC = () => {
  const [epoch, setEpoch] = useState(10);
  const X = (e: number) => 40 + e * 3.4;
  const Y = (s: number) => 176 - s * 156;
  const line = (f: (e: number) => number) => Array.from({ length: 51 }, (_, i) => `${i ? "L" : "M"}${X(i * 2)},${Y(f(i * 2))}`).join("");
  return (
    <>
      <TryIt>Let both models study the same 300 photos.</TryIt>
      <Two>
        <svg viewBox="0 0 400 206" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`At epoch ${epoch}: pre-trained ${pct(fromHeadStart(epoch))}, from nothing ${pct(fromNothing(epoch))}`}>
          <line x1={40} x2={386} y1={176} y2={176} stroke={MUTED} opacity={0.5} />
          <line x1={40} x2={40} y1={12} y2={176} stroke={MUTED} opacity={0.5} />
          <path d={line(fromNothing)} fill="none" stroke={SECOND} strokeWidth={3} strokeDasharray="7 4" />
          <path d={line(fromHeadStart)} fill="none" stroke={ACCENT} strokeWidth={3} />
          <line x1={X(epoch)} x2={X(epoch)} y1={14} y2={176} stroke="#fff" opacity={0.5} />
          <circle cx={X(epoch)} cy={Y(fromNothing(epoch))} r={6} fill={SECOND} />
          <circle cx={X(epoch)} cy={Y(fromHeadStart(epoch))} r={6} fill={ACCENT} />
          <text x={40} y={196} fontSize={12} fill={MUTED}>0</text>
          <text x={386} y={196} textAnchor="end" fontSize={12} fill={MUTED}>100 epochs</text>
          <text x={33} y={26} textAnchor="end" fontSize={12} fill={MUTED}>1</text>
        </svg>
        <div className="space-y-3">
          <Slide label="Epoch" min={0} max={100} value={epoch} shown={String(epoch)} onChange={setEpoch} />
          <ul className="space-y-1 text-sm">
            <li className="flex items-center gap-2">
              <span className="h-0.5 w-6" style={{ background: ACCENT }} aria-hidden="true" /> Pre-trained <b className="ml-auto tabular-nums">{pct(fromHeadStart(epoch))}</b>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-6 border-t-2 border-dashed" style={{ borderColor: SECOND }} aria-hidden="true" /> Started from nothing <b className="ml-auto tabular-nums">{pct(fromNothing(epoch))}</b>
            </li>
          </ul>
          <Say>With so few photos, the model that starts from nothing never catches up. It has to learn to see first.</Say>
          <Small>An example of how the scores typically behave, not a real training.</Small>
        </div>
      </Two>
    </>
  );
};

/** How even two classes are */
const Balance: React.FC = () => {
  const [counts, setCounts] = useState([240, 40]);
  const names = ["Bad head", "No head"];
  const most = Math.max(...counts);
  const least = Math.min(...counts);
  const times = most / least;
  return (
    <>
      <TryIt>Change the number of labels of each class.</TryIt>
      <Two>
        <div>
          {names.map((n, i) => (
            <Slide key={n} label={`Labels of “${n}”`} min={5} max={300} step={5} value={counts[i]} shown={String(counts[i])} onChange={(v) => setCounts((c) => c.map((old, k) => (k === i ? v : old)))} />
          ))}
        </div>
        <div className="space-y-3">
          {names.map((n, i) => (
            <div key={n}>
              <p className="flex justify-between text-sm">
                <span>{n}</span> <b className="tabular-nums">{counts[i]}</b>
              </p>
              <div className="mt-1 h-3 rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${(counts[i] / 300) * 100}%`, background: i ? SECOND : ACCENT }} />
              </div>
            </div>
          ))}
          <Say>
            <strong>{times === 1 ? "Equal." : `${Number(times.toFixed(1))} times as many.`}</strong>{" "}
            {least < 15
              ? "One class has fewer than 15 labels. The model will struggle to find it."
              : times >= 5
                ? "That's uneven. The model will be better at the common one."
                : "That's balanced enough to train."}
          </Say>
        </div>
      </Two>
    </>
  );
};

const MM_PER_PIXEL = 0.1;
/** A part that moves while the camera takes its photo */
const MotionBlur: React.FC = () => {
  const [speed, setSpeed] = useState(500);
  const [time, setTime] = useState(2);
  const moved = (speed * time) / 1000;
  const pixels = moved / MM_PER_PIXEL;
  const mm = Number(moved.toFixed(3));
  const px = Number(pixels.toFixed(1));
  const tone = pixels <= 1 ? "right" : pixels <= 3 ? "few" : "many";
  return (
    <>
      <TryIt>Change the belt speed and the exposure time, and watch the photo.</TryIt>
      <Two>
        <svg viewBox="0 0 300 300" className="mx-auto block w-full max-w-xs rounded-xl bg-black" role="img" aria-label={`A nail on a moving belt, smeared by ${px} pixels`}>
          <defs>
            {/* As wide as an even smear of this many pixels */}
            <filter id="motion-blur" x="0" y="0" width="1" height="1">
              <feGaussianBlur stdDeviation={`${pixels / Math.sqrt(12)} 0`} edgeMode="duplicate" />
            </filter>
          </defs>
          <image href={PHOTO} width={300} height={300} filter={pixels > 1 ? "url(#motion-blur)" : undefined} />
        </svg>
        <div className="space-y-3">
          <Slide label="Speed of the belt" min={50} max={1000} step={50} value={speed} shown={`${count(speed)} mm a second`} onChange={setSpeed} />
          <Slide label="Exposure time" min={0.1} max={5} step={0.1} value={time} shown={`${time.toFixed(1)} milliseconds`} onChange={setTime} />
          <Figure value={`${px} ${px === 1 ? "pixel" : "pixels"}`} label="of blur" note={`the part moves ${mm} mm, and each pixel shows ${MM_PER_PIXEL} mm`} />
          <Say>
            <span className={cn("mr-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", TONES[tone].tab)}>{{ right: "Sharp", few: "Slightly blurred", many: "Blurred" }[tone]}</span>
            {
              {
                right: "The part hardly moves while the photo is taken.",
                few: "Large defects can still be seen, but fine scratches start to fade.",
                many: "Small defects get lost in the smear. Use a shorter exposure time and a stronger lamp.",
              }[tone]
            }
          </Say>
        </div>
      </Two>
    </>
  );
};

const ALL = {
  pixels: Pixels,
  neuron: Neuron,
  "answer-classification": AnswerClassification,
  "answer-detection": AnswerDetection,
  "answer-segmentation": AnswerSegmentation,
  "answer-anomaly": AnswerAnomaly,
  shares: Shares,
  split: Split,
  "box-numbers": BoxNumbers,
  "photo-quality": PhotoQuality,
  augment: Augment,
  descent: Descent,
  "loss-curves": LossCurves,
  updates: Updates,
  "defect-size": DefectSize,
  outcomes: Outcomes,
  overlap: Overlap,
  "pr-curve": PrecisionRecallCurve,
  limit: Limit,
  "line-time": LineTime,
  "mistake-cost": MistakeCost,
  memory: Memory,
  "head-start": HeadStart,
  balance: Balance,
  "motion-blur": MotionBlur,
};
export type VisualId = keyof typeof ALL;

export const Visual: React.FC<{ id: VisualId }> = ({ id }) => {
  const Body = ALL[id];
  return (
    <Board className="space-y-4">
      <Body />
    </Board>
  );
};
