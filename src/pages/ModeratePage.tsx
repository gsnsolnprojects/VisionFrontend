import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Lock } from "lucide-react";
import { AuthenticatedImage } from "@/components/AuthenticatedImage";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/pages/ErrorState";
import { LoadingState } from "@/components/pages/LoadingState";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { StepGuide } from "@/components/playground/StepGuide";
import { PhotoCountSelect, photoCountsFor } from "@/components/samples/PhotoCountSelect";
import { BILLING_ROUTE, usePlanAccess } from "@/contexts/plan-access-context";
import { useToast } from "@/hooks/use-toast";
import { getLevels, missionLabel, MODERATE, type LevelProgress } from "@/lib/api/levels";
import { getSamples, sampleDatasetThumbnailUrl, startPractice, type SampleDataset } from "@/lib/api/samples";
import { cn } from "@/lib/utils";

/**
 * Moderate's first screen (/moderate, ?sample= picks one): the student chooses one of GSN's datasets
 * and how many of its photos to label. That opens a practice space, where the level goes on
 * (/dataset/:id). It isn't a project, so it doesn't use the plan's project.
 */

const LEVEL_STEPS = ["Warm-up (optional)", "Label", "Train", "Test", "Report"];

const ModeratePage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const planAccess = usePlanAccess();
  const [samples, setSamples] = useState<SampleDataset[] | null>(null);
  const [started, setStarted] = useState<LevelProgress[]>([]);
  const [failed, setFailed] = useState(false);
  const [sampleId, setSampleId] = useState(searchParams.get("sample") ?? "");
  const [pickedCount, setPickedCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setFailed(false);
    Promise.all([getSamples(), getLevels()])
      .then(([{ datasets }, { levels }]) => {
        const usable = datasets.filter((d) => (d.photosToLabel ?? 0) > 0);
        setSamples(usable);
        setStarted(levels.filter((l) => l.level === MODERATE && l.projectExists));
        setSampleId((current) => (usable.some((d) => d.id === current) ? current : usable[0]?.id ?? ""));
      })
      .catch(() => setFailed(true));
  };
  useEffect(load, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    setBreadcrumbs([{ label: "Overview", href: "/dashboard" }, { label: "Moderate" }]);
    return () => setBreadcrumbs(null);
  }, [setBreadcrumbs]);

  if (failed) return <ErrorState title="Couldn't open Moderate" message="Please try again." onRetry={load} />;
  if (!samples || (planAccess.loading && !planAccess.data)) return <LoadingState message="Opening Moderate..." />;

  const allowed = planAccess.data?.access?.features?.trainOnOwnDatasets ?? false;
  const sample = samples.find((s) => s.id === sampleId);
  /** The student's space for a sample, if they have one */
  const spaceFor = (s: SampleDataset) => started.find((l) => l.sample?.trim().toLowerCase() === s.project.trim().toLowerCase());
  const current = sample && spaceFor(sample);
  // Work from before Moderate had practice spaces: it isn't tied to a sample card
  const others = started.filter((l) => !samples.some((s) => spaceFor(s) === l));

  // The count carries over to another sample when that one has enough photos; the fewest otherwise
  const available = sample?.photosToLabel ?? 0;
  const counts = photoCountsFor(available);
  const photoCount = pickedCount && counts.includes(pickedCount) ? pickedCount : counts[0] ?? null;

  const start = async () => {
    if (!sample) return;
    setBusy(true);
    try {
      const { projectId, images } = await startPractice(sample.id, photoCount);
      if (images) toast({ title: "Your practice is ready", description: `${images} photos to label are being prepared. Warm up first if you like.` });
      navigate(`/dataset/${projectId}${images ? "?step=practice" : ""}`);
    } catch (err) {
      toast({ title: "Couldn't start the practice", description: (err as Error).message, variant: "destructive" });
      setBusy(false);
    }
  };

  return (
    <motion.div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Moderate</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Practise on GSN&apos;s photos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Label real inspection photos and train a real model on them. You can leave and continue any time.
        </p>
      </div>

      <ol className="flex flex-wrap gap-2" aria-label="Steps in this level">
        {LEVEL_STEPS.map((step, i) => (
          <li key={step} className="rounded-full border px-3 py-1 text-xs text-muted-foreground">
            {i + 1}. {step}
          </li>
        ))}
      </ol>

      {!allowed ? (
        <section className="rounded-2xl border bg-card p-5 md:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Lock className="h-4 w-4" aria-hidden="true" /> Your plan doesn&apos;t include this level
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Moderate needs a plan that lets you train a model.</p>
          <Button className="mt-4 gap-1.5" onClick={() => navigate(BILLING_ROUTE)}>
            See plans <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      ) : samples.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">GSN&apos;s datasets aren&apos;t available right now. Please try again later.</p>
      ) : (
        <section className="space-y-5 rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="choose-heading">
          <h2 id="choose-heading" className="text-xl font-semibold text-foreground">
            Choose a dataset
          </h2>
          <StepGuide
            what="Pick the parts you want to inspect. GSN's labels don't come with the photos: you draw them yourself."
            why="Your labels decide how good the model gets, so this is where you learn the most. It's practice and doesn't use your project."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="GSN dataset">
            {samples.map((s) => {
              const selected = s.id === sampleId;
              const space = spaceFor(s);
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={busy}
                  onClick={() => setSampleId(s.id)}
                  className={cn(
                    "overflow-hidden rounded-xl border bg-background/40 text-left transition-colors hover:border-ring/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected && "border-ring bg-secondary/60 ring-1 ring-ring"
                  )}
                >
                  <span className="relative block aspect-[4/3] bg-pg-ink">
                    <AuthenticatedImage src={sampleDatasetThumbnailUrl(s.id)} alt="" className="h-full w-full object-cover" />
                    {selected && (
                      <span className="absolute right-2 top-2 rounded-full bg-card p-1 text-ring">
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="block p-3">
                    <span className="block font-semibold text-foreground">{s.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {space ? (space.finishedAt ? "Finished" : "Started") : `${s.photosToLabel} photos to choose from`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {current ? (
              <Button className="gap-1.5" onClick={() => navigate(`/dataset/${current.projectId}`)}>
                {current.finishedAt ? "Open it again" : "Continue"} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                {photoCount && <PhotoCountSelect available={available} value={photoCount} onChange={setPickedCount} disabled={busy} />}
                <Button className="gap-1.5" disabled={busy || !sample} onClick={() => void start()}>
                  Start practice {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                </Button>
                <span className="text-xs text-muted-foreground">Fewer photos are quicker to label. You can make extra copies of them later.</span>
              </>
            )}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="others-heading">
          <h2 id="others-heading" className="text-lg font-semibold text-foreground">Your other work on GSN&apos;s photos</h2>
          <ul className="mt-3 space-y-2">
            {others.map((l) => (
              <li key={l.mission} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background/40 px-4 py-3">
                <span className="min-w-0 truncate text-sm font-medium text-foreground">{missionLabel(l.mission)}</span>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate(`/dataset/${l.projectId}`)}>
                  Open <ArrowRight className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </motion.div>
  );
};

export default ModeratePage;
