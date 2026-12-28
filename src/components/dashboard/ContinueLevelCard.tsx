import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BEGINNER, levelName, missionLabel, type LevelProgress } from "@/lib/api/levels";
import { fadeInUpVariants } from "@/utils/animations";
import { cn } from "@/lib/utils";
import type { Mission, MissionMode } from "./IndustryPicker";

/**
 * Top of the Playground overview: the unfinished level the student touched last: what they did
 * before, what's on now with "Continue", and what comes after. Hidden when there is none.
 */

const STEP_NAMES: Record<string, string> = {
  problem: "The problem",
  machine: "The idea",
  examples: "Why photos",
  dataset: "Good photos",
  labelling: "Labelling",
  variations: "More photos",
  practice: "Warm-up",
  training: "Training",
  settings: "Settings",
  results: "Results",
  confidence: "Confidence",
  factory: "In the factory",
  assessment: "Final test",
  upload: "Upload",
  label: "Label",
  train: "Train",
  test: "Test",
  report: "Report",
};

/** What the student did, in a line */
const STEP_DONE: Record<string, string> = {
  problem: "You saw what can go wrong with a part, and what one missed defect does.",
  machine: "You saw how a machine is taught, from the first photo to the factory line.",
  examples: "You found out why a computer learns from examples, and what a dataset is.",
  dataset: "You learned what makes a good photo, and why photos are split into groups.",
  labelling: "You learned what makes a good label.",
  variations: "You made new photos out of one.",
  practice: "You tried labelling real inspection photos.",
  training: "You learned how a model learns.",
  settings: "You tried out the settings of a training.",
  results: "You learned to read a model's scores.",
  confidence: "You learned how sure a model should be before you believe it.",
  factory: "You saw a model at work on a factory line.",
  assessment: "You passed the final test.",
  upload: "You uploaded your own photos.",
  label: "You labelled your photos.",
  train: "You trained your own model.",
  test: "You tested the model on photos it had never seen.",
  report: "You made your report.",
};

/** What a coming step is, in a line */
const STEP_AFTER: Record<string, string> = {
  machine: "See how a machine is taught.",
  examples: "Find out why AI needs photos.",
  dataset: "Learn what makes a good photo.",
  labelling: "Learn what makes a good label.",
  variations: "Turn one photo into many.",
  training: "Learn how a model learns.",
  settings: "Try out the settings of a training.",
  results: "Learn to read a model's scores.",
  confidence: "Decide how sure a model should be.",
  factory: "See a model at work on a factory line.",
  assessment: "Take the final test.",
  practice: "Try labelling real inspection photos yourself.",
  label: "Draw boxes around the defects in your photos.",
  train: "Train your own model.",
  test: "Test the model on photos it has never seen.",
  report: "Turn your test into a report.",
};

const STEP_NEXT: Record<string, string> = {
  problem: "Meet the part you'll inspect: what can go wrong with it, and what happens when a defect slips through.",
  machine: "The whole journey in one picture: images, a pre-trained model, parameters and metrics.",
  examples: "See why no rule can describe every defect, and fill a dataset the model can learn from.",
  dataset: "Compare good and poor photos, choose which ones to keep, and see GSN's real dataset.",
  labelling: "Compare one good box with five poor ones on a real photo, and see what each one teaches the model.",
  variations: "Flip, turn and light a real photo to give the model more to learn from.",
  practice: "Draw boxes around the defects on real photos, and your boxes are checked against GSN's labels. Do as many as you like, even one or two.",
  training: "Watch a model guess, check and correct itself, then play back a real training epoch by epoch.",
  settings: "Open the five settings of a training one at a time, and see what each one changes.",
  results: "Compare three models on the same parts, and learn what precision, recall and mAP50 really say.",
  confidence: "Move the limit on real findings, and see the balance between missed defects and false alarms.",
  factory: "Follow parts down a line where a model decides what passes, and see why it has to keep learning.",
  assessment: "Ten questions on everything you've learned. Seven right answers finish Beginner.",
  upload: "Add photos of the part you want to inspect, some with the defect and some without. The more photos, the better.",
  label: "Draw a box around each defect in your photos. The model learns only from your boxes, so this decides how good it gets. Photos with no defect can be marked as good.",
  train: "Pick a model size and start training. The model studies your labelled photos again and again until it can spot the defect by itself. It keeps going if you leave, so you can come back to it.",
  test: "Run the model on photos it never learned from, and compare what it found with the labels. This shows how good it really is, and which defects it misses.",
  report: "Turn your test into a report with the totals, a sample photo of each defect and a link to the full list of photos. In a factory, this is how results get shared with the team. Reports are kept for 24 hours, so download the ones you want.",
};

/** The project page's ?step= for a step of Moderate or Advanced (Beginner has its own page) */
const PAGE_STEP: Record<string, string | null> = {
  upload: null,
  label: null,
  train: "train",
  test: "test",
  report: "report",
};

