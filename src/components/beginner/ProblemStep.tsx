import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowRight, Check, ChevronDown } from "lucide-react";
import { colorOf } from "@/components/playground/tourVisualHelpers";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, CloseUp, roomFor, Slide, TryIt, WithPhotos } from "./lessonKit";
import type { SampleStory } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 1 for a sample without a factory story of its own (products.ts): the defects, what a missed one costs, and why it's hard to catch them all by eye */

const describe = (story: SampleStory, name: string) => story.kinds[name.toLowerCase()] ?? "One of the things the model learns to find.";

/** A sample with a single kind of defect: three examples of it */
const OneKind: React.FC<{ photos: LessonPhotos; story: SampleStory }> = ({ photos, story }) => {
  const [kind] = photos.kinds;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid grid-cols-3 gap-0.5">
        {photos.examples.slice(0, 3).map(({ fileId, box }) => (
          <CloseUp key={fileId} datasetId={photos.datasetId} fileId={fileId} box={box} times={roomFor(box)} alt={`A real example: ${kind.name}`}>
            {({ W, H, line }) => <rect x={box.x * W} y={box.y * H} width={box.w * W} height={box.h * H} fill="none" stroke={colorOf(kind.c)} strokeWidth={line * 1.3} />}
          </CloseUp>
        ))}
      </div>
      <div className="p-3.5">
        <p className="flex items-center gap-1.5 font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />
          <span className="first-letter:uppercase">{kind.name}</span>
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">{describe(story, kind.name)}</p>
      </div>
    </div>
  );
};

const ManyKinds: React.FC<{ photos: LessonPhotos; story: SampleStory }> = ({ photos, story }) => (
  <ul className={cn("grid gap-4 sm:grid-cols-2", photos.kinds.length > 2 && "lg:grid-cols-3")}>
    {photos.kinds.map((k) => (
      <li key={k.c} className="overflow-hidden rounded-xl border bg-card">
        <CloseUp datasetId={photos.datasetId} fileId={k.fileId} box={k.box} times={roomFor(k.box)} alt={`A real example: ${k.name}`}>
          {({ W, H, line }) => (
            <rect
              x={k.box.x * W}
              y={k.box.y * H}
              width={k.box.w * W}
              height={k.box.h * H}
              fill="none"
              stroke={k.good ? "#22c55e" : colorOf(k.c)}
              strokeWidth={line * 1.3}
            />
          )}
        </CloseUp>
        <div className="p-3.5">
          <p className="flex items-center gap-1.5 font-semibold text-foreground first-letter:uppercase">
            {k.good ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />}
            <span className="first-letter:uppercase">{k.name}</span>
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">{describe(story, k.name)}</p>
        </div>
      </li>
    ))}
  </ul>
);

/** The kinds of thing the model learns to find, on real photos */
export const Kinds: React.FC<{ photos: LessonPhotos; story: SampleStory }> = ({ photos, story }) =>
  photos.kinds.length === 1 ? <OneKind photos={photos} story={story} /> : <ManyKinds photos={photos} story={story} />;

const Chain: React.FC<{ story: SampleStory }> = ({ story }) => {
  const still = !!useReducedMotion();
  return (
    <Board>
      <ol className="flex flex-col items-stretch gap-2 md:flex-row">
        {story.chain.map((text, i) => (
          <React.Fragment key={text}>
            {i > 0 && (
              <li aria-hidden="true" className="flex items-center justify-center text-pg-accent">
                <ChevronDown className="h-5 w-5 md:hidden" />
                <ArrowRight className="hidden h-5 w-5 md:block" />
              </li>
            )}
            <motion.li
              className="flex-1 rounded-xl border border-pg-line bg-pg-ink2 p-4"
              initial={still ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: still ? 0 : i * 0.5, duration: 0.4 }}
            >
              <span className="text-xs font-semibold text-pg-accent">{["In the factory", "In use", "In the end"][i]}</span>
              <span className="mt-1 block text-sm md:text-base">{text}</span>
            </motion.li>
          </React.Fragment>
        ))}
      </ol>
    </Board>
  );
};

