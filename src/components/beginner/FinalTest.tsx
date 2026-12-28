import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PASS_AT, TEST_QUESTIONS, type TestQuestion } from "./questions";
import { BEGINNER_STEPS, type LessonId } from "./steps";

/** The end of Beginner: ten questions, one answer each, and what to read again after a miss */

/** The answers in a new order on every try, so a second try isn't just remembering "B" */
const shuffled = (questions: TestQuestion[]) =>
  questions.map((q) => {
    const options = [...q.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...q, options };
  });

export const FinalTest: React.FC<{
  /** The best score so far, 0-1 */
  best: number | null;
  onScore: (score: number) => void;
  onOpenLesson: (id: LessonId) => void;
}> = ({ best, onScore, onOpenLesson }) => {
  const [stage, setStage] = useState<"start" | "asking" | "done">("start");
  const [questions, setQuestions] = useState(() => shuffled(TEST_QUESTIONS));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  // Each new question starts at its heading, for the keyboard and for screen readers
  useEffect(() => {
    if (stage === "start") return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [index, stage]);

  const right = answers.filter((a, i) => questions[i].options[a].right).length;
  const start = () => {
    setQuestions(shuffled(TEST_QUESTIONS));
    setAnswers([]);
    setIndex(0);
    setStage("asking");
  };

  if (stage === "start") {
    return (
      <div className="rounded-2xl border bg-background/40 p-6 text-center md:p-10">
        <p className="text-5xl font-bold tabular-nums text-foreground">{questions.length}</p>
        <p className="text-sm text-muted-foreground">questions · {PASS_AT} right to pass · take as long as you like</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
          You get one answer for each question, and you see straight away why it's right or wrong. You can take the test again as often as you want.
        </p>
        {best !== null && <p className="mt-3 text-sm font-medium text-foreground">Your best so far: {Math.round(best * questions.length)} of {questions.length}</p>}
        <Button className="mt-5 gap-1.5" onClick={start}>
          {best === null ? "Start the test" : "Take it again"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  if (stage === "done") {
    const passed = right >= PASS_AT;
    const again = [...new Set(questions.filter((q, i) => !q.options[answers[i]].right).map((q) => q.lesson))];
    return (
      <div className="space-y-5 rounded-2xl border bg-background/40 p-6 md:p-8">
        <div className="text-center">
          <h3 ref={heading} tabIndex={-1} className="text-2xl font-bold text-foreground focus:outline-none">
            {passed ? "You passed!" : "Not yet. Have another go"}
          </h3>
          <p className="mt-1 text-5xl font-bold tabular-nums text-foreground">
            {right}
            <span className="text-2xl text-muted-foreground"> of {questions.length}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {right === questions.length ? "Every single one. Well done." : passed ? `You needed ${PASS_AT}.` : `You need ${PASS_AT} to pass. Read the lessons below again, then try once more.`}
          </p>
        </div>
        {again.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-foreground">Worth another look</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {again.map((id) => {
                const step = BEGINNER_STEPS.find((s) => s.id === id)!;
                return (
                  <li key={id}>
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onOpenLesson(id)}>
                      <step.Icon className="h-4 w-4" aria-hidden="true" /> {step.label}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="text-center">
          <Button variant={passed ? "outline" : "default"} className="gap-1.5" onClick={start}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Take the test again
          </Button>
        </div>
      </div>
    );
  }

  const question = questions[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  const last = index === questions.length - 1;
  const next = () => {
    if (!last) {
      setIndex(index + 1);
      return;
    }
    setStage("done");
    onScore(right / questions.length);
  };

  return (
    <div className="space-y-4 rounded-2xl border bg-background/40 p-4 md:p-6">
      <div className="flex gap-1" role="img" aria-label={`Question ${index + 1} of ${questions.length}`}>
        {questions.map((q, i) => {
          const a = answers[i];
          return <span key={q.ask} className={cn("h-1.5 flex-1 rounded-full", a === undefined ? (i === index ? "bg-foreground" : "bg-border") : q.options[a].right ? "bg-success" : "bg-destructive")} />;
        })}
      </div>
      <p className="text-sm text-muted-foreground">
        Question {index + 1} of {questions.length}
      </p>
      <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold text-foreground focus:outline-none md:text-xl">
        {question.ask}
      </h3>
      <div className="grid gap-2">
        {question.options.map((o, i) => {
          const isRight = answered && !!o.right;
          const isWrong = answered && i === picked && !o.right;
          return (
            <button
              key={o.text}
              type="button"
              disabled={answered}
              onClick={() => setAnswers((prev) => [...prev, i])}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-card p-3.5 text-left text-sm text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base",
                !answered && "hover:border-ring",
                isRight && "border-success bg-success/10",
                isWrong && "border-destructive/60 bg-destructive/10",
                answered && !isRight && !isWrong && "opacity-60"
              )}
            >
              <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", isRight && "border-success bg-success text-white", isWrong && "border-destructive text-destructive")}>
                {isRight ? <Check className="h-3.5 w-3.5" aria-label="Right answer" /> : isWrong ? <X className="h-3.5 w-3.5" aria-label="Your answer" /> : "ABC"[i]}
              </span>
              {o.text}
            </button>
          );
        })}
      </div>
      <div role="status">
        {answered && (
          <p className={cn("rounded-xl border p-3.5 text-sm text-foreground", question.options[picked].right ? "border-success bg-success/10" : "border-destructive/60 bg-destructive/10")}>
            <span className="font-semibold">{question.options[picked].right ? "That's right." : "Not quite."}</span> {question.options[picked].why}
            {!question.options[picked].right && <span className="mt-1.5 block">{question.options.find((o) => o.right)!.why}</span>}
          </p>
        )}
      </div>
      <div className="flex justify-end">
        <Button className="gap-1.5" disabled={!answered} onClick={next}>
          {last ? "See my result" : "Next question"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};
