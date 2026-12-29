import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/pages/LoadingState";
import { guidedMissionForSample } from "@/components/dashboard/IndustryPicker";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { ConfidenceStep } from "@/components/beginner/ConfidenceStep";
import { DatasetStep } from "@/components/beginner/DatasetStep";
import { ExamplesStep } from "@/components/beginner/ExamplesStep";
import { FactoryStep } from "@/components/beginner/FactoryStep";
import { FinalTest } from "@/components/beginner/FinalTest";
import { LabellingStep, WhichBox } from "@/components/beginner/LabellingStep";
import { QuickQuestion, QuickQuestions } from "@/components/beginner/lessonKit";
import { useLessonPhotos, type SampleFile } from "@/components/beginner/lessonPhotos";
import { MachineStep } from "@/components/beginner/MachineStep";
import { ProductProblem } from "@/components/beginner/ProductProblem";
import { productFor } from "@/components/beginner/products";
import { ProblemStep } from "@/components/beginner/ProblemStep";
import { factoryQuestion, PASS_AT, QUICK_QUESTIONS, TEST_QUESTIONS } from "@/components/beginner/questions";
import { EightOfTen, ResultsStep } from "@/components/beginner/ResultsStep";
import { SettingsStep } from "@/components/beginner/SettingsStep";
import { BEGINNER_STEPS, JOURNEY, stepIndexOf, type LessonId, type StepId } from "@/components/beginner/steps";
import { storyFor } from "@/components/beginner/stories";
import { TrainingStep } from "@/components/beginner/TrainingStep";
import { VariationsStep } from "@/components/beginner/VariationsStep";
import { apiRequest } from "@/lib/api/config";
import { BEGINNER, saveLevelProgress, startLevel } from "@/lib/api/levels";
import { getSamples, type SampleDataset, type SampleModel } from "@/lib/api/samples";
import { cn } from "@/lib/utils";

/**
 * Beginner (/beginner/:sampleId): eleven short lessons and a final test on a GSN sample. Nothing is
 * labelled, trained or tested here: that's Moderate. It needs no project, so it never counts towards
 * the plan. A step opens once the ones before it are done.
 */

const LAST = BEGINNER_STEPS.length - 1;

