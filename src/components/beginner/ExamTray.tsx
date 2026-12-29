import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Board, Pills, TryIt } from "./lessonKit";
import type { Product } from "./products";

/** Results: three models check the same twelve real photos, eight good and four bad ones */

/** The photo files in the order they're shown, so the bad ones don't stand in a row */
const PHOTOS = [1, 2, 3, 4, 6, 5, 8, 7, 9, 10, 12, 11];
const BAD = [1, 5, 6, 11];
type ModelId = "balanced" | "careful" | "nervous";

interface Exam {
  /** What the twelve photos show, and which four are bad */
  many: string;
  bad: string;
  /** The four bad ones by themselves */
  badOnes: string;
  /** What is thrown away after a false alarm */
  wasted: string;
  /** Photo names for a screen reader */
  goodAlt: string;
  badAlt: string;
  wide?: boolean;
}

const EXAMS: Record<Product["key"], Exam> = {
  bottle: { many: "bottles", bad: "without a cap", badOnes: "bottles without a cap", wasted: "good bottles", goodAlt: "Bottle with its cap on", badAlt: "Bottle without a cap" },
  nails: { many: "nails", bad: "with a bad or missing head", badOnes: "bad nails", wasted: "good nails", goodAlt: "Nail with a good head", badAlt: "Nail with a bad or missing head" },
  blister: { many: "tablet packs", bad: "with an empty pocket", badOnes: "packs with an empty pocket", wasted: "good packs", goodAlt: "Full tablet pack", badAlt: "Tablet pack with an empty pocket", wide: true },
  pcb: { many: "circuit boards, seen up close", bad: "with a fault", badOnes: "boards with a fault", wasted: "good boards", goodAlt: "Circuit board without a fault", badAlt: "Circuit board with a fault" },
};
const examFor = (product: Product | null) => ({ key: product?.key ?? "bottle", ...EXAMS[product?.key ?? "bottle"] });

export const examQuestion = (product: Product | null) => {
  const { many, bad } = examFor(product);
  return `Three models took the same exam: twelve ${many}, four of them ${bad}. Which of the three would you hire for your factory?`;
};

const MODELS: { id: ModelId; label: string; marks: number[]; text: (wasted: string) => string }[] = [
  { id: "balanced", label: "Model A", marks: [1, 5, 6, 9], text: () => "A fair start: it found three of the four bad ones and raised one false alarm." },
  { id: "careful", label: "Model B", marks: [1, 6], text: () => "It only speaks when it's sure. It's never wrong, but it missed two bad ones, and those leave the factory." },
  { id: "nervous", label: "Model C", marks: [0, 1, 3, 5, 6, 8, 10, 11], text: (wasted) => `It finds all four bad ones, but half of its alarms are false, so ${wasted} are pulled out as well.` },
];

const RESULT = {
  found: { word: "Found", box: "border-[#22c55e]", tag: "bg-[#15803d] text-white" },
  alarm: { word: "False alarm", box: "border-[#f59e0b]", tag: "bg-[#f59e0b] text-black" },
  missed: { word: "Missed", box: "border-dashed border-[#ef4444]", tag: "bg-[#b91c1c] text-white" },
  passed: { word: "Passed", box: "border-pg-line", tag: "text-pg-muted" },
};

const Photo: React.FC<{ src: string; alt: string; bad: boolean; marked: boolean; wide?: boolean }> = ({ src, alt, bad, marked, wide }) => {
  const result = bad ? (marked ? RESULT.found : RESULT.missed) : marked ? RESULT.alarm : RESULT.passed;
  return (
    <li className={cn("overflow-hidden rounded-lg border-2 bg-pg-ink2", result.box)}>
      <img src={src} alt={alt} className={cn("w-full object-cover", wide ? "aspect-[3/2]" : "aspect-square")} />
      <p className={cn("py-1 text-center text-[11px] font-semibold leading-tight sm:text-xs", result.tag)}>{result.word}</p>
    </li>
  );
};

const Score: React.FC<{ name: string; ask: string; sum: string; value: number }> = ({ name, ask, sum, value }) => (
  <div className="rounded-xl border border-pg-line bg-pg-ink2 p-4">
    <p className="flex items-baseline justify-between gap-2">
      <span className="font-semibold">{name}</span>
      <span className="text-2xl font-bold tabular-nums text-pg-accent">{Math.round(value * 100)}%</span>
    </p>
    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-pg-accent transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${value * 100}%` }} />
    </div>
    <p className="mt-2 text-sm">{ask}</p>
    <p className="text-sm text-pg-muted">{sum}</p>
  </div>
);

export const ExamTray: React.FC<{ product: Product | null }> = ({ product }) => {
  const exam = examFor(product);
  const [id, setId] = useState<ModelId>("balanced");
  const [seen, setSeen] = useState<ModelId[]>(["balanced"]);
  const now = MODELS.find((m) => m.id === id)!;
  const found = now.marks.filter((i) => BAD.includes(i)).length;
  return (
    <Board className="space-y-5">
      <TryIt>Three models check the same twelve photos. Compare them.</TryIt>
      <Pills
        label="Models"
        options={MODELS.map((m) => ({ id: m.id, label: m.label, seen: seen.includes(m.id) }))}
        value={id}
        onChange={(next) => {
          setId(next);
          setSeen((prev) => (prev.includes(next) ? prev : [...prev, next]));
        }}
      />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-center">
        <ul className={cn("grid gap-2", exam.wide ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3 sm:grid-cols-4")}>
          {PHOTOS.map((photo, i) => (
            <Photo
              key={photo}
              src={`/playground/exam/${exam.key}-${photo}.jpg`}
              alt={BAD.includes(i) ? exam.badAlt : exam.goodAlt}
              bad={BAD.includes(i)}
              marked={now.marks.includes(i)}
              wide={exam.wide}
            />
          ))}
        </ul>
        <div className="space-y-3">
          <p role="status" className="text-sm md:text-base">
            {now.text(exam.wasted)}
          </p>
          <Score name="Precision" ask="When it says defect, how often is it right?" sum={`${found} right out of ${now.marks.length} alarms`} value={found / now.marks.length} />
          <Score name="Recall" ask="Of all real defects, how many did it find?" sum={`${found} found out of ${BAD.length} ${exam.badOnes}`} value={found / BAD.length} />
        </div>
      </div>
    </Board>
  );
};
