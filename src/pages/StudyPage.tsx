import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { QuickQuestions, Remember, type Question } from "@/components/beginner/lessonKit";
import { readLearned, saveLearned, type LearnState } from "@/components/learning/learnState";
import { studyOf } from "@/components/learning/study";
import { Rich, StudyBlock } from "@/components/learning/study/blocks";
import type { Study } from "@/components/learning/study/types";
import { alsoIn, stageName, stageOf, stagePath } from "@/components/learning/syllabus";
import { TOPICS, topicInfo, topicPath, type TopicInfo } from "@/components/learning/topics";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

/**
 * One topic of the Learning centre (/learn/:topicId), taught in full: the idea, the theory with a
 * diagram to try, formulas with worked examples, common mistakes, a summary and practice questions.
 * Whoever came from a lesson keeps the way back to it, also from the next topics they open.
 */

/** A number from a text, always the same one, to mix the answers without surprises */
const mixed = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const mix = (q: Question): Question => ({ ...q, options: [...q.options].sort((a, b) => mixed(q.ask + a.text) - mixed(q.ask + b.text)) });

const wordsIn = (value: unknown): number =>
  typeof value === "string" ? value.split(/\s+/).length : value && typeof value === "object" ? Object.values(value).reduce((n: number, v) => n + wordsIn(v), 0) : 0;
/** Reading at an easy pace, with a little time for each diagram and question */
const minutesFor = (study: Study) =>
  Math.round(wordsIn(study.sections) / 170 + study.sections.flatMap((s) => s.blocks).filter((b) => b.kind === "visual").length + study.questions.length / 2);

