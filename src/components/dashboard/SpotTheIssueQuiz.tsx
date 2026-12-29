import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, Trophy, X } from "lucide-react";
import { fadeInUpVariants } from "@/utils/animations";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";
import { ANSWERS, mixedOrder, PRODUCTS, QUESTIONS, type AnswerId, type QuizQuestion } from "./quizQuestions";

/**
 * "Can you spot the issue?" on the Playground overview: 20 real photos, one after the other, in a
 * new order each time. Where the student got to is remembered in this browser.
 */

interface Run {
  order: QuizQuestion[];
  /** The question on screen; past the last one, the score shows */
  index: number;
  score: number;
}

const storageKey = (userId?: string) => `visionm_playground_quiz_${userId ?? "anon"}`;

const newRun = (): Run => ({ order: mixedOrder(), index: 0, score: 0 });

const savedRun = (userId?: string): Run | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(userId)) ?? "null");
    const order = (saved?.order as string[] | undefined)?.map((id) => QUESTIONS.find((q) => q.id === id));
    // Saved before the questions changed: start over
    if (order?.length !== QUESTIONS.length || !order.every((q): q is QuizQuestion => !!q)) return null;
    if (!Number.isInteger(saved.index) || !Number.isInteger(saved.score)) return null;
    return { order, index: saved.index, score: saved.score };
  } catch {
    return null;
  }
};

const saveRun = (userId: string | undefined, run: Run) => {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify({ ...run, order: run.order.map((q) => q.id) }));
  } catch {
    // Remembering where they were is a convenience only
  }
};

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const scoreLine = (score: number) => {
  if (score === QUESTIONS.length) return "Sharp eyes! That's exactly what a model has to learn: telling good parts and defects apart from labelled examples.";
  if (score >= QUESTIONS.length * 0.7) return "Well done! The ones you missed are the hard ones for a model too, which is why it learns from many labelled examples.";
  return "Tricky, right? Small defects are easy to miss, which is why inspection models learn from many labelled examples.";
};

export const SpotTheIssueQuiz: React.FC = () => {
  const { user } = useProfile();
  // Each student has their own place in the quiz, also on a shared computer
  return <Quiz key={user?.id ?? "anon"} userId={user?.id} />;
};

const Quiz: React.FC<{ userId?: string }> = ({ userId }) => {
  const [run, setRun] = useState<Run>(() => savedRun(userId) ?? newRun());
  const [picked, setPicked] = useState<AnswerId | null>(null);
  const { order, index, score } = run;

  const finished = index >= order.length;
  const question = order[Math.min(index, order.length - 1)];
  const answered = picked !== null;
  const correct = picked === question.answer;
  const good = question.answer === "fine";
  const isLast = index === order.length - 1;

  // Warm the next photo so "Try next" swaps instantly
  useEffect(() => {
    const next = order[index + 1];
    if (next) new Image().src = next.image;
  }, [order, index]);

  const answer = (id: AnswerId) => {
    const now = { ...run, score: score + (id === question.answer ? 1 : 0) };
    setPicked(id);
    setRun(now);
    // An answered question isn't asked again after a refresh
    saveRun(userId, { ...now, index: index + 1 });
  };

  const next = () => {
    setRun({ ...run, index: index + 1 });
    setPicked(null);
  };

  const restart = () => {
    const fresh = newRun();
    setRun(fresh);
    setPicked(null);
    saveRun(userId, fresh);
  };

  return (
    <motion.section
      variants={fadeInUpVariants}
      aria-labelledby="quiz-heading"
      className="rounded-2xl border bg-secondary/40 p-5 md:p-7"
    >
      {finished ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center" role="status">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pg-ink text-pg-accent">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 id="quiz-heading" className="text-lg font-semibold text-foreground">
            You got {score} of {QUESTIONS.length} right
          </h3>
          <p className="max-w-md text-sm text-muted-foreground">
            {scoreLine(score)}
          </p>
          <Button variant="outline" size="sm" className="mt-1 gap-1.5" onClick={restart}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Play again
          </Button>
        </div>
      ) : (
        <div className="grid items-center gap-6 md:grid-cols-[240px_1fr]">
          <figure className="relative mx-auto w-full max-w-[240px] overflow-hidden rounded-xl border bg-pg-ink">
            <img key={question.image} src={question.image} alt={question.alt} className="aspect-square w-full object-cover" />
            {answered &&
              question.boxes.map(([left, top, width, height]) => (
                <motion.div
                  key={`box-${question.id}-${left}`}
                  initial={{ opacity: 0, scale: 1.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "absolute rounded-sm border-2 border-pg-accent",
                    // With one defect the rest of the photo dims; with several the shades would cover each other
                    question.boxes.length === 1 ? "shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" : "shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                  )}
                  style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                  aria-hidden="true"
                />
              ))}
            <figcaption className="absolute bottom-0 left-0 right-0 bg-black/55 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-pg-text">
              {PRODUCTS[question.product].photo} · GSN dataset
            </figcaption>
          </figure>

          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Quick brain warm-up
              </p>
              <span className="shrink-0 text-xs text-muted-foreground">
                Question {index + 1} of {order.length}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
              <div
                className="h-full rounded-full bg-ring transition-all"
                style={{ width: `${((index + (answered ? 1 : 0)) / order.length) * 100}%` }}
              />
            </div>
            <h3 id="quiz-heading" className="mt-3 text-lg font-semibold text-foreground">
              Can you spot the issue?
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {PRODUCTS[question.product].ask} {question.hint} What would you say?
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Answers">
              {question.options.map((id) => {
                const isAnswer = id === question.answer;
                const isPicked = id === picked;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(id)}
                    className={cn(
                      "flex items-center justify-between rounded-lg border bg-card px-4 py-2.5 text-left text-sm font-medium transition-colors",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      !answered && "hover:border-ring/60",
                      answered && isAnswer && "border-success bg-success/10 text-foreground",
                      answered && isPicked && !isAnswer && "border-destructive bg-destructive/10",
                      answered && !isAnswer && !isPicked && "opacity-60"
                    )}
                  >
                    {ANSWERS[id].label}
                    {answered && isAnswer && <Check className="h-4 w-4 text-success" aria-hidden="true" />}
                    {answered && isPicked && !isAnswer && <X className="h-4 w-4 text-destructive" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {answered && picked && (
              <motion.div
                key={`explain-${question.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                role="status"
              >
                <p className="text-sm text-foreground">
                  <span className={cn("font-semibold", correct ? "text-success" : "text-destructive")}>
                    {correct ? "Spot on!" : "Not quite."}
                  </span>{" "}
                  {!correct && picked !== "fine" && `${sentence(ANSWERS[picked].a)} means ${ANSWERS[picked].meaning} `}
                  Here, {question.observed}.{" "}
                  {good ? (
                    <strong>Nothing is wrong, so it passes.</strong>
                  ) : (
                    <>
                      That&apos;s <strong>{ANSWERS[question.answer].a}</strong>: {ANSWERS[question.answer].meaning}
                    </>
                  )}
                </p>
                <Button size="sm" className="shrink-0 gap-1.5" onClick={next}>
                  {isLast ? "See your score" : "Try next"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </motion.section>
  );
};
