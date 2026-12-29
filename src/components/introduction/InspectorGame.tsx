import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Flag, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * The student is the inspector. Real tablet strips pass by and they flag the ones with an
 * empty pocket. The answers come only at the end, so a miss is felt the way it is on a real line.
 */

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Pack {
  image: string;
  /** The empty pockets, as a percentage of the photo; none on a good pack */
  empty: Box[];
}

const src = (name: string) => `/playground/intro/line-${name}.jpg`;
const pocket = (left: number, top: number): Box => ({ left, top, width: 10.5, height: 18.5 });

const PACKS: Pack[] = [
  { image: src("good-1"), empty: [] },
  { image: src("good-2"), empty: [] },
  { image: src("bad-1"), empty: [pocket(57.8, 8.8)] },
  { image: src("good-3"), empty: [] },
  { image: src("bad-2"), empty: [pocket(14.6, 32.8), pocket(15.8, 55.5)] },
  { image: src("good-4"), empty: [] },
  { image: src("bad-3"), empty: [pocket(53, 25), pocket(66, 17), pocket(44.6, 56), pocket(57.4, 47.5), pocket(69.8, 39)] },
  { image: src("good-5"), empty: [] },
];
const BAD = PACKS.map((p, i) => (p.empty.length ? i : -1)).filter((i) => i >= 0);
const SECONDS_EACH = 1.5;

const EXAMPLES: { image: string; alt: string; good: boolean; text: string; empty: Box[] }[] = [
  { image: "/playground/intro/example-good.jpg", alt: "A tablet strip with every pocket full", good: true, text: "every pocket is full", empty: [] },
  {
    image: "/playground/intro/example-bad.jpg",
    alt: "A tablet strip with two empty pockets, marked",
    good: false,
    text: "two pockets are empty",
    empty: [pocket(71, 28), pocket(70.3, 52)],
  },
];

const StripPhoto: React.FC<{ image: string; alt: string; empty: Box[] }> = ({ image, alt, empty }) => (
  <div className="relative">
    <img src={image} alt={alt} className="aspect-video w-full object-cover" />
    {empty.map((b) => (
      <span
        key={`${b.left}-${b.top}`}
        aria-hidden="true"
        className="absolute rounded-sm border-2 border-[#ffd60a] shadow-[0_0_0_1px_#141414]"
        style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }}
      />
    ))}
  </div>
);

const resultLine = (caught: number, falseAlarms: number) => {
  const alarms = falseAlarms ? ` You also flagged ${falseAlarms} good ${falseAlarms === 1 ? "strip" : "strips"}.` : "";
  return `You caught ${caught} of ${BAD.length} bad strips.${alarms}`;
};

export const InspectorGame: React.FC = () => {
  const still = useReducedMotion();
  const [phase, setPhase] = useState<"ready" | "running" | "done">("ready");
  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const flagButton = useRef<HTMLButtonElement>(null);

  // Every photo is ready before the line starts
  useEffect(() => {
    PACKS.forEach((p) => {
      new Image().src = p.image;
    });
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setTimeout(() => {
      if (index === PACKS.length - 1) setPhase("done");
      else setIndex(index + 1);
    }, SECONDS_EACH * 1000);
    return () => clearTimeout(timer);
  }, [phase, index]);

  useEffect(() => {
    if (phase === "running") flagButton.current?.focus();
  }, [phase]);

  const start = () => {
    setFlagged(new Set());
    setIndex(0);
    setPhase("running");
  };

  if (phase === "ready") {
    return (
      <div className="rounded-2xl border bg-card p-5 md:p-6">
        <h2 className="font-semibold text-foreground">What to look for</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4">
          {EXAMPLES.map(({ image, alt, good, text, empty }) => (
            <figure key={image} className="min-w-0">
              <div className="overflow-hidden rounded-xl border">
                <StripPhoto image={image} alt={alt} empty={empty} />
              </div>
              <figcaption className="mt-2 flex items-start gap-1.5 text-sm">
                {good ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                )}
                <span>
                  <span className="font-semibold text-foreground">{good ? "Good" : "Bad"}</span>
                  <span className="text-muted-foreground"> · {text}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
          <p className="flex-1 basis-64 text-sm text-foreground">
            {PACKS.length} strips will go past, {SECONDS_EACH} seconds each. Press the <span className="rounded bg-destructive px-1.5 py-0.5 font-semibold text-destructive-foreground">red button</span>{" "}
            whenever you see an empty pocket.
          </p>
          <Button size="lg" className="w-full gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90 sm:w-auto" onClick={start}>
            <Play className="h-4 w-4" aria-hidden="true" />
            I&apos;m ready, start
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const caught = BAD.filter((i) => flagged.has(i)).length;
    // Every bad strip and every good one flagged by mistake, in the order they went past
    const shown = PACKS.map((_, i) => i).filter((i) => PACKS[i].empty.length > 0 || flagged.has(i));
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3" role="status">
          <p className="text-lg font-semibold text-foreground">{resultLine(caught, flagged.size - caught)}</p>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={start}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {shown.map((i) => {
            const count = PACKS[i].empty.length;
            const got = count > 0 && flagged.has(i);
            return (
              <li key={i} className="overflow-hidden rounded-xl border bg-card">
                <StripPhoto image={PACKS[i].image} alt={count ? "Tablet strip with its empty pockets marked" : "Good tablet strip, every pocket full"} empty={PACKS[i].empty} />
                <p className="flex items-center gap-1.5 px-3 py-2 text-sm">
                  {got ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <X className="h-4 w-4 text-destructive" aria-hidden="true" />}
                  <span className="font-medium text-foreground">{got ? "Caught" : count ? "Missed" : "Flagged by mistake"}</span>
                  <span className="text-muted-foreground">
                    · {count ? `${count} empty ${count === 1 ? "pocket" : "pockets"}` : "every pocket is full"}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 rounded-xl border border-pg-line bg-pg-ink p-5 text-pg-text">
          <p className="font-semibold">That was {PACKS.length} strips. Now imagine thousands, every day.</p>
          <p className="mt-1 text-sm text-pg-muted">
            Anyone gets tired and misses some. A camera with AI checks every strip the same way, from the first to the last.
            That&apos;s called <span className="font-semibold text-pg-accent">machine vision</span>. Next, let&apos;s see where it&apos;s used.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[min(42rem,max(18rem,calc((100vh-28rem)*16/9)))]">
      <div className="relative aspect-video overflow-hidden rounded-2xl border bg-pg-ink">
        <AnimatePresence initial={false}>
          <motion.img
            key={index}
            src={PACKS[index].image}
            alt={`Tablet strip ${index + 1}`}
            className="absolute inset-0 h-full w-full object-cover"
            initial={still ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={still ? { opacity: 0 } : { x: "-100%" }}
            transition={{ duration: still ? 0 : 0.3, ease: "easeOut" }}
          />
        </AnimatePresence>
        <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
          Strip {index + 1} of {PACKS.length}
        </span>
        {flagged.has(index) && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-destructive px-2 py-1 text-xs font-semibold text-destructive-foreground">
            <Flag className="h-3 w-3" aria-hidden="true" /> Flagged
          </span>
        )}
      </div>
      <div className="mt-4 flex justify-center">
        <Button
          ref={flagButton}
          size="lg"
          variant="destructive"
          className="w-full gap-2 sm:w-72"
          onClick={() => setFlagged((prev) => new Set(prev).add(index))}
        >
          <Flag className="h-4 w-4" aria-hidden="true" />
          Empty pocket!
        </Button>
      </div>
    </div>
  );
};
