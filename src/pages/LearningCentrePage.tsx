import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, CupSoda, Cpu, Hammer, Pill, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { GLOSSARY, WALKTHROUGH, type WalkthroughTarget } from "@/components/learning/learningContent";
import { readLearned } from "@/components/learning/learnState";
import { CHAPTERS, TOPICS, topicPath, type TopicInfo } from "@/components/learning/topics";
import { useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

/**
 * Playground Learning centre (/learn): every concept of the course as a full page, in six chapters
 * with a search, progress saved per student in this browser, a five-step walkthrough linked to the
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
const TopicCard: React.FC<{ topic: TopicInfo; done: boolean }> = ({ topic, done }) => (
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
  </Link>
);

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
            All topics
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
                    <TopicCard topic={t} done={done.has(t.id)} />
                  </li>
                ))}
              </ul>
            )}
            {foundWords.length > 0 && <Words words={foundWords} />}
          </div>
        ) : (
          CHAPTERS.map((chapter, i) => {
            const topics = TOPICS.filter((t) => t.chapter === chapter.id);
            return (
              <div key={chapter.id}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    {i + 1}. {chapter.title}
                    <span className="mt-0.5 block text-sm font-normal text-muted-foreground">{chapter.blurb}</span>
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    {topics.filter((t) => done.has(t.id)).length} of {topics.length} done
                  </span>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {topics.map((t) => (
                    <li key={t.id}>
                      <TopicCard topic={t} done={done.has(t.id)} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </section>

      {/* Introduction */}
      <section aria-labelledby="introduction-heading" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
        <div className="min-w-0 flex-1 basis-72">
          <h2 id="introduction-heading" className="font-semibold text-foreground">
            Introduction: what can vision AI do?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A few short screens to try: be the inspector, see where it&apos;s used, and meet the four types of AI model.
          </p>
        </div>
        <Button variant="outline" className="gap-1.5" onClick={() => navigate("/introduction")}>
          Open the Introduction <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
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