/** What the student does next, in a heading and a few plain lines */
const nextUp = (level: LevelProgress) => {
  const status = level.training?.status;
  if (status === "queued") {
    const minutes = level.training?.queuedAt
      ? Math.max(0, Math.floor((Date.now() - new Date(level.training.queuedAt).getTime()) / 60000))
      : null;
    const waited = minutes === null ? "" : minutes < 1 ? " It has just joined the line." : ` It has waited ${minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`} so far.`;
    return level.training?.noGpuAvailable
      ? {
          title: "Your training is waiting for a GPU",
          text: `AWS has no GPU free right now, so it hasn't started yet.${waited} We try every 2 minutes and it starts by itself; the bell at the top tells you when.`,
        }
      : { title: "Your training is about to start", text: `It's in line for a training computer.${waited} The bell at the top tells you when it starts.` };
  }
  if (status === "running") {
    return { title: "Your model is training", text: "It keeps going while you're away. Open it to see how far it has got. Next, you'll test it on photos it never learned from." };
  }
  if (status === "failed" || status === "cancelled") {
    return { title: "Next: Train again", text: "Your last training run didn't finish. Open it to see why and start it again." };
  }
  const step = level.nextStep ?? "";
  const text = STEP_NEXT[step] ?? "";
  const title = `Next: ${STEP_NAMES[step] ?? step}`;
  return status === "completed" && !level.completedSteps.includes("test")
    ? { title, text: `Your model finished training. ${text}` }
    : { title, text };
};

export const ContinueLevelCard: React.FC<{
  /** The levels that still exist, the one touched last first */
  levels: LevelProgress[];
  onStartMission: (industryName: string, mission: Mission, mode: MissionMode) => void;
}> = ({ levels, onStartMission }) => {
  const navigate = useNavigate();
  const level = levels.find((l) => !l.finishedAt && l.nextStep);

  if (!level) return null;

  const next = nextUp(level);
  const nextIndex = level.steps.indexOf(level.nextStep ?? "");
  const before = [...level.steps.slice(0, Math.max(0, nextIndex))].reverse().find((s) => level.completedSteps.includes(s));
  const after = nextIndex >= 0 ? level.steps[nextIndex + 1] : undefined;
  const doneCount = level.steps.filter((s) => level.completedSteps.includes(s)).length;
  const percent = level.steps.length ? Math.round((doneCount / level.steps.length) * 100) : 0;

  const resume = () => {
    const mission: Mission = { title: level.mission, sample: level.sample ?? undefined };
    const industry = level.industry ?? "";
    if (level.level === BEGINNER) {
      onStartMission(industry, mission, "guided");
      return;
    }
    const pageStep = PAGE_STEP[level.nextStep ?? ""];
    navigate(`/dataset/${level.projectId}${pageStep ? `?step=${pageStep}` : ""}`);
  };

  return (
    <motion.section
      variants={fadeInUpVariants}
      initial="hidden"
      animate="visible"
      aria-labelledby="continue-heading"
      className="rounded-2xl border bg-card p-5 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {levelName(level.level)} · Your progress
          </p>
          <h2 id="continue-heading" className="mt-1 text-lg font-semibold text-foreground">
            {missionLabel(level.mission)}
          </h2>
        </div>
        <p className="text-sm font-medium text-foreground">
          {doneCount} of {level.steps.length} steps done
        </p>
      </div>
      <Progress value={percent} className="mt-3 h-2" indicatorClassName="bg-ring" aria-label={`${doneCount} of ${level.steps.length} steps done`} />
      <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_1.6fr_1fr]">
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">You did</p>
          <p className="mt-2 text-sm text-foreground">{before ? STEP_DONE[before] : "You've just started. Everything's ahead of you."}</p>
        </div>
        <div className="rounded-xl border border-ring bg-secondary/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">You&apos;re here</p>
          <p className="mt-2 text-sm font-semibold text-foreground">{next.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{next.text}</p>
          <Button className="mt-3 gap-1.5" onClick={resume}>
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="rounded-xl bg-secondary/40 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Then</p>
          <p className="mt-2 text-sm text-foreground">
            {after ? STEP_AFTER[after] : `That's the last step: ${levelName(level.level)} is complete after this.`}
          </p>
        </div>
      </div>
      <ol className="mt-4 flex flex-wrap gap-2" aria-label="Steps in this level">
        {level.steps.map((step) => {
          const done = level.completedSteps.includes(step);
          const current = step === level.nextStep;
          return (
            <li
              key={step}
              aria-current={current ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs",
                done && "border-success/40 bg-success/10 text-foreground",
                current && "border-ring bg-secondary font-medium text-foreground",
                !done && !current && "text-muted-foreground"
              )}
            >
              {done && <Check className="h-3 w-3 text-success" aria-hidden="true" />}
              {STEP_NAMES[step] ?? step}
            </li>
          );
        })}
      </ol>
    </motion.section>
  );
};
