import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Award, CheckCircle2, CupSoda, Cpu, Hammer, Lock, MapPin, Pill, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { GLOSSARY, WALKTHROUGH, type WalkthroughTarget } from "@/components/learning/learningContent";
import { readLearned } from "@/components/learning/learnState";
import { alsoIn, INTRODUCTION_STAGE, LESSON_STAGES, stageName, stageOf, useBeginnerPlace, type Stage } from "@/components/learning/syllabus";
import { TOPICS, topicPath, type TopicInfo } from "@/components/learning/topics";
import { BEGINNER_STEPS, stepIndexOf } from "@/components/beginner/steps";
import { useIntroDone } from "@/components/introduction/introProgress";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

/**
 * Playground Learning centre (/learn): every concept of the course as a full page, laid out as
 * a syllabus under the Introduction and Beginner's lessons, with a search, progress saved per student in this browser, a five-step walkthrough linked to the
 * app, links to practise on GSN's real datasets, and a glossary.
 */

// Same keys as the Playground sidebar and overview, to open the right project or industry
const lastProjectKey = (userId?: string) => `visionm_playground_last_project_${userId ?? "anon"}`;
const industryKey = (userId?: string) => `visionm_playground_industry_${userId ?? "anon"}`;

const PRACTICE = [
  { industry: "steel", title: "Nail Inspection", text: "Nails with a good head, a bad head or no head.", Icon: Hammer },
  { industry: "electronics", title: "PCB Defect Inspection", text: "Circuit boards with six kinds of defect.", Icon: Cpu },
  { industry: "pharma", title: "Blister Pack Inspection", text: "Blister packs with empty or damaged pockets.", Icon: Pill },
  { industry: "food", title: "Bottle Cap Inspection", text: "Water bottles with and without their caps.", Icon: CupSoda },
];

/** A topic in the list: what it is about, and whether it's done */
const TopicCard: React.FC<{ topic: TopicInfo; done: boolean; inSearch?: boolean }> = ({ topic, done, inSearch = false }) => (
  <Link
    to={topicPath(topic.id)}
    className={cn(
      "flex h-full flex-col rounded-xl border bg-card p-4 transition-colors hover:border-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      done && "border-success/40"
    )}
  >
    <span className="flex items-start justify-between gap-2 font-semibold text-foreground">
      {topic.title}
      {done && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-label="Done" />}
    </span>
    <span className="mt-1 text-sm text-muted-foreground">{topic.about}</span>
    {inSearch && <span className="mt-auto pt-3 text-xs font-medium text-foreground">{stageName(stageOf(topic.stage))}</span>}
    {!inSearch && topic.also.length > 0 && <span className="mt-auto pt-3 text-xs text-muted-foreground">Also in {alsoIn(topic)}</span>}
  </Link>
);

type StageState = "done" | "now" | "open" | "locked" | null;

