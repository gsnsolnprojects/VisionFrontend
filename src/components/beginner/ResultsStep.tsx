import React, { useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { OverlapHit } from "@/components/playground/TrainingTourVisuals";
import type { SampleModel } from "@/lib/api/samples";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, Pills, Remember, TryIt, WithPhotos } from "./lessonKit";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 9: precision, recall and mAP50, worked out on a tray of parts, then on GSN's real model */

/** Twelve parts, four of them cracked */
const CRACKED = [1, 4, 7, 10];
const PARTS = 12;
type ModelId = "balanced" | "careful" | "nervous";
const MODELS: { id: ModelId; label: string; marks: number[]; text: string }[] = [
  { id: "balanced", label: "Model A", marks: [1, 4, 7, 9], text: "A fair start: it found three of the four cracks and raised one false alarm." },
  { id: "careful", label: "Model B", marks: [1, 7], text: "It only speaks when it's sure. It's never wrong, but two cracked parts leave the factory." },
  { id: "nervous", label: "Model C", marks: [0, 1, 3, 4, 7, 8, 10, 11], text: "It finds every crack, but half of its alarms are false, so good parts are pulled out as well." },
];

const Part: React.FC<{ cracked: boolean; marked: boolean }> = ({ cracked, marked }) => {
  const good = cracked === marked;
  const word = cracked ? (marked ? "Found" : "Missed") : marked ? "False alarm" : "";
  return (
    <li className="text-center">
      <div className={cn("relative rounded-lg border-2 p-1.5", marked ? (cracked ? "border-[#22c55e]" : "border-[#f59e0b]") : cracked ? "border-dashed border-[#ef4444]" : "border-transparent")}>
        <svg viewBox="0 0 60 60" className="mx-auto h-auto w-full max-w-[4.5rem]" role="img" aria-label={`${cracked ? "Cracked" : "Good"} part, ${marked ? "marked" : "not marked"} by the model`}>
          <circle cx={30} cy={30} r={25} fill="var(--pg-part-c)" stroke="var(--pg-part-line-c)" strokeWidth={2} />
          <circle cx={30} cy={30} r={8} fill="var(--pg-ink-c)" />
          {cracked && <path d="M41 11 L36 18 L43 22 L38 30" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />}
        </svg>
      </div>
      <p className={cn("mt-1 h-4 text-[11px] font-semibold", !word ? "" : good ? "text-[#4ade80]" : cracked ? "text-[#fca5a5]" : "text-[#fbbf24]")}>{word}</p>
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

const Tray: React.FC = () => {
  const [id, setId] = useState<ModelId>("balanced");
  const [seen, setSeen] = useState<ModelId[]>(["balanced"]);
  const now = MODELS.find((m) => m.id === id)!;
  const found = now.marks.filter((i) => CRACKED.includes(i)).length;
  return (
    <Board className="space-y-5">
      <TryIt>Three models check the same twelve parts. Compare them.</TryIt>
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
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-4">
          {Array.from({ length: PARTS }, (_, i) => (
            <Part key={i} cracked={CRACKED.includes(i)} marked={now.marks.includes(i)} />
          ))}
        </ul>
        <div className="space-y-3">
          <p role="status" className="text-sm md:text-base">
            {now.text}
          </p>
          <Score name="Precision" ask="When it says defect, how often is it right?" sum={`${found} right out of ${now.marks.length} alarms`} value={found / now.marks.length} />
          <Score name="Recall" ask="Of all real defects, how many did it find?" sum={`${found} found out of ${CRACKED.length} cracked parts`} value={found / CRACKED.length} />
        </div>
      </div>
    </Board>
  );
};

const RealScores: React.FC<{ model: SampleModel }> = ({ model }) => (
  <dl className="grid gap-3 sm:grid-cols-3">
    {[
      { name: "Overall score (mAP50)", value: model.mAP50, text: "How well it finds defects and places its boxes." },
      { name: "Precision", value: model.precision, text: "When it says defect, how often it's right." },
      { name: "Recall", value: model.recall, text: "Of all real defects, how many it finds." },
    ].map(({ name, value, text }) => (
      <div key={name} className="rounded-xl border bg-card p-4">
        <dt className="text-sm font-medium text-foreground">{name}</dt>
        <dd className="mt-1 text-3xl font-bold tabular-nums text-foreground">{typeof value === "number" ? `${(Math.floor(value * 1000) / 10).toFixed(1)}%` : "–"}</dd>
        <dd className="mt-1 text-sm text-muted-foreground">{text}</dd>
      </div>
    ))}
  </dl>
);

/** The two mistakes and the score that watches each, before they're counted on the tray */
const MISTAKES = [
  { title: "A false alarm", text: "The model marks a good part. It gets thrown away for nothing.", score: "Precision", asks: "When it says defect, how often is it right?" },
  { title: "A missed defect", text: "The model stays quiet about a bad part. It gets sold.", score: "Recall", asks: "Of all real defects, how many did it find?" },
];

const TwoMistakes: React.FC = () => (
  <ul className="grid gap-3 sm:grid-cols-2">
    {MISTAKES.map((m) => (
      <li key={m.title} className="rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {m.title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
        <p className="mt-3 border-t pt-3 text-sm text-foreground">
          <span className="font-semibold">{m.score}</span> watches for this: {m.asks.charAt(0).toLowerCase() + m.asks.slice(1)}
        </p>
      </li>
    ))}
  </ul>
);

const LIES = [
  { title: "Tested on photos it learned from", text: "That's like marking an exam when the student already had the answers. Only unseen photos give an honest score." },
  { title: "Tested on only a few photos", text: "With five test photos, one lucky guess changes the score by 20%. More test photos make it steadier." },
  { title: "Tested on easy photos", text: "If every test photo was taken in perfect light, the score says nothing about a dusty, busy factory line." },
];

const HighScores: React.FC = () => (
  <ul className="grid gap-3 md:grid-cols-3">
    {LIES.map(({ title, text }) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {title}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ul>
);

export const ResultsStep: React.FC<TellingProps & { photos: LessonPhotos | null; model: SampleModel | null }> = ({ photos, model, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "Exam day",
      say: [
        "The training is over. Now we open the secret test photos and see what the model really learned.",
        "It can be wrong in two ways, and they are not the same. Each one has its own score. These scores are the metrics.",
      ],
      show: <TwoMistakes />,
      next: "How do we count that?",
    },
    {
      title: "You mark the exam",
      say: ["Three models took the same exam: twelve parts, four of them cracked. Which of the three would you hire for your factory?"],
      show: <Tray />,
      next: "Does the box have to fit exactly?",
    },
    {
      title: "Did it point at the right place?",
      say: [
        "Saying “there's a defect somewhere” isn't enough. The model also has to put its box on it.",
        "If its box and your label overlap by at least half, it counts as found. The one score that combines all of this is called mAP50.",
      ],
      show: (
        <WithPhotos photos={photos}>
          {(p) => (
            <Board>
              <div className="mx-auto max-w-lg">
                <OverlapHit example={{ datasetId: p.datasetId, fileId: p.examples[0].fileId, boxes: [p.examples[0].box], classNames: p.classNames }} />
              </div>
            </Board>
          )}
        </WithPhotos>
      ),
      next: model ? "Show me a real result" : "Can a high score be wrong?",
    },
    ...(model
      ? [
          {
            title: "A real report card",
            say: ["These are the scores of the model GSN trained on this dataset. You know enough now to read them yourself: how often is it right, and how much does it miss?"],
            show: <RealScores model={model} />,
            next: "Can a high score be wrong?",
          },
        ]
      : []),
    {
      title: "When a high score isn't true",
      say: ["Yes, it can. A student with 100% may simply have seen the exam before. A score is only as honest as the photos it was measured on, so watch out for these three."],
      show: (
        <div className="space-y-4">
          <HighScores />
          <Remember>low precision means good parts thrown away. Low recall means bad parts sold. Always look at both.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};

/** For the quick question: ten alarms, eight of them right */
export const EightOfTen: React.FC = () => (
  <ul className="grid max-w-md grid-cols-10 gap-1" aria-label="Ten alarms: eight are real defects, two are good parts">
    {Array.from({ length: 10 }, (_, i) => (
      <li key={i} className={cn("flex aspect-square items-center justify-center rounded-md text-white", i < 8 ? "bg-[#15803d]" : "bg-[#b45309]")}>
        {i < 8 ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
      </li>
    ))}
  </ul>
);
