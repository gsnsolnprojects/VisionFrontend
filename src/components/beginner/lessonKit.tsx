import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Box } from "@/components/playground/LabelledThumbnail";
import type { LessonPhotos } from "./lessonPhotos";
import { useKept } from "@/components/learning/learnState";
import { usePhoto } from "@/components/playground/tourVisualHelpers";
import { cn } from "@/lib/utils";

/** The pieces every Beginner lesson is made of */

/** The dark board the graphics are shown on */
export const Board: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn("overflow-hidden rounded-2xl border border-pg-line bg-pg-ink p-4 text-pg-text md:p-5", className)}>{children}</div>
);

/** For what needs the sample's photos: its place is kept while they load, and it says so if there are none */
export const WithPhotos: React.FC<{ photos: LessonPhotos | null; children: (photos: LessonPhotos) => React.ReactNode }> = ({ photos, children }) => {
  if (!photos) return <Board className="h-80 animate-pulse">{null}</Board>;
  if (!photos.examples.length) return <Board className="text-sm text-pg-muted">The photos couldn&apos;t be loaded. Check your internet and open this page again.</Board>;
  return <>{children(photos)}</>;
};

/** The one thing to take away from a lesson */
export const Remember: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="flex items-start gap-3 rounded-xl border border-ring/40 bg-secondary/60 p-4 text-sm text-foreground md:text-base">
    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
    <span>
      <span className="font-semibold">Remember: </span>
      {children}
    </span>
  </p>
);

/** Tells the student there's something to do here */
export const TryIt: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="flex flex-wrap items-center gap-2 text-sm text-pg-text">
    <span className="rounded-full bg-pg-accent px-2.5 py-0.5 text-xs font-semibold text-pg-ink">Try it</span>
    {children}
  </p>
);

/** Choices on the dark board, one picked at a time */
export function Pills<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string; seen?: boolean }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent",
            o.id === value ? "border-pg-accent bg-pg-accent text-pg-ink" : "border-pg-line text-pg-text hover:border-pg-accent"
          )}
        >
          {o.label}
          {o.seen && o.id !== value && <Check className="h-3.5 w-3.5 text-pg-accent" aria-label="Seen" />}
        </button>
      ))}
    </div>
  );
}

/** A slider on the dark board */
export const Slide: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** The value in words, shown at the right and read out */
  shown: string;
  ends?: [string, string];
  onChange: (value: number) => void;
}> = ({ label, value, min, max, step = 1, shown, ends, onChange }) => (
  <div>
    <label className="block">
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-pg-muted">{label}</span>
        <span className="text-base font-semibold tabular-nums text-pg-text">{shown}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full cursor-pointer"
        style={{ accentColor: "var(--pg-accent-c)" }}
      />
    </label>
    {ends && (
      <p className="flex justify-between text-xs text-pg-muted" aria-hidden="true">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </p>
    )}
  </div>
);

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** How much room to leave around a box: less when what's in it is already large in the photo */
export const roomFor = (box: Box) => (box.w * box.h > 0.03 || Math.max(box.w, box.h) > 0.3 ? 1.4 : 2.5);

/** A 4:3 view of the photo around a box, `times` its size and never beyond the photo */
export const viewAround = (W: number, H: number, box: Box, times: number): View => {
  let w = Math.min(W, Math.max(box.w * W * times, (box.h * H * times * 4) / 3, W * 0.07));
  let h = (w * 3) / 4;
  if (h > H) {
    h = H;
    w = Math.min(W, (h * 4) / 3);
  }
  const x = Math.min(Math.max((box.x + box.w / 2) * W - w / 2, 0), W - w);
  const y = Math.min(Math.max((box.y + box.h / 2) * H - h / 2, 0), H - h);
  return { x, y, w, h };
};

/**
 * A close-up from a real photo. `children` draws on it in the photo's own pixels; `line` is a good
 * line width for this zoom.
 */
export const CloseUp: React.FC<{
  datasetId: string;
  fileId: string;
  box: Box;
  times?: number;
  /** As if the camera was badly aimed: only half of what's in the box is in view */
  cutOff?: boolean;
  alt: string;
  imageStyle?: React.CSSProperties;
  className?: string;
  children?: (at: { W: number; H: number; view: View; line: number }) => React.ReactNode;
}> = ({ datasetId, fileId, box, times = 3, cutOff, alt, imageStyle, className, children }) => {
  const { photo, failed } = usePhoto(datasetId, fileId, true);
  if (!photo) {
    return (
      <div className={cn("flex aspect-[4/3] w-full items-center justify-center bg-white/5 text-xs text-pg-muted", !failed && "animate-pulse", className)}>
        {failed ? "Photo couldn't load" : ""}
      </div>
    );
  }
  const view = viewAround(photo.w, photo.h, box, times);
  if (cutOff) {
    const middle = (box.x + box.w / 2) * photo.w;
    view.x = middle + view.w <= photo.w ? middle : Math.max(0, middle - view.w);
  }
  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn("block aspect-[4/3] w-full bg-black", className)}
      role="img"
      aria-label={alt}
    >
      <image href={photo.src} width={photo.w} height={photo.h} style={imageStyle} />
      {children?.({ W: photo.w, H: photo.h, view, line: view.w / 90 })}
    </svg>
  );
};