/** The topic before or after this one, with its lesson when that's another one */
const Neighbour: React.FC<{ topic: TopicInfo; here: TopicInfo; state?: LearnState; forward?: boolean }> = ({ topic, here, state, forward = false }) => (
  <Button asChild variant={forward ? "default" : "outline"} className={cn("h-auto min-h-10 gap-3 whitespace-normal py-2", forward && "bg-pg-accent text-pg-ink hover:bg-pg-accent/90")}>
    <Link to={topicPath(topic.id)} state={state}>
      {!forward && <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span className={forward ? "text-right" : "text-left"}>
        <span className={cn("block text-xs font-normal", !forward && "text-muted-foreground")}>
          {forward ? "Next topic" : "Previous topic"}
          {topic.stage !== here.stage && ` · ${stageName(stageOf(topic.stage))}`}
        </span>
        {topic.name}
      </span>
      {forward && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </Link>
  </Button>
);

const Topic: React.FC<{ topic: TopicInfo }> = ({ topic }) => {
  const { user } = useProfile();
  const state = (useLocation().state as LearnState | null) ?? undefined;
  const from = state?.from;
  const study = studyOf(topic.id);
  const stage = stageOf(topic.stage);
  const at = TOPICS.indexOf(topic);
  const previous = TOPICS[at - 1];
  const next = TOPICS[at + 1];
  const [done, setDone] = useState(false);
  const questions = useMemo(() => study.questions.map(mix), [study]);
  const minutes = useMemo(() => minutesFor(study), [study]);

  useEffect(() => setDone(readLearned(user?.id).has(topic.id)), [user?.id, topic.id]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "Learning centre", href: "/learn" }, { label: topic.name }]);
    return () => setBreadcrumbs(null);
  }, [topic, setBreadcrumbs]);

  const sections = [
    ...study.sections.map((s) => s.title),
    "Common mistakes",
    "Summary",
    "Practice questions",
  ];
  const idOf = (i: number) => `part-${i + 1}`;
  const back = from && (
    <Button asChild className="h-auto min-h-10 gap-1.5 whitespace-normal bg-pg-ink text-pg-text hover:bg-pg-ink/90">
      <Link to={from.to}>
        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" /> Back to {from.label}
      </Link>
    </Button>
  );
  const heading = (i: number) => (
    <h2 id={idOf(i)} className="scroll-mt-24 text-xl font-bold tracking-tight text-foreground md:text-2xl">
      <span className="mr-2.5 text-base font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
      {sections[i]}
    </h2>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {back ?? (
          <Button asChild variant="ghost" className="gap-1.5">
            <Link to={stagePath(stage.id)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All topics
            </Link>
          </Button>
        )}
        {from && (
          <Button asChild variant="ghost">
            <Link to={stagePath(stage.id)}>All topics</Link>
          </Button>
        )}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="min-w-0 space-y-10 rounded-2xl border bg-card p-4 md:p-8">
          <header>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <Link to={stagePath(stage.id)} className="font-semibold text-foreground underline-offset-4 hover:underline">
                {stage.number > 0 && "Beginner · "}
                {stageName(stage)}
              </Link>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> About {minutes} minutes
              </span>
              {done && (
                <span className="inline-flex items-center gap-1 font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Done
                </span>
              )}
            </p>
            {topic.also.length > 0 && <p className="mt-1 text-sm text-muted-foreground">Also comes up in {alsoIn(topic)}</p>}
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{topic.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-foreground md:text-xl md:leading-relaxed">{study.definition}</p>
            <div className="mt-6 rounded-xl border bg-secondary/40 p-4">
              <p className="font-semibold text-foreground">After this page you can</p>
              <ul className="mt-2 space-y-1.5 text-muted-foreground">
                {study.goals.map((goal) => (
                  <li key={goal} className="flex items-start gap-2.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" /> {goal.charAt(0).toLowerCase() + goal.slice(1)}
                  </li>
                ))}
              </ul>
            </div>
          </header>

          {study.sections.map((section, i) => (
            <section key={section.title} aria-labelledby={idOf(i)} className="space-y-4">
              {heading(i)}
              {section.blocks.map((block, k) => (
                <StudyBlock key={k} block={block} />
              ))}
            </section>
          ))}

          <section aria-labelledby={idOf(study.sections.length)} className="space-y-4">
            {heading(study.sections.length)}
            <ul className="space-y-3">
              {study.mistakes.map(([wrong, instead]) => (
                <li key={wrong} className="space-y-2 rounded-xl border bg-background/40 p-4">
                  <p className="flex items-start gap-2.5 font-medium text-foreground">
                    <X className="mt-1 h-4 w-4 shrink-0 text-destructive" aria-label="Mistake" /> {wrong}
                  </p>
                  <p className="flex items-start gap-2.5 text-muted-foreground">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-label="Better" />
                    <span>
                      <Rich text={instead} />
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={idOf(study.sections.length + 1)} className="space-y-4">
            {heading(study.sections.length + 1)}
            <ul className="space-y-2">
              {study.summary.map((point) => (
                <li key={point} className="flex items-start gap-3 text-foreground md:text-[17px]">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby={idOf(study.sections.length + 2)} className="space-y-4">
            {heading(study.sections.length + 2)}
            <QuickQuestions questions={questions} onSolved={() => setDone(saveLearned(user?.id, topic.id).has(topic.id))} />
            {done && <Remember>you&apos;ve finished this topic. You can come back to it whenever you need it.</Remember>}
          </section>

          <footer className="space-y-5 border-t pt-6">
            <div>
              <p className="font-semibold text-foreground">Related topics (optional)</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                {study.related.map((id) => (
                  <li key={id}>
                    <Link
                      to={topicPath(id)}
                      state={state}
                      className="flex h-full items-center justify-between gap-2 rounded-xl border bg-background/40 px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {topicInfo(id)!.name} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {previous ? <Neighbour topic={previous} here={topic} state={state} /> : <span />}
              {next && <Neighbour topic={next} here={topic} state={state} forward />}
            </div>
            {back}
          </footer>
        </article>

        <aside className="sticky top-24 hidden space-y-4 lg:block">
          <nav aria-label="On this page">
            <p className="text-sm font-semibold text-foreground">On this page</p>
            <ol className="mt-2 space-y-0.5 border-l">
              {sections.map((title, i) => (
                <li key={title}>
                  <a href={`#${idOf(i)}`} onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(idOf(i))?.scrollIntoView({ block: "start" });
                    }}
                    className="-ml-px block border-l border-transparent py-1 pl-3 text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          {back}
        </aside>
      </div>
    </div>
  );
};

const StudyPage: React.FC = () => {
  const topic = topicInfo(useParams<{ topicId: string }>().topicId);
  return topic ? <Topic key={topic.id} topic={topic} /> : <Navigate to="/learn" replace />;
};

export default StudyPage;
