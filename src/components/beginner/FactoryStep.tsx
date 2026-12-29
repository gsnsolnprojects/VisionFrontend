import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Camera, Check, Cpu, GitBranch, Pause, Play, SkipForward, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Board, Remember, TryIt } from "./lessonKit";
import { LineVideo } from "./LineVideo";
import type { Product } from "./products";
import { JOURNEY } from "./steps";
import type { SampleStory } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 11: a finished model on the line, and why its work never quite ends */

type Verdict = "good" | "bad" | "unsure";
/** The parts that come along, over and over */
const LINE: { verdict: Verdict; sure: number }[] = [
  { verdict: "good", sure: 0 },
  { verdict: "bad", sure: 94 },
  { verdict: "good", sure: 0 },
  { verdict: "unsure", sure: 38 },
];
const STAGE_MS = 1700;

/** Where the part is at each stage */
const PLACE = (stage: number, verdict: Verdict) =>
  stage === 0 ? { x: 130, y: 118 } : stage < 3 ? { x: 290, y: 118 } : verdict === "good" ? { x: 540, y: 118 } : verdict === "bad" ? { x: 430, y: 218 } : { x: 540, y: 218 };

const Conveyor: React.FC<{ story: SampleStory }> = ({ story }) => {
  const still = !!useReducedMotion();
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(!still);
  const stage = tick % 4;
  const part = LINE[Math.floor(tick / 4) % LINE.length];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setTick((t) => t + 1), STAGE_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const at = PLACE(stage, part.verdict);
  const color = part.verdict === "good" ? "#22c55e" : part.verdict === "bad" ? "#ef4444" : "#f59e0b";
  const said = part.verdict === "good" ? "Nothing found" : part.verdict === "bad" ? `Defect, ${part.sure}% sure` : `Defect? Only ${part.sure}% sure`;
  const STAGES = [
    { Icon: Camera, title: "Photo", text: story.camera },
    { Icon: Cpu, title: "Model", text: "The trained model looks at the photo and marks what it finds." },
    { Icon: GitBranch, title: "Decision", text: part.verdict === "good" ? "Nothing was found, so the part passes." : part.verdict === "bad" ? "It's sure this is a defect, so the part is rejected." : "It isn't sure enough to decide alone, so it asks a person." },
    { Icon: Truck, title: "Action", text: part.verdict === "good" ? "The part moves on to be packed." : part.verdict === "bad" ? story.reject : "A person takes a look and decides. That photo can teach the next model." },
  ];
  return (
    <Board className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TryIt>Follow four parts down the line.</TryIt>
        <div className="flex gap-2">
          <Button size="sm" className="gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {playing ? "Pause" : "Play"}
          </Button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setTick((t) => t + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-pg-line px-3 text-sm hover:border-pg-accent"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" /> Next step
          </button>
        </div>
      </div>
      <svg viewBox="60 0 540 262" className="h-auto w-full rounded-xl bg-pg-ink2" role="img" aria-label="A factory line: a camera takes a photo of each part, and good, bad and doubtful parts go different ways">
        <rect x={60} y={140} width={540} height={12} fill="rgb(var(--pg-line))" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={80 + i * 40} cy={146} r={3.5} fill="var(--pg-ink-c)" />
        ))}
        <rect x={266} y={8} width={48} height={26} rx={6} fill="var(--pg-accent-c)" />
        <circle cx={290} cy={36} r={8} fill="var(--pg-ink-c)" stroke="var(--pg-accent-c)" strokeWidth={3} />
        <path d="M284 44 L250 140 L330 140 L296 44 Z" fill="var(--pg-accent-c)" opacity={stage === 1 ? 0.3 : 0.08} />
        <text x={540} y={92} textAnchor="middle" className="text-[21px] sm:text-[15px]" fill="var(--pg-muted-c)">
          Passed
        </text>
        {(
          [
            [430, "Rejected", "#ef4444"],
            [540, "A person", "#f59e0b"],
          ] as const
        ).map(([x, text, stroke]) => (
          <g key={text}>
            <path d={`M${x - 40} 190 V238 H${x + 40} V190`} fill="none" stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
            <text x={x} y={257} textAnchor="middle" className="text-[21px] sm:text-[15px]" fill="var(--pg-muted-c)">
              {text}
            </text>
          </g>
        ))}
        <motion.g key={Math.floor(tick / 4)} initial={still ? false : { x: 70, y: 118 }} animate={at} transition={{ duration: still ? 0 : 0.8, ease: "easeInOut" }}>
          <circle r={21} fill="var(--pg-part-c)" stroke="var(--pg-part-line-c)" strokeWidth={2} />
          <circle r={6} fill="var(--pg-ink-c)" />
          {part.verdict !== "good" && (
            <path d="M8 -17 L4 -11 L10 -7 L6 0" fill="none" stroke="#fff" strokeWidth={part.verdict === "bad" ? 2.6 : 1.3} strokeLinecap="round" strokeLinejoin="round" />
          )}
          {stage >= 1 && part.verdict !== "good" && <rect x={0} y={-21} width={15} height={24} fill="none" stroke={color} strokeWidth={2.2} />}
        </motion.g>
        {stage >= 1 && (
          <g>
            <rect x={340} y={30} width={250} height={36} rx={18} fill={color} />
            <text x={465} y={55} textAnchor="middle" fontSize={20} fontWeight={700} fill="#111">
              {said}
            </text>
          </g>
        )}
      </svg>
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {STAGES.map(({ Icon, title }, i) => (
          <li key={title} aria-current={i === stage ? "step" : undefined} className={cn("flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-xs font-semibold sm:text-sm", i === stage ? "border-pg-accent bg-pg-accent text-pg-ink" : "border-pg-line text-pg-muted")}>
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {title}
          </li>
        ))}
      </ol>
      <p className="min-h-[3rem] text-sm md:text-base">{STAGES[stage].text}</p>
    </Board>
  );
};

