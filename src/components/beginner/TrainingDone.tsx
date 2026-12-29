import React, { useEffect, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, BrainCircuit, Check, Eye, GraduationCap, Images, Loader2, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import { Board } from "./lessonKit";
import type { SampleStory } from "./stories";
import type { TrainingRun } from "./trainingRuns";

/** The end of the training: the last epochs run, then it's done and the trained model is there */
export const TrainingDone: React.FC<{ run: TrainingRun | null; story: SampleStory }> = ({ run, story }) => {
  const still = !!useReducedMotion();
  const total = run?.score.length ?? 50;
  const [epoch, setEpoch] = useState(still ? total : 0);
  const done = epoch >= total;
  const learned = Object.keys(story.kinds);

  useEffect(() => {
    if (still) {
      setEpoch(total);
      return;
    }
    const playing = animate(0, total, { duration: 2.6, delay: 0.4, ease: "easeInOut", onUpdate: (v) => setEpoch(Math.round(v)) });
    return () => playing.stop();
  }, [still, total]);

  return (
    <Board className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p role="status" className={cn("flex items-center gap-2.5 text-lg font-bold md:text-xl", done && "text-green-300")}>
            {done ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-success text-white">
                <Check className="h-5 w-5" aria-hidden="true" />
              </span>
            ) : (
              <Loader2 className="h-6 w-6 animate-spin text-pg-accent" aria-hidden="true" />
            )}
            {done ? "Training complete" : "Training the model..."}
          </p>
          <p className="text-sm tabular-nums text-pg-muted" aria-hidden="true">
            Epoch {epoch} of {total}
          </p>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className={cn("h-full rounded-full", done ? "bg-success" : "bg-pg-accent")} style={{ width: `${(epoch / total) * 100}%` }} />
        </div>
        {run && (
          <p className="mt-2 text-sm text-pg-muted">
            GSN&apos;s own training on this sample: {total} epochs, about {run.minutes} minutes.
          </p>
        )}
      </div>

      <div className={cn("grid items-stretch gap-3 transition-opacity duration-500 motion-reduce:transition-none md:grid-cols-[1fr_auto_1fr]", !done && "opacity-30")}>
        <div className="rounded-xl border border-pg-line bg-pg-ink2 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-pg-muted">Before the training</p>
          <p className="mt-2 flex items-center gap-2 font-semibold">
            <Eye className="h-5 w-5 text-pg-muted" aria-hidden="true" /> A pre-trained model
          </p>
          <p className="mt-1 text-sm text-pg-muted">It could already see, but nobody had shown it your {story.parts}.</p>
        </div>
        <span className="flex items-center justify-center text-pg-accent" aria-hidden="true">
          <ArrowRight className="hidden h-6 w-6 md:block" />
          <ArrowDown className="h-6 w-6 md:hidden" />
        </span>
        <div className={cn("rounded-xl border-2 p-4 transition-colors duration-500", done ? "border-pg-accent bg-pg-accent/10" : "border-pg-line bg-pg-ink2")}>
          <p className="text-xs font-semibold uppercase tracking-wide text-pg-accent">Now you have</p>
          <p className="mt-2 flex items-center gap-2 font-semibold">
            <BrainCircuit className="h-5 w-5 text-pg-accent" aria-hidden="true" /> Your trained model
          </p>
          <p className="mt-1 text-sm text-pg-muted">
            {learned.length ? "It has studied your labelled photos and learned to recognise:" : `It has studied your labelled photos and learned what to look for on each ${story.part}.`}
          </p>
          {learned.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {learned.map((k) => (
                <li key={k} className="rounded-full border border-pg-line bg-pg-ink px-2.5 py-0.5 text-xs font-medium first-letter:uppercase">
                  {k}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Board>
  );
};

/** How a trained model is checked, before any score is named */
export const ExamPlan: React.FC<{ part: string }> = ({ part }) => (
  <ol className="grid gap-3 md:grid-cols-3">
    {[
      { Icon: Images, title: "Show it new photos", text: `We take out the test photos we hid at the start. The model has never seen any of these ${part} photos.` },
      { Icon: GraduationCap, title: "Let it answer alone", text: "It draws its boxes with no help. The right answers stay hidden from it." },
      { Icon: Scale, title: "Compare and count", text: "We lay its boxes next to our own labels, and count what it got right and what it got wrong." },
    ].map(({ Icon, title, text }, i) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-semibold text-foreground">
            {i + 1}. {title}
          </span>
        </span>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ol>
);
