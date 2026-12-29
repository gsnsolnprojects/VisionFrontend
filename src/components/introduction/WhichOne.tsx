import React, { useEffect, useRef } from "react";
import { ArrowRight, Check, Pointer, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKept } from "@/components/learning/learnState";
import { cn } from "@/lib/utils";
import { CheckedPhoto } from "./CheckedPhoto";
import { BOARD_HEAT, JOBS, RUST_MARKS, type Job } from "./jobs";
import { MODEL_TYPES, modelType, type ModelTypeId } from "./modelTypes";

/**
 * Four jobs, pick the type of model for each. A wrong pick explains itself and can be tried again;
 * the right one checks the photo, so the student sees the model do the job.
 */

const Credit: React.FC<{ job: Job }> = ({ job: { name, credit } }) =>
  credit ? (
    <p className="mt-3 text-xs text-muted-foreground">
      “{name}” photo by{" "}
      <a className="underline" href={credit.source} target="_blank" rel="noopener noreferrer">
        {credit.by}
      </a>
      ,{" "}
      <a className="underline" href={credit.licence} target="_blank" rel="noopener noreferrer">
        {credit.licenceName}
      </a>
      , cropped, with our marks added.
    </p>
  ) : null;

const Result: React.FC<{ tries: number[]; onAgain: () => void }> = ({ tries, onAgain }) => {
  const heading = useRef<HTMLHeadingElement>(null);
  const first = tries.filter((t) => t === 1).length;

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <div className="rounded-2xl border border-pg-line bg-pg-ink p-5 text-pg-text md:p-7">
      <h2 ref={heading} tabIndex={-1} className="scroll-mt-24 text-xl font-bold outline-none md:text-2xl">
        {first === JOBS.length ? "All four right on the first try!" : `You got ${first} of ${JOBS.length} right on the first try`}
      </h2>
      <p className="mt-1 text-sm text-pg-muted md:text-base">
        {first === JOBS.length
          ? "You know how to pick the right AI for a job."
          : "You found the right AI for every job in the end, and that's what counts."}
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {JOBS.map((job, i) => (
          <li key={job.name} className="overflow-hidden rounded-xl border border-pg-line">
            <CheckedPhoto image={job.image} alt="" checked>
              {job.marks}
            </CheckedPhoto>
            <div className="p-3">
              <p className="text-sm text-pg-muted">{job.name}</p>
              <p className="font-semibold">{modelType(job.answer).name}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-pg-muted">
                <Check className="h-3.5 w-3.5 text-pg-accent" aria-hidden="true" />
                {tries[i] === 1 ? "First try" : `${tries[i]} tries`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="flex-1 basis-64 text-sm">
          The last one, <span className="font-semibold text-pg-accent">object detection</span>, is the type you&apos;ll learn first.
        </p>
        <button
          type="button"
          onClick={onAgain}
          className="inline-flex items-center gap-1.5 rounded-lg border border-pg-line px-3 py-2 text-sm font-medium transition-colors hover:border-pg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      </div>
    </div>
  );
};

export const WhichOne: React.FC = () => {
  const [index, setIndex] = useKept("jobs-at", 0);
  const [tried, setTried] = useKept<ModelTypeId[]>("jobs-tried", []);
  /** How many tries each finished job took */
  const [tries, setTries] = useKept<number[]>("jobs-tries", []);
  const jobName = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // Every photo is ready before it is asked for
  useEffect(() => {
    [BOARD_HEAT, RUST_MARKS, ...JOBS.map((j) => j.image)].forEach((src) => {
      new Image().src = src;
    });
  }, []);

  // A new job starts at its top, and a screen reader hears its name
  useEffect(() => {
    if (!moved.current) return;
    jobName.current?.focus({ preventScroll: true });
    jobName.current?.scrollIntoView({ block: "nearest" });
  }, [index]);

  useEffect(() => {
    if (tried.length) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [tried]);

  const goTo = (i: number) => {
    moved.current = true;
    setIndex(i);
    setTried([]);
  };

  if (index === JOBS.length) {
    return (
      <>
        <Result
          tries={tries}
          onAgain={() => {
            setTries([]);
            goTo(0);
          }}
        />
        {JOBS.map((j) => (
          <Credit key={j.name} job={j} />
        ))}
      </>
    );
  }

  const job = JOBS[index];
  const last = tried[tried.length - 1];
  const solved = last === job.answer;
  const isLast = index === JOBS.length - 1;

  const pick = (id: ModelTypeId) => {
    const now = [...tried, id];
    setTried(now);
    if (id === job.answer) setTries((prev) => [...prev, now.length]);
  };

  return (
    <div>
      <div className="grid items-stretch overflow-hidden rounded-2xl border border-pg-line bg-pg-ink text-pg-text md:grid-cols-[minmax(0,22rem)_1fr]">
        <CheckedPhoto key={job.name} image={job.image} alt={job.alt} checked={solved} className="w-full">
          {job.marks}
        </CheckedPhoto>
        <div className="flex flex-col justify-center p-5 md:p-7">
          <div className="flex items-center gap-3">
            <p className="text-sm text-pg-muted">
              Job {index + 1} of {JOBS.length}
            </p>
            <span className="flex gap-1.5" aria-hidden="true">
              {JOBS.map((j, i) => (
                <span
                  key={j.name}
                  className={cn("h-1.5 w-6 rounded-full", i < index || (i === index && solved) ? "bg-pg-accent" : "bg-pg-line")}
                />
              ))}
            </span>
          </div>
          <h2 ref={jobName} tabIndex={-1} className="mt-2 scroll-mt-24 text-xl font-bold outline-none md:text-2xl">
            {job.name}
          </h2>
          <p className="mt-2 leading-relaxed md:text-lg">{job.text}</p>
        </div>
      </div>

      <p className={cn("mt-4 flex items-center gap-1.5 font-semibold text-foreground", !last && "motion-safe:animate-pulse")}>
        <Pointer className="h-4 w-4 shrink-0" aria-hidden="true" />
        Tap the type of AI you would use
      </p>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label="Types of AI">
        {MODEL_TYPES.map(({ id, name, question, Icon }) => {
          const wasTried = tried.includes(id);
          const right = wasTried && id === job.answer;
          return (
            <button
              key={id}
              type="button"
              disabled={solved || wasTried}
              onClick={() => pick(id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-card p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !solved && !wasTried && "hover:border-ring",
                right && "border-success bg-success/10",
                wasTried && !right && "border-destructive/60 bg-destructive/10",
                solved && !right && "opacity-60"
              )}
            >
              {right ? (
                <Check className="h-5 w-5 shrink-0 text-success" aria-label="Right" />
              ) : wasTried ? (
                <X className="h-5 w-5 shrink-0 text-destructive" aria-label="Not this one" />
              ) : (
                <Icon className="h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">{name}</span>
                <span className="block text-sm text-muted-foreground">{question}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div ref={feedback} className="mt-3 min-h-[4.5rem] scroll-mb-4" role="status">
        {last && !solved && (
          <p className="rounded-xl border border-destructive/60 bg-destructive/10 p-4 text-sm text-foreground">
            <span className="font-semibold">Not the best fit.</span> {job.wrong[last]} Try again.
          </p>
        )}
        {solved && (
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-success bg-success/10 p-4 text-sm text-foreground">
            {/* On a phone the photo above has scrolled away, so the check happens here */}
            <CheckedPhoto image={job.image} alt={job.alt} checked className="w-full rounded-lg md:hidden">
              {job.marks}
            </CheckedPhoto>
            <div className="min-w-0 flex-1 basis-72">
              <p>
                <span className="font-semibold">Yes, {modelType(job.answer).name.toLowerCase()}!</span> {job.right}
              </p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="font-semibold">You&apos;d give it</dt>
                  <dd>{job.give}</dd>
                </div>
                <div>
                  <dt className="font-semibold">It answers</dt>
                  <dd>{job.result}</dd>
                </div>
              </dl>
            </div>
            <Button className="gap-1.5" onClick={() => goTo(index + 1)}>
              {isLast ? "See your result" : "Next job"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      <Credit job={job} />
    </div>
  );
};
