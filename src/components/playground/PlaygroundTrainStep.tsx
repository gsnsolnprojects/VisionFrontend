import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Gauge, HelpCircle, Layers, Loader2, Play, Rabbit, Sparkles, Trash2, Turtle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, apiUrl, getAuthHeaders } from "@/lib/api/config";
import { getLearningProgress } from "@/lib/api/dashboard";
import { notifyProgressSaved } from "@/lib/api/badges";
import { getLevels, saveLevelProgress } from "@/lib/api/levels";
import { GuidedTour, useFirstTimeTour } from "./GuidedTour";
import { PROJECT_TRAIN_TOUR } from "./projectGuides";
import { TRAINING_JOURNEY } from "./trainingJourney";
import { TrainingWaitCard } from "./TrainingWaitCard";
import { TrainingProgressCard } from "./TrainingProgressCard";
import { getModelQuota, type ModelQuota } from "@/lib/api/models";
import type { PlanLimits } from "@/lib/api/subscription";
import { cn } from "@/lib/utils";
import { adviseTraining } from "./trainingAdvice";
import { AdviceBadge, AdviceLine, DatasetCheck, SuggestedSettings, useDatasetFacts } from "./TrainingCoach";

/**
 * Step 2 of a Playground project: train a model on the project's dataset. Written for students
 * who have never trained a model: what will happen, the one choice that matters (model size),
 * live progress explained in plain words, and the models trained so far.
 */

type JobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

interface JobState {
  jobId: string;
  status: JobStatus;
  currentEpoch: number;
  totalEpochs: number;
  percent: number;
  mAP50: number | null;
  error: string | null;
  /** Queued, and AWS has no GPU computer free right now */
  noGpu: boolean;
  /** While it waits: since when, the next try, and about how long once a GPU is found */
  queuedAt: string | null;
  nextTryAt: string | null;
  startupMinutes: number | null;
  trainMinutes: number | null;
}

interface TrainedModel {
  modelId: string;
  modelVersion: string;
  isLinkedSample?: boolean;
  createdAt: string;
  metrics: { mAP50: number | null; precision: number | null; recall: number | null };
}

const SIZES = [
  {
    key: "base-v8n",
    letter: "n",
    name: "Nano",
    Icon: Rabbit,
    blurb: "Fastest to train. A great first try.",
  },
  {
    key: "base-v8s",
    letter: "s",
    name: "Small",
    Icon: Turtle,
    blurb: "Takes longer, usually spots defects a little better.",
  },
];

/** What a run uses unless the student changes it, and the limits (the server checks the same) */
const DEFAULT_SETTINGS = { epochs: "50", batchSize: "8", imgSize: "640", learningRate: "0.002" };
const BATCH_SIZES = [4, 8, 16, 32];
const IMAGE_SIZES = [320, 416, 512, 640, 800, 960, 1280];

const settingsProblem = (s: typeof DEFAULT_SETTINGS) => {
  const epochs = Number(s.epochs);
  const learningRate = Number(s.learningRate);
  if (!Number.isInteger(epochs) || epochs < 1 || epochs > 200) return "Epochs must be a whole number from 1 to 200.";
  if (!s.learningRate.trim() || !(learningRate >= 0.0001 && learningRate <= 0.01)) return "Learning rate must be from 0.0001 to 0.01.";
  if (Number(s.batchSize) * (Number(s.imgSize) / 640) ** 2 > 32) return "That batch size needs too much memory at this image size. Choose a smaller one.";
  return null;
};

/**
 * Set to false to show "Training opens soon" instead of queuing jobs (e.g. while the training
 * servers are down), so runs and model slots aren't used up for nothing.
 */
const TRAINING_AVAILABLE = true;

/** Labelled photos needed before training (the server checks the same number) */
const MIN_LABELLED = 20;

const jobKey = (projectId: string) => `visionm_playground_training_${projectId}`;

