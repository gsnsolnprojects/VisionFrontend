import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BrainCircuit, Footprints, Glasses, Layers, Repeat, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePhoto } from "@/components/playground/tourVisualHelpers";
import { BatchAnimation, EpochsChart, ModelSizeCompare, ResizedCrop } from "@/components/playground/TrainingTourVisuals";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, Pills, Remember, Slide, TryIt, viewAround, WithPhotos } from "./lessonKit";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 8: the parameters, one at a time, each with a small lab */

const Fact: React.FC<{ value: string; text: string }> = ({ value, text }) => (
  <p className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
    <span className="block text-2xl font-bold tabular-nums text-pg-accent">{value}</span>
    <span className="text-sm text-pg-muted">{text}</span>
  </p>
);

const EpochsLab: React.FC<{ photos: number }> = ({ photos }) => {
  const [epochs, setEpochs] = useState(50);
  const verdict = epochs < 25 ? "Probably too few: it may stop before it has learned enough." : epochs <= 120 ? "A sensible place to start." : "More time, and little extra. With few photos, it may begin to memorise them.";
  return (
    <>
      <Slide label="Epochs" min={5} max={200} step={5} value={epochs} shown={String(epochs)} onChange={setEpochs} />
      <Fact value={(epochs * photos).toLocaleString("en-IN")} text={`looks at a photo: ${epochs} passes over ${photos} training photos`} />
      <p role="status" className="text-sm">{verdict}</p>
    </>
  );
};

const BatchLab: React.FC<{ photos: number }> = ({ photos }) => {
  const SIZES = [1, 2, 4, 8, 16, 32];
  const [i, setI] = useState(3);
  const batch = SIZES[i];
  return (
    <>
      <Slide label="Photos in a batch" min={0} max={SIZES.length - 1} value={i} shown={String(batch)} onChange={setI} />
      <Fact value={Math.ceil(photos / batch).toLocaleString("en-IN")} text={`corrections in one pass over ${photos} training photos`} />
      <p role="status" className="text-sm">
        {batch <= 2
          ? "Very small: many jumpy corrections, because each one follows only a photo or two."
          : batch <= 16
            ? "Steady corrections, and the computer can hold it in memory."
            : "Very steady, but all these photos must fit in the computer's memory at once."}
      </p>
    </>
  );
};

const ImageSizeLab: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const [size, setSize] = useState(640);
  const example = photos.examples[0];
  const { photo, failed } = usePhoto(photos.datasetId, example.fileId, true);
  if (!photo) return <div className={cn("aspect-[4/3] rounded-xl bg-white/5", !failed && "animate-pulse")} />;
  const { box } = example;
  const view = viewAround(photo.w, photo.h, box, 2.8);
  // The defect's longer side once the photo is resized
  const pixels = Math.round((Math.max(box.w * photo.w, box.h * photo.h) * size) / photo.w);
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-pg-line bg-black" role="img" aria-label={`The defect at an image size of ${size} pixels`}>
        <ResizedCrop src={photo.src} W={photo.w} view={view} size={size} />
        <span
          aria-hidden="true"
          className="absolute border-2 border-dashed border-pg-accent"
          style={{
            left: `${((box.x * photo.w - view.x) / view.w) * 100}%`,
            top: `${((box.y * photo.h - view.y) / view.h) * 100}%`,
            width: `${((box.w * photo.w) / view.w) * 100}%`,
            height: `${((box.h * photo.h) / view.h) * 100}%`,
          }}
        />
      </div>
      <div className="space-y-3">
        <Slide label="Image size" min={64} max={1280} step={32} value={size} shown={`${size} px`} ends={["Quicker", "Sharper"]} onChange={setSize} />
        <Fact value={`${pixels} px`} text="is all the model gets of what's in the box" />
        <p role="status" className="text-sm">
          {pixels < 12 ? "Too small. Nobody could learn from this." : pixels < 28 ? "Only just visible. Small defects would be missed." : "Clear enough to learn from. Going bigger mostly costs time."}
        </p>
      </div>
    </div>
  );
};

const RATES = [
  { id: "small", label: "Too small", rate: 0.04 },
  { id: "right", label: "Just right", rate: 0.3 },
  { id: "big", label: "Too big", rate: 0.97 },
] as const;
const START = -0.92;