export interface Question {
  ask: string;
  options: { text: string; right?: boolean; why: string }[];
}

/** A question at the end of a lesson. A wrong pick explains itself and can be tried again. */
export const QuickQuestion: React.FC<{
  question: Question;
  number?: string;
  visual?: React.ReactNode;
  /** `firstTry`: without a wrong pick before */
  onSolved: (firstTry: boolean) => void;
  /** Shown under the answer once it's right */
  children?: React.ReactNode;
}> = ({ question, number, visual, onSolved, children }) => {
  const [tried, setTried] = useState<number[]>([]);
  const feedback = useRef<HTMLDivElement>(null);
  const last = tried[tried.length - 1];
  const solved = last !== undefined && !!question.options[last].right;

  useEffect(() => {
    if (tried.length) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [tried]);

  const pick = (i: number) => {
    setTried((prev) => [...prev, i]);
    if (question.options[i].right) onSolved(!tried.length);
  };

  return (
    <section className="rounded-2xl border bg-background/40 p-4 md:p-5" aria-label="Quick question">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Quick question{number && ` ${number}`}</p>
      <h3 className="mt-1 text-lg font-semibold text-foreground">{question.ask}</h3>
      {visual && <div className="mt-3">{visual}</div>}
      <div className="mt-3 grid gap-2">
        {question.options.map((o, i) => {
          const wasTried = tried.includes(i);
          const right = wasTried && !!o.right;
          return (
            <button
              key={o.text}
              type="button"
              disabled={solved || wasTried}
              onClick={() => pick(i)}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-card p-3.5 text-left text-sm text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base",
                !solved && !wasTried && "hover:border-ring",
                right && "border-success bg-success/10",
                wasTried && !right && "border-destructive/60 bg-destructive/10",
                solved && !right && "opacity-60"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  right && "border-success bg-success text-white",
                  wasTried && !right && "border-destructive text-destructive"
                )}
              >
                {right ? <Check className="h-3.5 w-3.5" aria-label="Right" /> : wasTried ? <X className="h-3.5 w-3.5" aria-label="Not this one" /> : "ABCD"[i]}
              </span>
              {o.text}
            </button>
          );
        })}
      </div>
      <div ref={feedback} role="status" className="scroll-mb-24">
        {last !== undefined && (
          <p className={cn("mt-3 rounded-xl border p-3.5 text-sm text-foreground", solved ? "border-success bg-success/10" : "border-destructive/60 bg-destructive/10")}>
            <span className="font-semibold">{solved ? "That's right." : "Not quite."}</span> {question.options[last].why} {!solved && "Try again."}
          </p>
        )}
        {solved && children}
      </div>
    </section>
  );
};

/** Several questions, one after the other. The lesson is solved with the last one. */
export const QuickQuestions: React.FC<{ questions: Question[]; onSolved: () => void }> = ({ questions, onSolved }) => {
  const [at, setAt] = useKept(`${questions[0].ask} at`, 0);
  const [firstTries, setFirstTries] = useKept(`${questions[0].ask} first tries`, 0);
  const top = useRef<HTMLDivElement>(null);
  const isLast = at === questions.length - 1;

  const next = (i: number) => {
    setAt(i);
    if (i === 0) setFirstTries(0);
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div ref={top} tabIndex={-1} className="scroll-mt-20 space-y-3 focus:outline-none">
      <div className="flex gap-1.5" aria-hidden="true">
        {questions.map((q, i) => (
          <span key={q.ask} className={cn("h-1.5 flex-1 rounded-full", i < at ? "bg-success" : i === at ? "bg-pg-ink" : "bg-muted")} />
        ))}
      </div>
      <QuickQuestion
        key={at}
        question={questions[at]}
        number={`${at + 1} of ${questions.length}`}
        onSolved={(firstTry) => {
          if (firstTry) setFirstTries((n) => n + 1);
          if (isLast) onSolved();
        }}
      >
        {isLast ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-foreground">
              {firstTries === questions.length ? "All" : firstTries} of {questions.length} right on the first try.
            </p>
            <Button variant="outline" onClick={() => next(0)}>
              Go through them again
            </Button>
          </div>
        ) : (
          <Button className="mt-3 gap-1.5" onClick={() => next(at + 1)}>
            Next question <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </QuickQuestion>
    </div>
  );
};