const LOOP = [
  { title: "Things change", text: "A new supplier, a new lamp, a dusty lens or a new kind of defect. The model never saw any of it in training." },
  { title: "Collect the hard ones", text: "Keep the photos where the model was unsure or wrong. They teach it the most." },
  { title: "Label and train again", text: "Add them to the dataset and train a new version." },
  { title: "Compare, then switch", text: "Test the old and the new model on the same photos. Use the new one only if it's better." },
];

const NeverDone: React.FC = () => (
  <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {LOOP.map(({ title, text }, i) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pg-ink text-sm font-bold text-pg-accent">{i + 1}</span>
        <p className="mt-3 font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ol>
);

const YOU_KNOW = [
  "What to collect, and what makes a photo good",
  "How to mark a defect, and make a few photos go further",
  "How a model learns, and the five parameters",
  "Precision, recall, mAP50 and confidence",
  "What happens on the line, and what to do when it changes",
];

const WholeJourney: React.FC = () => (
  <Board>
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {JOURNEY.map(({ Icon, name }, i) => (
        <li key={name} className="rounded-xl border border-pg-accent/50 bg-pg-accent/10 p-3.5">
          <p className="flex items-center justify-between">
            <Icon className="h-6 w-6 text-pg-accent" aria-hidden="true" />
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pg-accent text-pg-ink">
              <Check className="h-3.5 w-3.5" aria-label="Learned" />
            </span>
          </p>
          <p className="mt-2 font-semibold">{name}</p>
          <p className="mt-0.5 text-sm text-pg-muted">{YOU_KNOW[i]}</p>
        </li>
      ))}
    </ol>
  </Board>
);

export const FactoryStep: React.FC<TellingProps & { story: SampleStory; product: Product | null }> = ({ story, product, ...telling }) => {
  const scenes: Scene[] = [
    ...(product
      ? ([
          {
            title: "Back to our factory",
            more: ["inspection-line"],
            say: [
              "Remember this line from the first lesson? Back then we asked how the machine knows what a defect is. Now you know: somebody collected images, marked them, trained a model and checked its scores.",
              "That trained model is now the brain of the line.",
            ],
            show: <LineVideo name={`line-${product.line}`} alt={product.caught.alt} speed={0.8} />,
            next: "What happens to each part, step by step?",
          },
        ] as Scene[])
      : []),
    {
      title: "A model at work",
      more: ["inspection-line"],
      say: ["A camera takes the photo, the model decides, and a machine or a person acts on it. Watch closely for the part it isn't sure about."],
      show: <Conveyor story={story} />,
      next: "So is the work done now?",
    },
    {
      title: "A model is never finished",
      more: ["model-drift"],
      say: ["Not quite. Even a good student has to learn something new when the world changes. A model knows only what its photos showed it, so when the factory changes, it has to learn again."],
      show: <NeverDone />,
      next: "What have I learned?",
    },
    {
      title: "Look how far you've come",
      say: [
        "When you started, a machine that can see was a mystery. Now you can explain every part of it, from the first image to the factory line.",
        "The final test comes next. After that, in Moderate, you do all of this yourself with real photos and a real training.",
      ],
      show: (
        <div className="space-y-4">
          <WholeJourney />
          <Remember>the machine doesn&apos;t replace the inspector. It checks every part, and leaves the hard decisions to people.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