/** A real downhill walk on a valley shaped like x squared: each step is the rate times the slope */
const LearningRateLab: React.FC = () => {
  const still = !!useReducedMotion();
  const [id, setId] = useState<(typeof RATES)[number]["id"]>("right");
  const [path, setPath] = useState<number[]>([START]);
  const { rate } = RATES.find((r) => r.id === id)!;
  const u = path[path.length - 1];
  const steps = path.length - 1;
  const there = Math.abs(u) < 0.04;
  const X = (v: number) => 200 + v * 175;
  const Y = (v: number) => 24 + (1 - v * v) * 130;
  const valley = Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${X(-1 + i / 30)},${Y(-1 + i / 30)}`).join("");
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
      <svg viewBox="0 0 400 190" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label={`A ball in a valley after ${steps} steps`}>
        <path d={valley} fill="none" stroke="var(--pg-muted-c)" strokeWidth={3} />
        <text x={200} y={180} textAnchor="middle" fontSize={13} fill="var(--pg-muted-c)">
          the best answer
        </text>
        {path.slice(0, -1).map((v, i) => (
          <circle key={i} cx={X(v)} cy={Y(v)} r={3.5} fill="var(--pg-accent-c)" opacity={0.45} />
        ))}
        <motion.circle
          r={10}
          fill={there ? "#22c55e" : "var(--pg-accent-c)"}
          stroke="var(--pg-ink-c)"
          strokeWidth={2}
          initial={false}
          animate={{ cx: X(u), cy: Y(u) - 8 }}
          transition={{ duration: still ? 0 : 0.35 }}
        />
      </svg>
      <div className="space-y-3">
        <Pills
          label="Learning rate"
          options={RATES.map((r) => ({ id: r.id, label: r.label }))}
          value={id}
          onChange={(next) => {
            setId(next);
            setPath([START]);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button disabled={there || steps >= 12} className="bg-pg-accent text-pg-ink hover:bg-pg-accent/90" onClick={() => setPath((p) => [...p, p[p.length - 1] * (1 - 2 * rate)])}>
            Take a step
          </Button>
          <button type="button" onClick={() => setPath([START])} className="inline-flex items-center gap-1.5 rounded-lg border border-pg-line px-3 text-sm hover:border-pg-accent">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Again
          </button>
        </div>
        <p role="status" className="min-h-[2.5rem] text-sm">
          {there
            ? `At the bottom after ${steps} steps. This is the size you want.`
            : steps === 0
              ? "The ball is the model. Each step down is one correction."
              : id === "small"
                ? `${steps} ${steps === 1 ? "step" : "steps"}, and it has hardly moved. This would take forever.`
                : id === "big"
                  ? `${steps} ${steps === 1 ? "step" : "steps"}, and it keeps jumping over the best answer.`
                  : `${steps} ${steps === 1 ? "step" : "steps"}, and already much closer.`}
        </p>
      </div>
    </div>
  );
};

const PLAN = [
  { Icon: BrainCircuit, name: "Model size", like: "How big the student's brain is" },
  { Icon: Repeat, name: "Epochs", like: "How often it reads the book" },
  { Icon: Layers, name: "Batch size", like: "How many pages before it stops to correct itself" },
  { Icon: Glasses, name: "Image size", like: "How sharp its glasses are" },
  { Icon: Footprints, name: "Learning rate", like: "How big each correction is" },
];

const StudyPlan: React.FC = () => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
    {PLAN.map(({ Icon, name, like }) => (
      <li key={name} className="flex items-center gap-3 rounded-xl border bg-card p-4 lg:flex-col lg:items-start">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>
          <span className="block font-semibold text-foreground">{name}</span>
          <span className="block text-sm text-muted-foreground">{like}</span>
        </span>
      </li>
    ))}
  </ul>
);

export const SettingsStep: React.FC<TellingProps & { photos: LessonPhotos | null; trainPhotos: number }> = ({ photos, trainPhotos, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "Every student needs a study plan",
      say: [
        "How long should it study? How many pages at a time? Somebody has to decide that before the training starts, and that somebody is you. These choices are called parameters.",
        "There are five that matter. Don't learn them by heart: Vision-M starts you with good values. Knowing what each one does helps you when a result isn't good enough.",
      ],
      show: <StudyPlan />,
      next: "Start with the model size",
    },
    {
      title: "Model size: how big is its brain?",
      say: ["A bigger model can learn finer details. It also needs more time, in training and later on the line, where every part has to be checked in a moment."],
      show: (
        <Board>
          <div className="mx-auto max-w-xl">
            <ModelSizeCompare />
            <p className="mt-2 text-center text-xs text-pg-muted">The bars are an example. In Vision-M you choose between Nano and Small.</p>
          </div>
        </Board>
      ),
      next: "How often should it study?",
    },
    {
      title: "Epochs: how often does it read the book?",
      say: ["Read a book once and you forget most of it. Read it two hundred times and you know the sentences by heart, without understanding them. For a model that is called overfitting. The right number lies in between."],
      show: (
        <Board className="space-y-4">
          <TryIt>Move the slider and see what you ask of the model.</TryIt>
          <div className="grid gap-5 md:grid-cols-2 md:items-center">
            <EpochsChart />
            <div className="space-y-3">
              <EpochsLab photos={trainPhotos} />
            </div>
          </div>
        </Board>
      ),
      next: "How many photos at a time?",
    },
    {
      title: "Batch size: how many before it corrects itself?",
      say: ["Would you check your answers after every sum, or after a full page? The model looks at a small group of photos, a batch, and then corrects itself once."],
      show: (
        <Board className="space-y-4">
          <TryIt>Try a very small batch, then a very large one.</TryIt>
          <div className="grid gap-5 md:grid-cols-2 md:items-center">
            <BatchAnimation />
            <div className="space-y-3">
              <BatchLab photos={trainPhotos} />
            </div>
          </div>
        </Board>
      ),
      next: "How well can it see the photo?",
    },
    {
      title: "Image size: how sharp are its glasses?",
      say: ["Every photo is resized before the model sees it. Make it too small, and a tiny defect simply disappears, as if the student had forgotten the glasses at home."],
      show: (
        <Board className="space-y-4">
          <TryIt>Make the image smaller until you can&apos;t see the defect any more.</TryIt>
          <WithPhotos photos={photos}>{(p) => <ImageSizeLab photos={p} />}</WithPhotos>
        </Board>
      ),
      next: "One more: the learning rate",
    },
    {
      title: "Learning rate: how big is each correction?",
      say: ["Think of walking down into a valley in the fog. With tiny steps you never arrive. With huge jumps you leap over the bottom again and again. The model has the same problem on its way to the best answer."],
      show: (
        <div className="space-y-4">
          <Board className="space-y-4">
            <TryIt>Walk down with each step size.</TryIt>
            <LearningRateLab />
          </Board>
          <Remember>change one parameter at a time. If you change three at once, you can&apos;t tell which one helped.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