/** One in this many parts is bad, in the example */
const ONE_BAD_IN = 200;

const LineSpeed: React.FC<{ story: SampleStory }> = ({ story }) => {
  const still = !!useReducedMotion();
  const [perMinute, setPerMinute] = useState(40);
  const seconds = 60 / perMinute;
  const perShift = perMinute * 60 * 8;
  const GAP = 80;
  return (
    <Board className="space-y-4">
      <TryIt>Speed up the line and watch how little time is left for each {story.part}.</TryIt>
      <svg viewBox="0 0 640 90" className="h-auto w-full" aria-hidden="true">
        <defs>
          <clipPath id="line-belt">
            <rect x={0} y={0} width={640} height={90} rx={8} />
          </clipPath>
        </defs>
        <rect x={0} y={58} width={640} height={10} rx={5} fill="rgb(var(--pg-line))" />
        <g clipPath="url(#line-belt)">
          {/* One full gap per part, so the belt really runs at the chosen speed */}
          <motion.g
            key={`${perMinute}-${still}`}
            initial={{ x: 0 }}
            animate={still ? { x: 0 } : { x: GAP }}
            transition={still ? undefined : { duration: seconds, ease: "linear", repeat: Infinity }}
          >
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={`translate(${(i - 1) * GAP + 20} 22)`}>
                <circle cx={18} cy={18} r={17} fill="var(--pg-part-c)" stroke="var(--pg-part-line-c)" strokeWidth={2} />
                <circle cx={18} cy={18} r={5} fill="var(--pg-ink-c)" />
              </g>
            ))}
          </motion.g>
        </g>
        <path d="M320 4 L300 56 L340 56 Z" fill="rgb(var(--pg-accent) / 0.18)" />
        <rect x={306} y={0} width={28} height={10} rx={3} fill="var(--pg-accent-c)" />
      </svg>
      <Slide label={`${story.parts[0].toUpperCase()}${story.parts.slice(1)} a minute`} min={10} max={240} step={10} value={perMinute} shown={String(perMinute)} onChange={setPerMinute} />
      <dl className="grid grid-cols-3 gap-2 text-center sm:gap-3">
        {[
          [`${seconds >= 1 ? seconds.toFixed(1) : seconds.toFixed(2)} s`, "to check each one"],
          [perShift.toLocaleString("en-IN"), "to check in 8 hours"],
          [Math.round(perShift / ONE_BAD_IN).toLocaleString("en-IN"), `bad ones, if 1 in ${ONE_BAD_IN} is bad`],
        ].map(([value, text]) => (
          <div key={text} className="flex flex-col-reverse justify-end rounded-xl border border-pg-line bg-pg-ink2 px-1.5 py-3">
            <dt className="text-xs text-pg-muted">{text}</dt>
            <dd className="text-lg font-bold tabular-nums text-pg-accent sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
    </Board>
  );
};

export const ProblemStep: React.FC<TellingProps & { photos: LessonPhotos | null; story: SampleStory }> = ({ photos, story, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: `Meet the ${story.part}`,
      say: [story.lead],
      show: <WithPhotos photos={photos}>{(p) => <Kinds photos={p} story={story} />}</WithPhotos>,
      next: "What happens if one gets through?",
    },
    {
      title: "What one missed defect does",
      more: ["errors"],
      say: ["A defect is cheap to fix inside the factory. Once it has left, it costs far more."],
      show: <Chain story={story} />,
      next: "Can't someone just stand there and check?",
    },
    {
      title: "Why not just look?",
      more: ["machine-vision"],
      say: [
        "People are good at spotting defects, but nobody can look closely at every part, all day, without getting tired. A camera and a trained machine check the last part just as carefully as the first.",
        "Someone has to teach that machine, and by the end of this journey that someone is you.",
      ],
      show: <LineSpeed story={story} />,
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
