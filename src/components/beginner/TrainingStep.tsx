import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Box } from "@/components/playground/LabelledThumbnail";
import { TrainingStages } from "@/components/playground/TrainingTourVisuals";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, CloseUp, Remember, Slide, TryIt, WithPhotos } from "./lessonKit";
import { Talk, type Scene, type TellingProps } from "./Talk";
import { runFor, type TrainingRun } from "./trainingRuns";

/** Lesson 7: how a model corrects itself, the stages of a training, and a real one replayed */

const PASSES = 6;
/** How far off the guess is after each pass; 1 is where it starts */
const OFF = [1, 0.62, 0.38, 0.21, 0.1, 0.04, 0.01];
const SAYS = [
  "It can see, but nobody has shown it this defect before. Its first guess is far off.",
  "It saw how wrong it was and corrected itself a little.",
  "Closer. Every look at the photo corrects it a bit more.",
  "Now it's touching the right spot.",
  "Nearly there. The corrections get smaller as it improves.",
  "Almost a perfect fit.",
  "It has learned this one. Now imagine the same for hundreds of photos at once.",
];

const GuessLoop: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const still = !!useReducedMotion();
  const [pass, setPass] = useState(0);
  const example = photos.examples[0];
  const { box } = example;
  const off = OFF[pass];
  // Starts beside the defect and the wrong size, and closes in
  const side = box.x > 0.5 ? -1 : 1;
  const w = box.w * (1 + off * 0.3);
  const h = box.h * (1 - off * 0.35);
  const guess: Box = { ...box, x: box.x + side * off * box.w * 1.05 - (side < 0 ? off * box.w * 0.3 : 0), y: box.y + off * box.h * 0.75, w, h };
  const mistake = Math.round(off * 100);
  return (
    <Board className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-center">
      <div className="relative overflow-hidden rounded-xl border border-pg-line">
        <CloseUp datasetId={photos.datasetId} fileId={example.fileId} box={box} times={4} alt="The label on a real photo, and the model's guess moving towards it">
          {({ W, H, line }) => (
            <>
              <rect x={box.x * W} y={box.y * H} width={box.w * W} height={box.h * H} fill="none" stroke="#22c55e" strokeWidth={line * 1.3} strokeDasharray={`${line * 4} ${line * 2.5}`} />
              <motion.rect
                initial={false}
                animate={{ x: guess.x * W, y: guess.y * H, width: guess.w * W, height: guess.h * H }}
                transition={{ duration: still ? 0 : 0.6, ease: "easeInOut" }}
                fill="rgba(245,158,11,0.15)"
                stroke="#f59e0b"
                strokeWidth={line * 1.4}
              />
            </>
          )}
        </CloseUp>
        <p className="flex flex-wrap gap-x-4 gap-y-1 bg-pg-ink2 px-3 py-2 text-xs text-pg-text">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border-2 border-dashed border-[#22c55e]" /> The label
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 border-2 border-[#f59e0b]" /> The model&apos;s guess
          </span>
          <span className="ml-auto text-pg-muted">Example</span>
        </p>
      </div>
      <div className="space-y-4">
        <TryIt>Show the model this photo again and again.</TryIt>
        <div>
          <p className="flex justify-between text-sm">
            <span className="text-pg-muted">How wrong it is</span>
            <span className="font-semibold tabular-nums">{mistake}%</span>
          </p>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[#f59e0b] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${mistake}%` }} />
          </div>
        </div>
        <p role="status" className="min-h-[3.5rem] text-sm md:text-base">
          <span className="font-semibold text-pg-accent">{pass === 0 ? "First guess." : `Look ${pass}.`}</span> {SAYS[pass]}
        </p>
        <Button className="gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90" onClick={() => setPass((p) => (p === PASSES ? 0 : p + 1))}>
          {pass === PASSES ? (
            <>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
            </>
          ) : (
            "Show it the photo again"
          )}
        </Button>
      </div>
    </Board>
  );
};

const W = 460;
const H = 200;
const LEFT = 54;
const RIGHT = 12;
const TOP = 18;
const BOTTOM = 32;

/** Lines over the epochs, drawn up to the one being shown */
const Curves: React.FC<{ lines: { values: number[]; color: string; dashed?: boolean }[]; max: number; at: number; ticks: number[]; format: (v: number) => string; label: string }> = ({
  lines,
  max,
  at,
  ticks,
  format,
  label,
}) => {
  const n = lines[0].values.length;
  const x = (i: number) => LEFT + (i / (n - 1)) * (W - LEFT - RIGHT);
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={label}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} stroke="rgb(var(--pg-line) / 0.7)" strokeWidth={1} />
          <text x={LEFT - 6} y={y(v) + 4} textAnchor="end" className="text-[21px] sm:text-[12px]" fill="var(--pg-muted-c)">
            {format(v)}
          </text>
        </g>
      ))}
      {[1, Math.round(n / 2), n].map((e) => (
        <text key={e} x={x(e - 1)} y={H - 6} textAnchor={e === 1 ? "start" : e === n ? "end" : "middle"} className="text-[21px] sm:text-[12px]" fill="var(--pg-muted-c)">
          {e === 1 ? "Epoch 1" : e}
        </text>
      ))}
      <line x1={x(at)} x2={x(at)} y1={TOP} y2={H - BOTTOM} stroke="var(--pg-text-c)" strokeOpacity={0.4} strokeWidth={1} />
      {lines.map((l) => (
        <g key={l.color}>
          <path d={l.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("")} fill="none" stroke={l.color} strokeOpacity={0.18} strokeWidth={2} />
          <path
            d={l.values.slice(0, at + 1).map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("")}
            fill="none"
            stroke={l.color}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeDasharray={l.dashed ? "6 4" : undefined}
          />
          <circle cx={x(at)} cy={y(l.values[at])} r={4.5} fill={l.color} stroke="var(--pg-ink-c)" strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
};

/** What the student is looking at, worked out from the numbers at that epoch */
const comment = (run: TrainingRun, at: number) => {
  const last = run.score.length - 1;
  const score = run.score[at];
  const end = run.score[last];
  if (at === 0) return "The first pass. The model makes big mistakes and its score is low.";
  if (at === last) return `Done after ${run.minutes} minutes. Vision-M keeps the best version, not simply the last one.`;
  if (score < end * 0.85) return "It's learning quickly now: the mistakes drop and the score climbs.";
  if (at < last * 0.6) return "The big steps are behind it. From here it polishes the details.";
  return "The lines are almost flat. More passes add very little.";
};

const RealTraining: React.FC<{ project: string }> = ({ project }) => {
  const still = !!useReducedMotion();
  const { run, own } = runFor(project);
  const last = run.score.length - 1;
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setAt((a) => Math.min(a + 1, last)), still ? 400 : 6000 / last);
    return () => window.clearInterval(timer);
  }, [playing, last, still]);
  useEffect(() => {
    if (at === last) setPlaying(false);
  }, [at, last]);

  const maxLoss = Math.ceil(Math.max(...run.train, ...run.val));
  return (
    <Board className="space-y-4">
      <TryIt>Press play, or drag to any epoch.</TryIt>
      <div className="flex items-center gap-4">
        <Button
          className="shrink-0 gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90"
          onClick={() => {
            if (at === last) setAt(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {playing ? "Pause" : "Play"}
        </Button>
        <div className="flex-1">
          <Slide
            label="Epoch"
            min={1}
            max={last + 1}
            value={at + 1}
            shown={`${at + 1} of ${last + 1}`}
            onChange={(v) => {
              setPlaying(false);
              setAt(v - 1);
            }}
          />
        </div>
      </div>
      <p className="min-h-[3rem] text-sm md:text-base">{comment(run, at)}</p>
      <div className="grid gap-5 lg:grid-cols-2">
        <figure className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
          <figcaption className="flex items-baseline justify-between gap-2 text-sm">
            <span>
              <span className="font-semibold">Mistakes</span> <span className="text-pg-muted">(loss), lower is better</span>
            </span>
          </figcaption>
          <Curves
            lines={[
              { values: run.train, color: "var(--pg-accent-c)" },
              { values: run.val, color: "var(--pg-second-c)", dashed: true },
            ]}
            max={maxLoss}
            at={at}
            ticks={[0, Math.round(maxLoss / 2), maxLoss]}
            format={String}
            label={`Mistakes at epoch ${at + 1}: ${run.train[at]} on training photos, ${run.val[at]} on validation photos`}
          />
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-pg-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-5 bg-pg-accent" /> Training photos <b className="tabular-nums text-pg-text">{run.train[at].toFixed(1)}</b>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 border-t-2 border-dashed" style={{ borderColor: "var(--pg-second-c)" }} /> Validation photos <b className="tabular-nums text-pg-text">{run.val[at].toFixed(1)}</b>
            </span>
          </p>
        </figure>
        <figure className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
          <figcaption className="flex items-baseline justify-between gap-2 text-sm">
            <span>
              <span className="font-semibold">Score</span> <span className="text-pg-muted">(mAP50), higher is better</span>
            </span>
            <span className="text-lg font-bold tabular-nums text-pg-accent">{Math.round(run.score[at] * 100)}%</span>
          </figcaption>
          <Curves
            lines={[{ values: run.score, color: "var(--pg-accent-c)" }]}
            max={1}
            at={at}
            ticks={[0, 0.5, 1]}
            format={(v) => `${v * 100}%`}
            label={`Score at epoch ${at + 1}: ${Math.round(run.score[at] * 100)} percent on validation photos`}
          />
          <p className="mt-1 text-xs text-pg-muted">Measured on the validation photos, which it never learns from.</p>
        </figure>
      </div>
      <p className="text-xs text-pg-muted">
        {own ? "Real numbers from GSN's own training on this sample." : "Real numbers from a training GSN ran on nails."}
      </p>
    </Board>
  );
};

export const TrainingStep: React.FC<TellingProps & { photos: LessonPhotos | null; project: string }> = ({ photos, project, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "Guess, check, correct",
      more: ["training"],
      say: [
        "The images are ready and marked. Now the student sits down to study. Our student is the pre-trained model: it can already see, but it doesn't know our defects yet.",
        "It learns the way you learned to throw a ball. Try, see how far off you were, adjust, and try again.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <GuessLoop photos={p} />}</WithPhotos>,
      next: "What happens in a real training?",
    },
    {
      title: "Four stages, all by itself",
      more: ["training"],
      say: ["When you press Start, the computer goes through four stages. You don't have to do anything, but it's good to know what it's busy with."],
      show: (
        <Board>
          <div className="mx-auto max-w-2xl">
            <TrainingStages />
          </div>
        </Board>
      ),
      next: "Show me a real one",
    },
    {
      title: "Watch a real training",
      more: ["epochs", "loss"],
      say: [
        "Reading the whole book once is called an epoch: one pass over all the training photos. After every epoch the model takes a practice test on the validation photos.",
        "Watch two things. The mistakes should go down, and the score should go up.",
      ],
      show: (
        <div className="space-y-4">
          <RealTraining project={project} />
          <Remember>training is only guessing and correcting, thousands of times. When the mistakes stop falling, it has learned what it can from these photos.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