const percent = (v: number | null | undefined) => (typeof v === "number" ? `${Math.round(v * 100)}%` : "—");

/** Plain-words reading of mAP50 for students */
const scoreWords = (mAP50: number | null | undefined) => {
  if (typeof mAP50 !== "number") return "No score yet";
  if (mAP50 >= 0.8) return "Very good at finding the defects";
  if (mAP50 >= 0.6) return "Good, with some misses";
  if (mAP50 >= 0.4) return "Learning, still misses quite a few";
  return "Needs more or better examples";
};

export const PlaygroundTrainStep: React.FC<{
  projectId: string;
  companyName: string;
  projectName: string;
  datasetId: string;
  isSample: boolean;
  classNames: string[];
  counts: { training: number; validation: number; test: number; labelled: number };
  /** the photos it learns from, so the suggestions can read their labels */
  trainFileIds?: string[];
  /** extra copies (augmentation) are in the training photos */
  augmented?: boolean;
  limits: PlanLimits | null | undefined;
  onTestModel: () => void;
  /** the level's mission, which remembers the training run */
  missionName: string;
  /** in a level: walks the student through training */
  guided?: boolean;
}> = ({ projectId, companyName, projectName, datasetId, isSample, classNames, counts, trainFileIds = [], augmented = false, limits, onTestModel, missionName, guided = false }) => {
  const { toast } = useToast();
  const [size, setSize] = useState(SIZES[0].key);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [job, setJob] = useState<JobState | null>(null);
  const [starting, setStarting] = useState(false);
  const [runsUsed, setRunsUsed] = useState<number | null>(null);
  const [quota, setQuota] = useState<ModelQuota | null>(null);
  const [models, setModels] = useState<TrainedModel[] | null>(null);
  const [modelToDelete, setModelToDelete] = useState<TrainedModel | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmStart, setConfirmStart] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const pollTimer = useRef<number | null>(null);
  const [showTour, setShowTour] = useFirstTimeTour("l2_train", guided && models !== null);

  const runLimit = typeof limits?.trainingRunsPerMonth === "number" ? limits.trainingRunsPerMonth : null;
  const runsLeft = runLimit === null || runsUsed === null ? null : Math.max(0, runLimit - runsUsed);
  const modelsFull = !!quota?.limited && typeof quota.limit === "number" && (quota.used ?? 0) >= quota.limit;
  const busy = job?.status === "queued" || job?.status === "running";

  // Suggestions worked out from this dataset and the settings picked
  const { facts, loading: factsLoading, classIndex } = useDatasetFacts(datasetId, trainFileIds, counts.training, augmented);
  const sizeLetter = (SIZES.find((s) => s.key === size)?.letter ?? "n") as "n" | "s";
  const choice = {
    size: sizeLetter,
    epochs: Number(settings.epochs) || 0,
    batchSize: Number(settings.batchSize),
    imgSize: Number(settings.imgSize),
    learningRate: Number(settings.learningRate) || 0,
  };
  const advice = adviseTraining(facts, choice);
  const canPickSize = (letter: string) => !quota?.sizes || quota.sizes.includes(letter);
  const applySuggested = () => {
    const s = advice.suggested;
    const key = SIZES.find((x) => x.letter === s.size && canPickSize(x.letter))?.key;
    if (key) setSize(key);
    setSettings({ epochs: String(s.epochs), batchSize: String(s.batchSize), imgSize: String(s.imgSize), learningRate: String(s.learningRate) });
    setShowSettings(true);
  };

  const loadModels = useCallback(async () => {
    try {
      const q = new URLSearchParams({ company: companyName, project: projectName });
      const json = await apiRequest<{ models: TrainedModel[] }>(`/models?${q}`);
      setModels(json.models.filter((m) => !m.isLinkedSample));
    } catch {
      setModels([]);
    }
  }, [companyName, projectName]);

  const loadAllowance = useCallback(() => {
    getLearningProgress()
      .then((p) => setRunsUsed(p.trainingRunsThisMonth ?? null))
      .catch(() => undefined);
    getModelQuota(projectName)
      .then(setQuota)
      .catch(() => undefined);
  }, [projectName]);

  useEffect(() => {
    void loadModels();
    loadAllowance();
  }, [loadModels, loadAllowance]);

  // Deleting a model frees a slot (customers keep a limited number)
  const deleteModel = async (m: TrainedModel) => {
    setModelToDelete(null);
    setDeletingId(m.modelId);
    try {
      await apiRequest(`/models/${encodeURIComponent(m.modelId)}`, { method: "DELETE", maxRetries: 1 });
      toast({ title: `${m.modelVersion} deleted`, description: "You can train a new model now." });
      void loadModels();
      loadAllowance();
    } catch (err) {
      toast({ title: "Couldn't delete the model", description: (err as Error).message, variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  // ---- Follow a training job ----
  const poll = useCallback(
    async (jobId: string) => {
      try {
        const s = await apiRequest<{
          status: JobStatus;
          progress?: { currentEpoch?: number; totalEpochs?: number; progressPercent?: number };
          metrics?: { mAP50?: number };
          finalMetrics?: { mAP50?: number };
          error?: string | { message?: string } | null;
          noGpuAvailable?: boolean;
          queuedAt?: string;
          gpuNextTryAt?: string;
          startupMinutes?: number;
          estimatedTrainingMinutes?: number;
        }>(`/train/${encodeURIComponent(jobId)}/status`, { maxRetries: 1 });
        const next: JobState = {
          jobId,
          status: s.status,
          currentEpoch: s.progress?.currentEpoch ?? 0,
          totalEpochs: s.progress?.totalEpochs ?? 0,
          percent: s.progress?.progressPercent ?? 0,
          mAP50: s.finalMetrics?.mAP50 ?? s.metrics?.mAP50 ?? null,
          error: typeof s.error === "string" ? s.error : s.error?.message ?? null,
          noGpu: !!s.noGpuAvailable,
          queuedAt: s.queuedAt ?? null,
          nextTryAt: s.gpuNextTryAt ?? null,
          startupMinutes: s.startupMinutes ?? null,
          trainMinutes: s.estimatedTrainingMinutes ?? null,
        };
        // Keep the start time if the server leaves it out, so the startup bar doesn't jump back
        setJob((prev) => (prev?.jobId === jobId && !next.queuedAt ? { ...next, queuedAt: prev.queuedAt } : next));
        if (next.status === "completed") notifyProgressSaved();
        if (next.status === "completed" || next.status === "failed" || next.status === "cancelled") {
          try {
            localStorage.removeItem(jobKey(projectId));
          } catch {
            // ignore
          }
          void loadModels();
          loadAllowance();
          return;
        }
        pollTimer.current = window.setTimeout(() => void poll(jobId), 5000);
      } catch {
        pollTimer.current = window.setTimeout(() => void poll(jobId), 10000);
      }
    },
    [projectId, loadModels, loadAllowance]
  );

  useEffect(() => {
    let cancelled = false;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(jobKey(projectId));
    } catch {
      // ignore
    }
    if (saved) {
      void poll(saved);
    } else {
      // Another computer's run: the level remembers it, so its progress still shows here
      getLevels()
        .then(({ levels }) => {
          const running = levels.find((l) => l.mission === missionName && (l.training?.status === "queued" || l.training?.status === "running"));
          if (!cancelled && running?.trainingJobId) void poll(running.trainingJobId);
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
      if (pollTimer.current) window.clearTimeout(pollTimer.current);
    };
  }, [projectId, missionName, poll]);

  const start = async () => {
    setStarting(true);
    try {
      const res = await fetch(apiUrl("/train"), {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify({
          datasetId,
          projectId,
          modelType: "YOLO",
          modelKey: size,
          augmentationPreset: "none",
          hyperparameters: {
            epochs: Number(settings.epochs),
            batchSize: Number(settings.batchSize),
            imgSize: Number(settings.imgSize),
            learningRate: Number(settings.learningRate),
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || json.error || `Couldn't start training (${res.status})`);
      const jobId = String(json.jobId ?? json.job_id ?? "");
      if (!jobId) throw new Error("The server didn't return a training job.");
      try {
        localStorage.setItem(jobKey(projectId), jobId);
      } catch {
        // ignore
      }
      saveLevelProgress({ mission: missionName, trainingJobId: jobId });
      setJob({ jobId, status: "queued", currentEpoch: 0, totalEpochs: 0, percent: 0, mAP50: null, error: null, noGpu: false, queuedAt: new Date().toISOString(), nextTryAt: null, startupMinutes: null, trainMinutes: null });
      loadAllowance();
      void poll(jobId);
    } catch (err) {
      toast({ title: "Training didn't start", description: (err as Error).message, variant: "destructive" });
    } finally {
      setStarting(false);
    }
  };

  // Cancelling is free only while it waits and AWS has no GPU free; otherwise the run still counts
  const cancelIsFree = job?.status === "queued" && job.noGpu;

  const cancel = async () => {
    if (!job) return;
    setCancelling(true);
    try {
      const res = await apiRequest<{ countsAsRun?: boolean }>(`/train/${encodeURIComponent(job.jobId)}/cancel`, { method: "POST", maxRetries: 1 });
      if (pollTimer.current) window.clearTimeout(pollTimer.current);
      try {
        localStorage.removeItem(jobKey(projectId));
      } catch {
        // ignore
      }
      setJob((prev) => (prev ? { ...prev, status: "cancelled", error: null } : prev));
      notifyProgressSaved();
      toast({
        title: "Training cancelled",
        description: res.countsAsRun === false ? "You didn't lose a training run." : "This run still counts towards this month's training runs.",
      });
      loadAllowance();
    } catch (err) {
      toast({ title: "Couldn't cancel the training", description: (err as Error).message, variant: "destructive" });
      void poll(job.jobId);
    } finally {
      setCancelling(false);
      setConfirmCancel(false);
    }
  };

  const problem = settingsProblem(settings);
  const blockedReason = !TRAINING_AVAILABLE
    ? null
    : problem
      ? problem
    : isSample
      ? "GSN's labelled samples are for viewing and testing. To train, choose \"Label this sample myself\" in the labelling step, or upload your own photos."
      : counts.labelled < MIN_LABELLED
      ? `Label more photos first (${counts.labelled} labelled so far): the model learns only from labelled photos.`
      : runsLeft === 0
        ? "You've used this month's training runs. They reset on the 1st."
        : modelsFull
          ? `You can keep ${quota?.limit} trained models. Delete one in Model Training to train a new one.`
          : null;

  // Which journey step is current: 0 before start, then 1-4
  const stage = !job
    ? 0
    : job.status === "queued"
      ? 1
      : job.status === "running"
        ? job.currentEpoch > 0
          ? 3
          : 2
        : job.status === "completed"
          ? 5
          : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Train. Watch. Learn.</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Training means showing the computer your labelled photos many times until it can spot the defects by itself.
          </p>
        </div>
        {guided && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowTour(true)}>
            <HelpCircle className="h-4 w-4" aria-hidden="true" /> Show guide
          </Button>
        )}
      </div>
      {guided && <GuidedTour steps={PROJECT_TRAIN_TOUR} open={showTour} onClose={() => setShowTour(false)} />}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Setup */}
        <section className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="setup-heading">
          <div className="flex items-start justify-between gap-3">
            <h3 id="setup-heading" className="text-lg font-semibold text-foreground">
              Get ready to train
            </h3>
            <span className="rounded-md bg-secondary px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground">
              {isSample ? "GSN sample" : "Your images"}
            </span>
          </div>

          <dl data-tour="train-numbers" className="mt-4 divide-y text-sm">
            {[
              ["Photos it learns from (Training)", counts.training],
              ["Photos it checks itself on (Validation)", counts.validation],
              ["Photos kept aside for your test (Held-out test)", counts.test],
            ].map(([label, value]) => (
              <div key={label as string} className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold tabular-nums text-foreground">{value}</dd>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="text-muted-foreground">What it learns to find</dt>
              <dd className="flex flex-wrap justify-end gap-1.5">
                {classNames.length ? (
                  classNames.map((c) => (
                    <span key={c} className="rounded-full border px-2 py-0.5 text-xs text-foreground">
                      {c.replace(/_/g, " ")}
                    </span>
                  ))
                ) : (
                  <span className="text-muted-foreground">Your labels</span>
                )}
              </dd>
            </div>
          </dl>

          <fieldset data-tour="train-size" className="mt-5">
            <legend className="mb-2 text-sm font-medium text-foreground">Pick a model size</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {SIZES.filter((s) => !quota?.sizes || quota.sizes.includes(s.letter)).map(({ key, name, Icon, blurb }) => (
                <button
                  key={key}
                  type="button"
                  disabled={busy}
                  onClick={() => setSize(key)}
                  aria-pressed={size === key}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                    size === key ? "border-ring bg-secondary/60 ring-1 ring-ring" : "hover:border-ring/60"
                  )}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-foreground" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{name}</span>
                    <span className="block text-xs text-muted-foreground">{blurb}</span>
                  </span>
                </button>
              ))}
            </div>
            {!factsLoading && <AdviceLine advice={advice.size} />}
          </fieldset>

          <div className="mt-5">
            <DatasetCheck facts={facts} loading={factsLoading} classIndex={classIndex} advice={advice.dataset} />
          </div>

          <div data-tour="train-settings" className="mt-5 rounded-xl border p-4">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 text-left"
              aria-expanded={showSettings}
              onClick={() => setShowSettings((open) => !open)}
            >
              <span>
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  Training settings <AdviceBadge warnings={advice.warnings} loading={factsLoading} />
                </span>
                <span className="block text-xs text-muted-foreground">
                  {settings.epochs} epochs · batch {settings.batchSize} · image size {settings.imgSize} · learning rate {settings.learningRate}
                </span>
              </span>
              <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", showSettings && "rotate-180")} />
            </button>
            {showSettings && (
              <div className="mt-4 space-y-4">
                {!factsLoading && (
                  <SuggestedSettings
                    suggested={advice.suggested}
                    current={choice}
                    sizeName={(l) => SIZES.find((x) => x.letter === l)?.name ?? "Nano"}
                    disabled={busy}
                    onApply={applySuggested}
                  />
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="train-epochs">Epochs (1 to 200)</Label>
                    <Input
                      id="train-epochs"
                      className="mt-1.5"
                      type="number"
                      min={1}
                      max={200}
                      step={1}
                      disabled={busy}
                      value={settings.epochs}
                      onChange={(e) => setSettings((s) => ({ ...s, epochs: e.target.value }))}
                    />
                    <AdviceLine advice={advice.epochs} />
                  </div>
                  <div>
                    <Label htmlFor="train-rate">Learning rate (0.0001 to 0.01)</Label>
                    <Input
                      id="train-rate"
                      className="mt-1.5"
                      type="number"
                      min={0.0001}
                      max={0.01}
                      step={0.0005}
                      disabled={busy}
                      value={settings.learningRate}
                      onChange={(e) => setSettings((s) => ({ ...s, learningRate: e.target.value }))}
                    />
                    <AdviceLine advice={advice.learningRate} />
                  </div>
                  <div>
                    <Label htmlFor="train-batch">Batch size</Label>
                    <select
                      id="train-batch"
                      className="mt-1.5 h-10 w-full rounded-md border bg-background px-3 text-sm"
                      disabled={busy}
                      value={settings.batchSize}
                      onChange={(e) => setSettings((s) => ({ ...s, batchSize: e.target.value }))}
                    >
                      {BATCH_SIZES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <AdviceLine advice={advice.batchSize} />
                  </div>
                  <div>
                    <Label htmlFor="train-size">Image size</Label>
                    <select
                      id="train-size"
                      className="mt-1.5 h-10 w-full rounded-md border bg-background px-3 text-sm"
                      disabled={busy}
                      value={settings.imgSize}
                      onChange={(e) => setSettings((s) => ({ ...s, imgSize: e.target.value }))}
                    >
                      {IMAGE_SIZES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <AdviceLine advice={advice.imgSize} />
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setSettings(DEFAULT_SETTINGS)}>
                  Back to default settings
                </Button>
              </div>
            )}
          </div>

          <div data-tour="train-allowance" className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-secondary/40 p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Gauge className="h-3.5 w-3.5" /> Training runs left
              </p>
              <p className="mt-1 font-semibold text-foreground">
                {runsLeft === null ? "—" : `${runsLeft} of ${runLimit}`} <span className="font-normal text-muted-foreground">this month</span>
              </p>
            </div>
            <div className="rounded-xl bg-secondary/40 p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Layers className="h-3.5 w-3.5" /> Models you keep
              </p>
              <p className="mt-1 font-semibold text-foreground">
                {quota?.limited ? `${quota.used ?? 0} of ${quota.limit}` : "No limit"}
              </p>
            </div>
          </div>

          {blockedReason && !busy && <p className="mt-4 text-sm text-destructive">{blockedReason}</p>}

          <Button
            data-tour="train-start"
            className="mt-5 w-full gap-2"
            size="lg"
            onClick={() => setConfirmStart(true)}
            disabled={!TRAINING_AVAILABLE || starting || busy || !!blockedReason}
          >
            {starting || busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {!TRAINING_AVAILABLE ? "Training opens soon" : busy ? "Training..." : "Start training"}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {TRAINING_AVAILABLE
              ? "A run that fails because of a problem on our side doesn't use up your allowance."
              : "We're setting up the training computers. Meanwhile, read how training works and look through your labels again."}
          </p>

          {busy && job && job.status === "queued" && job.noGpu && (
            <TrainingWaitCard
              noGpu={job.noGpu}
              queuedAt={job.queuedAt}
              nextTryAt={job.nextTryAt}
              startupMinutes={job.startupMinutes}
              trainMinutes={job.trainMinutes}
            />
          )}
          {busy && job && !(job.status === "queued" && job.noGpu) && (
            <TrainingProgressCard
              status={job.status as "queued" | "running"}
              queuedAt={job.queuedAt}
              currentEpoch={job.currentEpoch}
              totalEpochs={job.totalEpochs}
              percent={job.percent}
              startupMinutes={job.startupMinutes}
              trainMinutes={job.trainMinutes}
              photoCount={counts.training}
              modelName={SIZES.find((s) => s.key === size)?.name ?? "Nano"}
              scoreLine={job.mAP50 !== null ? `Current score ${percent(job.mAP50)}: ${scoreWords(job.mAP50).toLowerCase()}.` : null}
            />
          )}
          {busy && job && (
            <div className="mt-3 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setConfirmCancel(true)} disabled={cancelling}>
                {cancelling && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                Cancel training
              </Button>
            </div>
          )}
        </section>

        {/* Journey */}
        <section className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="journey-heading">
          <h3 id="journey-heading" className="text-lg font-semibold text-foreground">
            What happens while it trains
          </h3>

          {job && !busy && (
            <div className="mt-4 rounded-xl border bg-secondary/40 p-4" role="status">
              {job.status === "completed" && (
                <div className="space-y-3">
                  <p className="text-sm text-foreground">
                    <span className="font-semibold text-success">Your model is ready!</span> Score {percent(job.mAP50)}:{" "}
                    {scoreWords(job.mAP50).toLowerCase()}.
                  </p>
                  <Button size="sm" className="gap-1.5" onClick={onTestModel}>
                    Test your model <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              {(job.status === "failed" || job.status === "cancelled") && (
                <p className="text-sm text-destructive">
                  Training {job.status === "failed" ? "stopped with a problem" : "was cancelled"}
                  {job.error ? `: ${job.error}` : "."} You can start it again.
                </p>
              )}
            </div>
          )}

          <ol className="mt-4 space-y-3">
            {TRAINING_JOURNEY.map(({ Icon, title, text }, i) => {
              const n = i + 1;
              const done = stage > n;
              const current = stage === n;
              return (
                <li
                  key={title}
                  className={cn("flex gap-3 rounded-xl p-3", current && "bg-secondary/60 ring-1 ring-ring")}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                      done && "border-transparent bg-success text-white",
                      current && "border-transparent bg-foreground text-background"
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : current ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{title}</span>
                    <span className="block text-sm text-muted-foreground">{text}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Models */}
      <section data-tour="train-models" className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="models-heading">
        <h3 id="models-heading" className="text-lg font-semibold text-foreground">
          Your trained models
        </h3>
        {models === null ? (
          <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" />
        ) : models.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">None yet. Your first model will appear here when training finishes.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {models.map((m) => (
              <li key={m.modelId} className="flex items-center justify-between gap-3 rounded-xl border p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{m.modelVersion}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · Score{" "}
                    {percent(m.metrics?.mAP50)} · {scoreWords(m.metrics?.mAP50)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={onTestModel}>
                    Test
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setModelToDelete(m)}
                    disabled={deletingId === m.modelId}
                    aria-label={`Delete ${m.modelVersion}`}
                  >
                    {deletingId === m.modelId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AlertDialog open={!!modelToDelete} onOpenChange={(open) => !open && setModelToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {modelToDelete?.modelVersion}?</AlertDialogTitle>
            <AlertDialogDescription>
              The model and its test results are removed for good. This frees one of your trained-model slots.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => modelToDelete && void deleteModel(modelToDelete)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmStart} onOpenChange={setConfirmStart}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start training?</AlertDialogTitle>
            <AlertDialogDescription>
              This uses 1 of your training runs{runsLeft !== null && runLimit !== null ? ` (${runsLeft} of ${runLimit} left this month)` : ""}. If you
              cancel once the GPU has started, the run still counts. Check your photos, model size and settings before you start.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmStart(false);
                void start();
              }}
            >
              Start training
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmCancel} onOpenChange={(open) => !cancelling && setConfirmCancel(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this training?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelIsFree
                ? "The GPU hasn't started yet, so you won't lose a training run. You won't get a model from this run."
                : `The GPU has already started, so this run still counts${
                    runsLeft !== null && runLimit !== null ? `: you'll have ${runsLeft} of ${runLimit} left this month` : ""
                  }. You won't get a model from this run.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>Keep training</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={cancelling}
              onClick={(e) => {
                e.preventDefault();
                void cancel();
              }}
            >
              {cancelling && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Cancel training
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Tips */}
      <section className="grid gap-4 md:grid-cols-3" aria-label="Good to know">
        {[
          ["What is an epoch?", "One full pass over all your training photos. More epochs give the model more practice, but take longer."],
          [
            "Why keep test photos aside?",
            "If the model saw them while learning, testing on them would be like knowing the exam questions in advance.",
          ],
          ["What does the score mean?", "It's how well the model finds and outlines the labelled defects on photos it checks itself on, from 0 to 100%."],
        ].map(([q, a]) => (
          <div key={q} className="rounded-xl border bg-secondary/30 p-4">
            <p className="text-sm font-semibold text-foreground">{q}</p>
            <p className="mt-1 text-sm text-muted-foreground">{a}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