const BeginnerPage: React.FC = () => {
  const { sampleId = "" } = useParams<{ sampleId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sample, setSample] = useState<SampleDataset | null>(null);
  const [model, setModel] = useState<SampleModel | null>(null);
  const [files, setFiles] = useState<SampleFile[] | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** The lesson on screen has reached its last scene */
  const [talkOver, setTalkOver] = useState(false);
  const guided = sample ? guidedMissionForSample(sample.project) : null;
  const mission = guided?.mission.title ?? sample?.name ?? "";
  const photos = useLessonPhotos(sampleId, files);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setSample(null);
    setFiles(null);
    (async () => {
      try {
        const [{ datasets, models }, json] = await Promise.all([
          getSamples(),
          apiRequest<{ files: Record<string, unknown>[] }>(`/dataset/${encodeURIComponent(sampleId)}/files?type=image&limit=5000`),
        ]);
        const found = datasets.find((d) => d.id === sampleId);
        if (!found) throw new Error("This GSN sample isn't available right now.");
        const mapped = guidedMissionForSample(found.project);
        const { level } = await startLevel({
          level: BEGINNER,
          mission: mapped?.mission.title ?? found.name,
          industry: mapped?.industryName ?? found.industry,
          sample: found.project,
        });
        if (cancelled) return;
        // GSN's model for this sample: one trained on this very version first, as the server picks it
        const wanted = found.project.trim().toLowerCase();
        const best = models
          .filter((m) => m.project.trim().toLowerCase() === wanted && m.modelType !== "RF_DETR")
          .sort(
            (a, b) =>
              Number(b.datasetVersion === found.version) - Number(a.datasetVersion === found.version) ||
              (b.mAP50 ?? 0) - (a.mAP50 ?? 0)
          )[0];
        setSample(found);
        setModel(best ?? null);
        setCompleted(level.completedSteps);
        setFinished(!!level.finishedAt);
        setBestScore(level.assessmentScore);
        setFiles(
          (json.files ?? []).map((f) => ({
            id: String(f._id ?? f.id ?? f.storedName),
            storedName: String(f.storedName ?? ""),
            originalName: String(f.originalName ?? f.storedName ?? ""),
            folder: (f.folder as string) ?? null,
          }))
        );
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sampleId]);

  const firstOpen = BEGINNER_STEPS.findIndex((s) => !completed.includes(s.id));
  /** The furthest step the student may open: the first one not done yet. A finished level is all open. */
  const furthest = finished || firstOpen === -1 ? LAST : firstOpen;
  const asked = stepIndexOf(searchParams.get("step"));
  const stepIndex = asked !== -1 && asked <= furthest ? asked : finished ? 0 : furthest;
  const step = BEGINNER_STEPS[stepIndex];

  // Keep the step in the address
  const loaded = !!sample && !!files;
  useEffect(() => {
    if (loaded && (asked === -1 || asked > furthest)) setSearchParams({ step: step.id }, { replace: true });
  }, [loaded, asked, furthest, step.id, setSearchParams]);

  // Every step starts at the top of the page, with its button in view in the row of steps
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!loaded) return;
    window.scrollTo({ top: 0 });
    const button = current.current;
    const row = button?.parentElement;
    if (button && row) row.scrollLeft = button.offsetLeft - row.clientWidth / 2 + button.clientWidth / 2;
  }, [sampleId, step.id, loaded]);

  const goTo = useCallback((next: StepId) => setSearchParams({ step: next }), [setSearchParams]);

  const finishStep = (id: LessonId) => {
    if (completed.includes(id)) return;
    setCompleted((prev) => [...prev, id]);
    saveLevelProgress({ mission, step: id });
  };

  const saveScore = (score: number) => {
    setBestScore((prev) => Math.max(prev ?? 0, score));
    if (score * TEST_QUESTIONS.length >= PASS_AT - 0.001) {
      setCompleted((prev) => (prev.includes("assessment") ? prev : [...prev, "assessment"]));
      setFinished(true);
    }
    saveLevelProgress({ mission, step: "assessment", assessmentScore: score });
  };

  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "Beginner" }, ...(mission ? [{ label: mission }] : [])]);
    return () => setBreadcrumbs(null);
  }, [mission, setBreadcrumbs]);

  if (error) {
    return (
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Couldn&apos;t open Beginner: {error}</p>
      </div>
    );
  }
  if (!sample || !files) return <LoadingState message="Opening Beginner..." />;

  const story = storyFor(sample.project);
  const doneCount = BEGINNER_STEPS.filter((s) => completed.includes(s.id)).length;
  const lesson = step.id === "assessment" ? null : step.id;
  const solved = finished || completed.includes(step.id);
  const trainPhotos = files.filter((f) => f.folder === "train").length || files.length;

  const questionVisual: Partial<Record<LessonId, React.ReactNode>> = {
    labelling: photos && photos.examples.length > 0 ? <WhichBox photos={photos} /> : undefined,
    results: <EightOfTen />,
  };
  const product = productFor(sample.project);
  const asks = lesson && (lesson === "problem" && product ? factoryQuestion(product.one, product.many) : QUICK_QUESTIONS[lesson]);
  const question =
    lesson && asks && (Array.isArray(asks) ? (
      <QuickQuestions questions={asks} onSolved={() => finishStep(lesson)} />
    ) : (
      <QuickQuestion question={asks} visual={questionVisual[lesson]} onSolved={() => finishStep(lesson)} />
    ));
  /** Where this lesson belongs in the journey the second one shows */
  const part = JOURNEY.findIndex((j) => lesson && j.lessons.includes(lesson));

  // Every lesson is told scene by scene, with the question after its last one
  const telling = { seenAll: solved, onLast: setTalkOver, children: question };
  const lessons: Record<LessonId, () => React.ReactNode> = {
    problem: () => (product ? <ProductProblem {...telling} product={product} photos={photos} story={story} /> : <ProblemStep {...telling} photos={photos} story={story} />),
    machine: () => <MachineStep {...telling} story={story} />,
    examples: () => <ExamplesStep {...telling} photos={photos} story={story} product={product} total={files.length} />,
    dataset: () => <DatasetStep {...telling} sampleId={sampleId} files={files} photos={photos} />,
    labelling: () => <LabellingStep {...telling} photos={photos} product={product} />,
    variations: () => <VariationsStep {...telling} photos={photos} />,
    training: () => <TrainingStep {...telling} photos={photos} project={sample.project} />,
    settings: () => <SettingsStep {...telling} photos={photos} trainPhotos={trainPhotos} />,
    results: () => <ResultsStep {...telling} photos={photos} model={model} project={sample.project} story={story} product={product} />,
    confidence: () => <ConfidenceStep {...telling} />,
    factory: () => <FactoryStep {...telling} story={story} product={product} />,
  };
  return (
    <motion.div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Beginner · {guided?.industryName ?? sample.industry}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground md:text-3xl">{mission}</h1>
      </div>

      {finished && (
        <section className="flex flex-col gap-3 rounded-2xl border border-success bg-success/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex flex-wrap items-center gap-x-2 text-lg font-semibold text-foreground">
              <Check className="h-5 w-5 text-success" aria-hidden="true" /> Beginner complete
              {bestScore !== null && (
                <span className="text-sm font-medium text-muted-foreground">
                  Best test score {Math.round(bestScore * TEST_QUESTIONS.length)} of {TEST_QUESTIONS.length}
                </span>
              )}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Next, in Moderate, you label real photos yourself and train a real model on them. Every lesson here stays open.
            </p>
          </div>
          <Button className="shrink-0 gap-1.5" onClick={() => navigate(`/moderate?sample=${encodeURIComponent(sampleId)}`)}>
            Go to Moderate <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      )}

      <nav aria-label="Beginner steps">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">
            Step {stepIndex + 1} of {BEGINNER_STEPS.length}
          </span>
          <span className="text-muted-foreground">{finished ? "All lessons open" : `${doneCount} done`}</span>
        </div>
        <div className="relative flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {BEGINNER_STEPS.map((s, i) => {
            const done = completed.includes(s.id);
            const locked = i > furthest;
            const now = i === stepIndex;
            return (
              <button
                key={s.id}
                ref={now ? current : undefined}
                type="button"
                disabled={locked}
                onClick={() => goTo(s.id)}
                aria-current={now ? "step" : undefined}
                className={cn(
                  "flex min-w-[5.25rem] flex-1 flex-col items-start gap-1.5 rounded-xl border px-2 py-2 text-left text-xs xl:min-w-fit transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  now ? "border-ring bg-secondary font-semibold text-foreground" : "bg-card text-muted-foreground",
                  !locked && !now && "hover:border-ring hover:text-foreground",
                  locked && "cursor-not-allowed opacity-60"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                    done ? "bg-success text-white" : now ? "bg-foreground text-background" : "border"
                  )}
                >
                  {done ? <Check className="h-3 w-3" aria-label="Done" /> : locked ? <Lock className="h-2.5 w-2.5" aria-label="Locked" /> : i + 1}
                </span>
                <span className="whitespace-nowrap text-[11px] 2xl:text-xs">{s.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <motion.section
        key={step.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8 rounded-2xl border bg-card p-4 md:p-7"
        aria-labelledby="lesson-heading"
      >
        <header className="flex items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pg-ink text-pg-accent sm:flex">
            <step.Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 id="lesson-heading" className="text-2xl font-bold tracking-tight text-foreground">
              {step.title}
            </h2>
            <p className="mt-0.5 text-muted-foreground">{step.intro}</p>
          </div>
        </header>

        {part !== -1 && (
          <ol className="!mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground sm:text-sm" aria-label="Where you are in the journey">
            {JOURNEY.map((j, i) => (
              <li key={j.name} aria-current={i === part ? "step" : undefined} className={cn("flex items-center gap-1.5", i !== part && "hidden sm:flex")}>
                {i > 0 && <ArrowRight className="hidden h-3.5 w-3.5 opacity-50 sm:block" aria-hidden="true" />}
                <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1", i === part ? "bg-pg-ink font-semibold text-pg-text" : i < part && "text-foreground")}>
                  {i < part ? <Check className="h-3.5 w-3.5 text-success" aria-label="Done" /> : <j.Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                  {j.name}
                </span>
              </li>
            ))}
          </ol>
        )}

        {lesson ? (
          lessons[lesson]()
        ) : (
          <FinalTest best={bestScore} onScore={saveScore} onOpenLesson={goTo} />
        )}

        <div className={cn("flex flex-wrap items-center justify-between gap-3 border-t pt-5", !(solved && talkOver) && stepIndex === 0 && "hidden")}>
          <Button variant="outline" className="gap-1.5" disabled={stepIndex === 0} onClick={() => goTo(BEGINNER_STEPS[stepIndex - 1].id)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {stepIndex === 0 ? "Back" : `Back: ${BEGINNER_STEPS[stepIndex - 1].label}`}
          </Button>
          {/* The lesson has its own buttons: this one waits for its last scene and the answer, on every visit */}
          {lesson && solved && talkOver && (
            <Button className="gap-1.5" onClick={() => goTo(BEGINNER_STEPS[stepIndex + 1].id)}>
              Next: {BEGINNER_STEPS[stepIndex + 1].label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
};

export default BeginnerPage;