/** One part of the course: the lesson on the left, the topics that belong to it on the right */
const StageBlock: React.FC<{ stage: Stage; state: StageState; done: Set<string>; action?: { label: string; to: string } }> = ({ stage, state, done, action }) => {
  const doneCount = stage.topics.filter((t) => done.has(t.id)).length;
  return (
    <section
      id={stage.id}
      aria-labelledby={`${stage.id}-heading`}
      className={cn("scroll-mt-24 rounded-2xl border bg-card/40 p-4 md:p-6", state === "now" && "border-2 border-foreground bg-card")}
    >
      <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pg-ink text-pg-accent">
              <stage.Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{stage.kicker}</p>
              <h4 id={`${stage.id}-heading`} className="text-xl font-bold tracking-tight text-foreground">
                {stage.label}
              </h4>
            </div>
          </div>
          <p className="mt-3 font-medium text-foreground">{stage.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{stage.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            {state === "now" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pg-ink px-2.5 py-1 text-xs font-semibold text-pg-accent">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> You are here
              </span>
            )}
            {state === "done" && (
              <span className="inline-flex items-center gap-1 font-medium text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {stage.number ? "Lesson done" : "Done"}
              </span>
            )}
            {state === "locked" && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Lesson not reached yet
              </span>
            )}
            {action && (
              <Button asChild size="sm" variant={state === "now" ? "default" : "outline"} className="gap-1.5">
                <Link to={action.to}>
                  {action.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </div>
        </div>
        <div className="min-w-0">
          <p className="mb-2 flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-foreground">{stage.topics.length === 1 ? "Topic" : "Topics"} in this part</span>
            <span className="text-muted-foreground">
              {doneCount} of {stage.topics.length} done
            </span>
          </p>
          <ul className={cn("grid gap-3", stage.topics.length > 1 && "sm:grid-cols-2")}>
            {stage.topics.map((t) => (
              <li key={t.id}>
                <TopicCard topic={t} done={done.has(t.id)} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

const Words: React.FC<{ words: typeof GLOSSARY }> = ({ words }) => (
  <dl className="grid gap-x-8 rounded-2xl border bg-card px-5 py-2 md:grid-cols-2">
    {words.map((g) => (
      <div key={g.term} className="border-b py-3 last:border-b-0">
        <dt className="text-sm font-semibold text-foreground">{g.term}</dt>
        <dd className="mt-0.5 text-sm text-muted-foreground">
          {g.meaning}{" "}
          <Link to={topicPath(g.topic)} className="whitespace-nowrap font-medium text-foreground underline underline-offset-4" aria-label={`Know more: ${g.term}`}>
            Know more
          </Link>
        </dd>
      </div>
    ))}
  </dl>
);

const LearningCentrePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useProfile();
  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  const [done, setDone] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const { hash } = useLocation();
  const introDone = useIntroDone();
  const place = useBeginnerPlace(user?.id);

  // "/learn#settings" opens the page at that lesson, and stays at it once the lessons' buttons have come in
  const placeKnown = place !== undefined;
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [hash, placeKnown]);

  useEffect(() => {
    setDone(readLearned(user?.id));
  }, [user?.id]);

  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "Learning centre" }]);
    return () => setBreadcrumbs(null);
  }, [setBreadcrumbs]);

  const goTo = (target: WalkthroughTarget) => {
    let projectId: string | null = null;
    try {
      projectId = localStorage.getItem(lastProjectKey(user?.id));
    } catch {
      projectId = null;
    }
    if (target === "overview" || !projectId) {
      navigate("/dashboard");
      return;
    }
    navigate(target === "label" ? `/dataset/${projectId}` : `/dataset/${projectId}?step=${target}`);
  };

  const practise = (industry: string) => {
    try {
      localStorage.setItem(industryKey(user?.id), industry);
    } catch {
      // the overview just won't preselect it
    }
    navigate("/dashboard");
  };

  const wanted = query.trim().toLowerCase();
  const foundTopics = TOPICS.filter((t) => `${t.name} ${t.title} ${t.about} ${t.words}`.toLowerCase().includes(wanted));
  const foundWords = GLOSSARY.filter((g) => `${g.term} ${g.meaning}`.toLowerCase().includes(wanted));

  const total = TOPICS.length;
  const doneCount = TOPICS.filter((t) => done.has(t.id)).length;
  const nextTopic = TOPICS.find((t) => !done.has(t.id));

  /** Whether the student has done a step of Beginner, is at it, or can't open it yet; null while that isn't known */
  const stateOf = (id: string): StageState => {
    if (!place) return null;
    const at = stepIndexOf(id);
    if (place.finished || place.completed.includes(id)) return "done";
    return at === place.furthest ? "now" : at < place.furthest ? "open" : "locked";
  };
  const lessonPath = (id: string) => (place && stateOf(id) !== "locked" ? `/beginner/${place.sampleId}?step=${id}` : null);
  const lessonAction = (id: string) => {
    const to = lessonPath(id);
    return to ? { label: stateOf(id) === "now" ? "Continue this lesson" : "Open lesson", to } : undefined;
  };
  const lessonsDone = place ? (place.finished ? LESSON_STAGES.length : LESSON_STAGES.filter((s) => place.completed.includes(s.id)).length) : 0;
  const testState = stateOf("assessment");
  const testPath = lessonPath("assessment");
  const finalTest = BEGINNER_STEPS[BEGINNER_STEPS.length - 1];

  return (
    <motion.div className="mx-auto max-w-6xl space-y-10 p-4 md:p-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header + progress */}
      <section className="overflow-hidden rounded-2xl bg-pg-ink text-pg-text">
        <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_1fr] md:items-end md:p-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-pg-muted">Learning centre</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight md:text-4xl">
              Understand the ideas
              <br />
              <span className="text-pg-accent">behind every step.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-pg-muted md:text-base">
              Every concept from your lessons has its own page here: the theory, a diagram to try, the formula with a worked
              example, and practice questions.
            </p>
          </div>
          <div className="rounded-xl border border-pg-line p-5">
            <p className="text-sm text-pg-muted">Your progress</p>
            <p className="mt-1 text-2xl font-bold">
              {doneCount} <span className="text-base font-normal text-pg-muted">of {total} topics done</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-pg-track">
              <div className="h-full rounded-full bg-pg-accent transition-all" style={{ width: `${(doneCount / total) * 100}%` }} />
            </div>
            {nextTopic ? (
              <Button asChild size="sm" className="mt-4 h-auto min-h-9 w-full gap-1.5 whitespace-normal bg-pg-accent py-2 text-pg-ink hover:bg-pg-accent/90">
                <Link to={topicPath(nextTopic.id)}>
                  {doneCount === 0 ? "Start with" : "Next:"} {nextTopic.name} <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <p className="mt-4 text-sm font-medium text-pg-accent">All topics done. Nice work!</p>
            )}
          </div>
        </div>
      </section>

      {/* Topics */}
      <section aria-labelledby="topics-heading" className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="topics-heading" className="text-2xl font-bold tracking-tight text-foreground">
            Syllabus
            <span className="mt-1 block text-sm font-normal tracking-normal text-muted-foreground">
              The same order as your lessons. You can read any topic, whichever lesson you&apos;re at.
            </span>
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, for example “epoch”"
              className="pl-9"
              aria-label="Search the Learning centre"
            />
          </div>
        </div>
        {wanted ? (
          <div className="space-y-6">
            <p role="status" className="text-sm text-muted-foreground">
              {foundTopics.length + foundWords.length === 0
                ? `Nothing found for “${query.trim()}”. Try another word.`
                : `${foundTopics.length} ${foundTopics.length === 1 ? "topic" : "topics"} and ${foundWords.length} ${foundWords.length === 1 ? "word" : "words"} for “${query.trim()}”`}
            </p>
            {foundTopics.length > 0 && (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {foundTopics.map((t) => (
                  <li key={t.id}>
                    <TopicCard topic={t} done={done.has(t.id)} inSearch />
                  </li>
                ))}
              </ul>
            )}
            {foundWords.length > 0 && <Words words={foundWords} />}
          </div>
        ) : (
          <>
            <StageBlock
              stage={INTRODUCTION_STAGE}
              state={introDone ? "done" : null}
              done={done}
              action={{ label: "Open the Introduction", to: "/introduction" }}
            />
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  Beginner
                  <span className="mt-0.5 block text-sm font-normal tracking-normal text-muted-foreground">
                    {place ? `Your lessons: ${place.mission}. ${lessonsDone} of ${LESSON_STAGES.length} done.` : `${LESSON_STAGES.length} lessons and a final test.`}
                  </span>
                </h3>
                {place === null && (
                  <Button asChild size="sm" className="gap-1.5">
                    <Link to="/dashboard">
                      Start Beginner <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </div>
              {LESSON_STAGES.map((stage) => (
                <StageBlock key={stage.id} stage={stage} state={stateOf(stage.id)} done={done} action={lessonAction(stage.id)} />
              ))}
              <div className={cn("flex flex-wrap items-center gap-4 rounded-2xl border bg-card/40 p-4 md:p-6", testState === "now" && "border-2 border-foreground bg-card")}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pg-ink text-pg-accent">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 basis-52">
                  <h4 className="text-xl font-bold tracking-tight text-foreground">{finalTest.title}</h4>
                  <p className="text-sm text-muted-foreground">{finalTest.intro}</p>
                </div>
                {testState === "locked" && (
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Opens after the lessons
                  </span>
                )}
                {testState === "done" && (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-success">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Passed
                  </span>
                )}
                {testPath && (
                  <Button asChild size="sm" variant={testState === "now" ? "default" : "outline"} className="gap-1.5">
                    <Link to={testPath}>
                      Open the test <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Walkthrough */}
      <section aria-labelledby="walkthrough-heading">
        <h2 id="walkthrough-heading" className="text-xl font-semibold text-foreground">
          Your first project in 5 steps
        </h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-5">
          {WALKTHROUGH.map((w, i) => (
            <li key={w.title} className="flex flex-col rounded-xl border bg-card p-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pg-ink text-xs font-semibold text-pg-accent">
                {i + 1}
              </span>
              <p className="mt-3 text-sm font-semibold text-foreground">{w.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{w.text}</p>
              <button
                type="button"
                onClick={() => goTo(w.target)}
                className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-foreground underline-offset-4 hover:underline"
              >
                {w.action} <ArrowRight className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Practice */}
      <section aria-labelledby="practice-heading">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Practise</p>
        <h2 id="practice-heading" className="mt-1 text-xl font-semibold text-foreground">
          Try it on real factory photos
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRACTICE.map(({ industry, title, text, Icon }) => (
            <div key={industry} className="flex items-start gap-3 rounded-xl border bg-card p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                <Icon className="h-5 w-5 text-foreground" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
                <button
                  type="button"
                  onClick={() => practise(industry)}
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Open this mission <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Glossary */}
      <section aria-labelledby="glossary-heading">
        <h2 id="glossary-heading" className="text-xl font-semibold text-foreground">
          Words you&apos;ll meet, in plain English
        </h2>
        <div className="mt-4">
          <Words words={GLOSSARY} />
        </div>
      </section>
    </motion.div>
  );
};

export default LearningCentrePage;
