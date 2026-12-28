import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { HelpCircle, AlertTriangle, Check, Clock, FileText, FlaskConical, ImagePlus, Loader2, Play, Sparkles, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GuidedTour, useFirstTimeTour, type TourStep } from "./GuidedTour";
import { ReadResultsDemo, TestResultsView, type NamedBox, type ResultItem } from "./TestResultsView";
import { PROJECT_RESULTS_TOUR, PROJECT_TEST_TOUR } from "./projectGuides";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, apiUrl, getAuthHeaders } from "@/lib/api/config";
import { saveLevelProgress } from "@/lib/api/levels";
import { hasReadableName, photoName } from "@/lib/photoName";
import { getSamples, importSampleModel } from "@/lib/api/samples";
import { cn } from "@/lib/utils";
import { usePlanAccess } from "@/contexts/plan-access-context";
import { checkPhotos, describePhotoRules, photoRulesFrom, refusedText } from "@/lib/imageRules";

/**
 * Step 3 of a Playground project: test a model on photos it never learned from. Students pick a
 * model (their own, or GSN's ready-made one for the sample), then either the held-out test photos
 * (shown next to what the dataset labels say) or up to 30 photos of their own. A finished test
 * is closed (photos deleted) or turned into a PDF report; the server closes it after an hour.
 */

const MAX_UPLOADS = 30;
/** The walkthroughs of the Level 1 test: setting it up, then reading what comes back */
const TEST_TOUR: TourStep[] = [
  {
    title: "Time for the final exam",
    text: "A model can score well in training and still fail on new parts. The only way to know is to test it on photos it has never seen. This is how every AI model is judged before it goes into a factory.",
  },
  {
    target: "test-model",
    title: "The model being tested",
    text: "This is the model trained for you. The score shown here is the one it gave itself on the validation photos. Now you'll see if it holds up on new ones.",
  },
  {
    target: "test-photos",
    title: "The photos it's tested on",
    text: "These are the held-out test photos from the dataset you saw earlier. The model has never seen them. They have ground-truth labels too, so you can compare what the model finds with the right answers.",
  },
  {
    target: "test-how",
    title: "What to look for",
    text: "Each box is something the model found. Its number is the confidence score: how sure the model is, from 0 to 1. A model never just says yes or no: it always gives a guess and how sure it is.",
  },
  {
    target: "test-run",
    title: "Run the test",
    text: "Press this when you're ready. Using a trained model on new photos is called inference. The results appear below, photo by photo. In this level, tests don't use your monthly predictions.",
  },
];
const RESULTS_TOUR: TourStep[] = [
  {
    target: "result-summary",
    title: "How did the model do?",
    text: "Found: boxes that match the right answer. Missed: right answers it didn't find, so a bad part can slip through (this lowers recall). Extra: boxes that shouldn't be there, so a good part can get thrown away (this lowers precision).",
  },
  {
    target: "result-first",
    title: "Reading a photo",
    text: "Each photo shows GSN's right answers and the model's boxes, coloured by how it did. The badge in the corner sums it up. Click a photo to see it large.",
    visual: <ReadResultsDemo />,
  },
  {
    target: "result-filters",
    title: "Jump to the mistakes",
    text: "Show only the photos where it missed something or added an extra box. Mistakes are the most useful part of a test: they show what the model still needs to learn, and which photos to add next time.",
  },
  {
    target: "result-actions",
    title: "Keep your results",
    text: "Generate report turns this test into a PDF, the way a factory team shares results, and takes you to the last step of Level 1. Close test only clears it. Either way, the test's photos are deleted.",
  },
];

const LEARNING_PHOTOS = 30;
const LEARNING_MODEL_ID = "gsn-ready-made";
const IMAGE_NAME = /\.(jpe?g|png)$/i;

interface ModelEntry {
  modelId: string;
  modelVersion: string;
  modelType?: string;
  isLinkedSample?: boolean;
  createdAt: string;
  metrics?: { mAP50: number | null };
}

interface ResultImage {
  filename: string;
  url: string;
  tag?: string;
  /** per-class counts from the prediction ("class" is the class name) */
  byClass?: { class?: string; className?: string; classId?: number; count?: number }[];
  instanceCount?: number;
  /** the photo's own name when the run used a shortened one */
  originalName?: string;
  /** where the model put each box, in 0-1 units of the photo */
  boxes?: { name: string | null; conf: number; x: number; y: number; w: number; h: number }[];
}

interface TestFile {
  id: string;
  storedName: string;
  originalName: string;
}

type Source = "test" | "upload";

const baseOf = (name: string) => name.split(/[/\\]/).pop()!.replace(/\.[^.]+$/, "");
const nice = (name: string) => name.replace(/_/g, " ");
const runKey = (projectId: string) => `visionm_playground_test_${projectId}`;

export const PlaygroundTestStep: React.FC<{
  projectId: string;
  companyName: string;
  projectName: string;
  datasetId: string;
  /** the GSN sample project this dataset came from (to offer its ready-made model), if any */
  sampleProject: string | null;
  /** what progress is saved under */
  missionName: string;
  /** for the report's title and industry line */
  reportTitle: string;
  industryName: string | null;
  /** after a report is made (the Report step lists it) */
  onReportCreated: () => void;
  /** open on "Your own photos" (the overview's quick try) */
  preferUpload?: boolean;
  testFiles: TestFile[];
  /** class index -> name, for the held-out photos' known answers */
  classNames: string[];
  /** Level 1: GSN's model on the sample's held-out photos, with no project and no predictions used */
  learning?: { modelName: string; mAP50: number | null };
  /** in Level 2: walks the student through their own test, with the guides written for it */
  guided?: boolean;
  onTestFinished?: () => void;
}> = ({
  projectId,
  companyName,
  projectName,
  datasetId,
  sampleProject,
  missionName,
  reportTitle,
  industryName,
  onReportCreated,
  preferUpload = false,
  testFiles: allTestFiles,
  classNames,
  learning,
  guided = false,
  onTestFinished,
}) => {
  const { toast } = useToast();
  // A Level 1 test uses as many held-out photos as one run may hold, spread evenly so every defect shows up
  const testFiles = useMemo(() => {
    if (!learning || allTestFiles.length <= LEARNING_PHOTOS) return allTestFiles;
    const step = allTestFiles.length / LEARNING_PHOTOS;
    return Array.from({ length: LEARNING_PHOTOS }, (_, i) => allTestFiles[Math.floor(i * step)]);
  }, [learning, allTestFiles]);
  const [models, setModels] = useState<ModelEntry[] | null>(null);
  const [modelId, setModelId] = useState<string | null>(null);
  const [addingSample, setAddingSample] = useState(false);
  const [source, setSource] = useState<Source>(!preferUpload && testFiles.length ? "test" : "upload");
  const [uploads, setUploads] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [starting, setStarting] = useState(false);
  /** The test on this page; modelId is the model it tested (missing for a test saved before this was kept) */
  const [run, setRun] = useState<{
    id: string;
    source: Source;
    status: string;
    percent: number;
    autoCloseAt: string | null;
    modelId?: string;
  } | null>(null);
  const [finishing, setFinishing] = useState<"close" | "report" | null>(null);
  const [results, setResults] = useState<ResultImage[] | null>(null);
  const [truth, setTruth] = useState<Record<string, Set<string>>>({});
  // The right answers' boxes for each held-out photo, by its name without the extension
  const [truthBoxes, setTruthBoxes] = useState<Record<string, NamedBox[]>>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const pollTimer = useRef<number | null>(null);

  // ---- Models ----
  const learningName = learning?.modelName;
  const learningScore = learning?.mAP50 ?? null;
  const loadModels = useCallback(async () => {
    if (learningName) {
      // The server picks GSN's model for the sample; here it's only shown
      setModels([{ modelId: LEARNING_MODEL_ID, modelVersion: learningName, isLinkedSample: true, createdAt: "", metrics: { mAP50: learningScore } }]);
      setModelId(LEARNING_MODEL_ID);
      return;
    }
    try {
      const q = new URLSearchParams({ company: companyName, project: projectName });
      const json = await apiRequest<{ models: ModelEntry[] }>(`/models?${q}`);
      setModels(json.models);
      setModelId((current) => current ?? json.models[0]?.modelId ?? null);
    } catch {
      setModels([]);
    }
  }, [companyName, projectName, learningName, learningScore]);

  useEffect(() => {
    void loadModels();
  }, [loadModels]);

  const addReadyMadeModel = async () => {
    if (!sampleProject) return;
    setAddingSample(true);
    try {
      const { models: sampleModels } = await getSamples();
      const wanted = sampleProject.trim().toLowerCase();
      const best = sampleModels
        .filter((m) => m.project.trim().toLowerCase() === wanted && m.modelType !== "RF_DETR")
        .sort((a, b) => (b.mAP50 ?? 0) - (a.mAP50 ?? 0))[0];
      if (!best) throw new Error("GSN doesn't have a ready-made model for this sample yet.");
      await importSampleModel(best.id, projectName);
      toast({ title: "Ready-made model added", description: "GSN's model for this sample is now in your project." });
      await loadModels();
    } catch (err) {
      toast({ title: "Couldn't add the model", description: (err as Error).message, variant: "destructive" });
    } finally {
      setAddingSample(false);
    }
  };

  // ---- Known answers for the held-out photos ----
  useEffect(() => {
    if (!testFiles.length) return;
    let cancelled = false;
    const ids = testFiles.slice(0, 200).map((f) => f.id);
    apiRequest<{ classes: { index: number; name: string }[]; labels: Record<string, { c: number; x: number; y: number; w: number; h: number }[]> }>(
      `/dataset/${encodeURIComponent(datasetId)}/file-labels?ids=${ids.map(encodeURIComponent).join(",")}`
    )
      .then((json) => {
        if (cancelled) return;
        const names: string[] = [];
        for (const c of json.classes) names[c.index] = c.name;
        if (!json.classes.length) names.push(...classNames);
        const map: Record<string, Set<string>> = {};
        const boxMap: Record<string, NamedBox[]> = {};
        for (const f of testFiles) {
          const boxes = json.labels[f.id];
          if (!boxes) continue;
          const set = new Set(boxes.map((b) => names[b.c] ?? `class ${b.c}`));
          map[baseOf(f.storedName)] = set;
          map[baseOf(f.originalName)] = set;
          const named = boxes.map((b) => ({ name: names[b.c] ?? `class ${b.c}`, x: b.x, y: b.y, w: b.w, h: b.h }));
          boxMap[baseOf(f.storedName)] = named;
          boxMap[baseOf(f.originalName)] = named;
        }
        setTruth(map);
        setTruthBoxes(boxMap);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [datasetId, testFiles, classNames]);

  // ---- Running a test ----
  const loadResults = useCallback(async (id: string) => {
    const json = await apiRequest<{ results: { annotatedImages: { all: ResultImage[] }; images?: ResultImage[] } }>(
      `/inference/${encodeURIComponent(id)}/results`
    );
    setResults(json.results.annotatedImages?.all?.length ? json.results.annotatedImages.all : json.results.images ?? []);
  }, []);

  const poll = useCallback(
    async (id: string, runSource: Source, runModel?: string) => {
      try {
        const s = await apiRequest<{
          status: string;
          progress?: { progressPercent?: number };
          autoCloseAt?: string | null;
          closedAt?: string | null;
        }>(`/inference/${encodeURIComponent(id)}/status`, { maxRetries: 1 });
        if (s.closedAt) {
          // closed (by the student, a report, or after an hour): nothing left to show
          forgetRun();
          return;
        }
        setRun({
          id,
          source: runSource,
          status: s.status,
          percent: s.progress?.progressPercent ?? 0,
          autoCloseAt: s.autoCloseAt ?? null,
          modelId: runModel,
        });
        if (s.status === "completed") {
          saveLevelProgress({ mission: missionName, step: "test" });
          onTestFinished?.();
          await loadResults(id);
          return;
        }
        if (s.status === "failed" || s.status === "cancelled") return;
        pollTimer.current = window.setTimeout(() => void poll(id, runSource, runModel), 4000);
      } catch (err) {
        if (/not found/i.test((err as Error).message)) {
          forgetRun();
          return;
        }
        pollTimer.current = window.setTimeout(() => void poll(id, runSource, runModel), 8000);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loadResults, missionName]
  );

  /** Clear the finished test from this page */
  function forgetRun() {
    try {
      localStorage.removeItem(runKey(projectId));
    } catch {
      // ignore
    }
    setRun(null);
    setResults(null);
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(runKey(projectId)) || "null") as { id: string; source: Source; modelId?: string } | null;
      if (saved?.id) void poll(saved.id, saved.source, saved.modelId);
    } catch {
      // ignore
    }
    return () => {
      if (pollTimer.current) window.clearTimeout(pollTimer.current);
    };
  }, [projectId, poll]);

  // The plan's size rules for each photo (the server checks them too)
  const planAccess = usePlanAccess();
  const photoRules = useMemo(() => photoRulesFrom(planAccess.data?.access?.limits), [planAccess.data?.access?.limits]);
  const ruleText = describePhotoRules(photoRules);

  const pickUploads = async (picked: File[]) => {
    if (fileInput.current) fileInput.current.value = "";
    const checked = await checkPhotos(
      picked.filter((f) => IMAGE_NAME.test(f.name)),
      photoRules
    );
    if (checked.refused.length) {
      toast({ title: "Some photos were left out", description: refusedText(checked.refused), variant: "destructive" });
    }
    const images = checked.ok;
    const room = MAX_UPLOADS - uploads.length;
    if (images.length > room) {
      toast({ title: `Up to ${MAX_UPLOADS} photos`, description: `You can add ${room} more.`, variant: "destructive" });
    }
    setUploads((prev) => [...prev, ...images.slice(0, Math.max(0, room))]);
  };

  const startTest = async () => {
    if (!modelId) return;
    setStarting(true);
    setResults(null);
    try {
      let json: { inferenceId?: string; id?: string };
      if (learning) {
        json = await apiRequest("/playground/level1/test", {
          method: "POST",
          body: JSON.stringify({ datasetId, fileIds: testFiles.map((f) => f.id) }),
          maxRetries: 1,
        });
      } else {
        const form = new FormData();
        form.append("modelId", modelId);
        if (source === "test") form.append("datasetId", datasetId);
        else uploads.forEach((f) => form.append("files", f, f.name));
        const headers = { ...(await getAuthHeaders()) } as Record<string, string>;
        delete headers["Content-Type"];
        const res = await fetch(apiUrl("/inference/start"), { method: "POST", headers, body: form });
        json = await res.json().catch(() => ({}));
        const failure = json as { message?: string; error?: string };
        if (!res.ok) throw new Error(failure.message || failure.error || `Couldn't start the test (${res.status})`);
      }
      const id = String(json.inferenceId ?? json.id ?? "");
      if (!id) throw new Error("The server didn't return a test run.");
      try {
        localStorage.setItem(runKey(projectId), JSON.stringify({ id, source, modelId }));
      } catch {
        // ignore
      }
      setRun({ id, source, status: "queued", percent: 0, autoCloseAt: null, modelId });
      void poll(id, source, modelId);
    } catch (err) {
      toast({ title: "Test didn't start", description: (err as Error).message, variant: "destructive" });
    } finally {
      setStarting(false);
    }
  };

  // ---- What the model found, next to the dataset's labels for held-out photos ----
  const shown = useMemo(() => {
    if (!results) return [];
    // Held-out photos are stored under another name than the one the student knows
    const uploadedName: Record<string, string> = {};
    if (run?.source === "test") for (const f of testFiles) uploadedName[baseOf(f.storedName)] = f.originalName;
    return results.map((r, i) => {
      const found = new Set(
        (r.byClass ?? []).filter((c) => (c.count ?? 1) > 0).map((c) => c.class ?? c.className ?? `class ${c.classId}`)
      );
      const labelled = run?.source === "test" ? truth[baseOf(r.originalName ?? r.filename)] : undefined;
      const ownName = uploadedName[baseOf(r.originalName ?? r.filename)] ?? r.originalName ?? r.filename;
      return { ...r, found, labelled, ownName, shownName: photoName(ownName, i + 1) };
    });
  }, [results, truth, run?.source, testFiles]);

  // The same results, ready for the results view: the right answers' boxes and the photo in the
  // dataset for a held-out photo, so our own boxes can be drawn on it
  const resultItems = useMemo<ResultItem[]>(() => {
    const idByBase: Record<string, string> = {};
    if (run?.source === "test") {
      for (const f of testFiles) {
        idByBase[baseOf(f.storedName)] = f.id;
        idByBase[baseOf(f.originalName)] = f.id;
      }
    }
    return shown.map((r) => {
      const base = baseOf(r.originalName ?? r.filename);
      const foundCounts: Record<string, number> = {};
      for (const c of r.byClass ?? []) {
        const name = c.class ?? c.className ?? `class ${c.classId}`;
        if ((c.count ?? 1) > 0) foundCounts[nice(name)] = (foundCounts[nice(name)] ?? 0) + (c.count ?? 1);
      }
      return {
        key: r.filename,
        shownName: r.shownName,
        url: r.url,
        fileId: run?.source === "test" ? idByBase[base] : undefined,
        foundCounts,
        modelBoxes: r.boxes?.map((b) => ({ name: b.name ?? "defect", conf: b.conf, x: b.x, y: b.y, w: b.w, h: b.h })),
        truthBoxes: run?.source === "test" ? truthBoxes[base] : undefined,
        labelledKinds: r.labelled,
      };
    });
  }, [shown, run?.source, testFiles, truthBoxes]);

  const closeTest = async () => {
    if (!run) return;
    setFinishing("close");
    try {
      await apiRequest(`/playground/runs/${encodeURIComponent(run.id)}/close`, { method: "POST", maxRetries: 1 });
      forgetRun();
      toast({ title: "Test closed", description: "Its photos were deleted." });
    } catch (err) {
      toast({ title: "Couldn't close the test", description: (err as Error).message, variant: "destructive" });
    } finally {
      setFinishing(null);
    }
  };

  const makeReport = async () => {
    if (!run) return;
    setFinishing("report");
    try {
      const labelled: Record<string, string[]> = {};
      const names: Record<string, string> = {};
      for (const r of shown) {
        if (r.labelled) labelled[r.originalName ?? r.filename] = [...r.labelled];
        if (hasReadableName(r.ownName)) names[r.originalName ?? r.filename] = r.ownName;
      }
      await apiRequest(`/playground/runs/${encodeURIComponent(run.id)}/report`, {
        method: "POST",
        body: JSON.stringify({ projectId, title: reportTitle, industry: industryName, labelled, names }),
        maxRetries: 1,
      });
      forgetRun();
      toast({ title: "Report ready", description: "Download it from the Report step within 24 hours." });
      saveLevelProgress({ mission: missionName, step: "report" });
      onReportCreated();
    } catch (err) {
      toast({ title: "Couldn't make the report", description: (err as Error).message, variant: "destructive" });
    } finally {
      setFinishing(null);
    }
  };

  const closesAt = run?.autoCloseAt
    ? new Date(run.autoCloseAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
    : null;

  const busy = run?.status === "queued" || run?.status === "running";
  const selectedModel = models?.find((m) => m.modelId === modelId);
  const hasGuide = !!learning || guided;
  const [showTour, setShowTour] = useFirstTimeTour(learning ? "test" : "l2_test", hasGuide && !run && models !== null);
  const [showResultsTour, setShowResultsTour] = useFirstTimeTour(learning ? "test_results" : "l2_test_results", hasGuide && !!results?.length);
  // The held-out photos' results for this model are on screen: testing them again would give the same
  // answers. Closing the test (or making its report) lets them be tested again
  const heldOutDone = run?.status === "completed" && run.source === "test" && !!results && (!run.modelId || run.modelId === modelId);
  useEffect(() => {
    if (heldOutDone && !learning && source === "test") setSource("upload");
  }, [heldOutDone, learning, source]);
  const canStart =
    !!modelId && !busy && !starting && (source === "test" ? testFiles.length > 0 && !heldOutDone : uploads.length > 0);
  const testedBefore = !!results;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            {learning ? "Put GSN's model to the test." : "Put your model to the test."}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A model is only as good as its results on photos it has never seen. Let&apos;s find out what it gets right and
            where it slips.
          </p>
        </div>
        {hasGuide && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => (results?.length ? setShowResultsTour(true) : setShowTour(true))}>
            <HelpCircle className="h-4 w-4" aria-hidden="true" /> Show guide
          </Button>
        )}
      </div>
      {hasGuide && <GuidedTour steps={learning ? TEST_TOUR : PROJECT_TEST_TOUR} open={showTour} onClose={() => setShowTour(false)} />}
      {hasGuide && <GuidedTour steps={learning ? RESULTS_TOUR : PROJECT_RESULTS_TOUR} open={showResultsTour} onClose={() => setShowResultsTour(false)} />}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="space-y-5 rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="test-setup">
          <h3 id="test-setup" className="text-lg font-semibold text-foreground">
            Set up your test
          </h3>

          {/* 1. Model */}
          <div data-tour="test-model">
            <p className="mb-2 text-sm font-medium text-foreground">{learning ? "1. The model" : "1. Choose a model"}</p>
            {models === null ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : models.length === 0 ? (
              <div className="rounded-xl border border-dashed p-4 text-sm">
                <p className="text-muted-foreground">You don&apos;t have a model in this project yet.</p>
                {sampleProject && (
                  <Button size="sm" className="mt-3 gap-1.5" onClick={() => void addReadyMadeModel()} disabled={addingSample}>
                    {addingSample ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    Use GSN&apos;s ready-made model
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {models.map((m) => (
                  <button
                    key={m.modelId}
                    type="button"
                    disabled={busy}
                    onClick={() => setModelId(m.modelId)}
                    aria-pressed={modelId === m.modelId}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left text-sm transition-colors",
                      modelId === m.modelId ? "border-ring bg-secondary/60 ring-1 ring-ring" : "hover:border-ring/60"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{m.modelVersion}</span>
                      <span className="block text-xs text-muted-foreground">
                        {m.isLinkedSample ? "GSN ready-made model" : "Trained by you"}
                        {typeof m.metrics?.mAP50 === "number" && ` · score ${Math.round(m.metrics.mAP50 * 100)}%`}
                      </span>
                    </span>
                    {modelId === m.modelId && <Check className="h-4 w-4 shrink-0 text-success" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Photos */}
          <div data-tour="test-photos">
            <p className="mb-2 text-sm font-medium text-foreground">{learning ? "2. The photos" : "2. Choose the photos"}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  id: "test" as Source,
                  title: `Held-out test photos (${testFiles.length})`,
                  text:
                    heldOutDone && !learning
                      ? "Already tested with this model ✓ Its results are below."
                      : "Kept aside while training, and we know the right answers, so you get a score.",
                  disabled: testFiles.length === 0 || (heldOutDone && !learning),
                },
                ...(learning
                  ? []
                  : [
                      {
                        id: "upload" as Source,
                        title: `Your own photos (up to ${MAX_UPLOADS})`,
                        text: "Try the model on new photos. You judge whether it got them right.",
                        disabled: false,
                      },
                    ]),
              ].map((o) => (
                <button
                  key={o.id}
                  type="button"
                  disabled={o.disabled || busy}
                  onClick={() => setSource(o.id)}
                  aria-pressed={source === o.id}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors disabled:opacity-50",
                    source === o.id ? "border-ring bg-secondary/60 ring-1 ring-ring" : "hover:border-ring/60"
                  )}
                >
                  <span className="block text-sm font-semibold text-foreground">{o.title}</span>
                  <span className="block text-xs text-muted-foreground">{o.text}</span>
                </button>
              ))}
            </div>

            {source === "upload" && (
              <div className="mt-3">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="hidden"
                  onChange={(e) => void pickUploads(Array.from(e.target.files ?? []))}
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInput.current?.click()}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileInput.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    void pickUploads(Array.from(e.dataTransfer.files));
                  }}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
                    dragging ? "border-ring bg-secondary/60" : "hover:border-ring/60"
                  )}
                >
                  <Upload className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">Drop photos here, or browse</p>
                  <p className="text-xs text-muted-foreground">
                    JPG or PNG{ruleText.size && ` · ${ruleText.size}`} · {uploads.length} of {MAX_UPLOADS} added · used only for this test
                  </p>
                  {ruleText.pixels && <p className="text-xs text-muted-foreground">{ruleText.pixels}</p>}
                </div>
                {uploads.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {uploads.map((f, i) => (
                      <li key={`${f.name}-${i}`} className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs">
                        <span className="max-w-32 truncate">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setUploads((prev) => prev.filter((_, j) => j !== i))}
                          aria-label={`Remove ${f.name}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <Button data-tour="test-run" className="w-full gap-2" size="lg" onClick={() => void startTest()} disabled={!canStart}>
            {starting || busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : learning && heldOutDone ? (
              <Check className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {busy ? "Testing..." : learning && heldOutDone ? "Test complete" : testedBefore ? "Run a new test" : "Run the test"}
          </Button>
          {heldOutDone && (
            <p className="text-center text-xs text-muted-foreground">
              {learning
                ? "Your results are below. To test again, close this test first."
                : source === "upload" && uploads.length === 0
                  ? "Add your own photos to run a new test."
                  : null}
            </p>
          )}
          {!learning && <p className="text-center text-xs text-muted-foreground">Each photo counts towards your 1,000 predictions a month.</p>}
        </section>

        <section data-tour="test-how" className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="how-heading">
          <h3 id="how-heading" className="text-lg font-semibold text-foreground">
            How to read the results
          </h3>
          <ul className="mt-4 space-y-3">
            {[
              {
                Icon: Check,
                color: "bg-foreground text-background",
                title: "Boxes and confidence",
                text: "Each box is something the model found. The number is how sure it is, from 0 to 1.",
              },
              {
                Icon: AlertTriangle,
                color: "bg-destructive text-white",
                title: "Look for misses",
                text: "A real defect without a box is the costly mistake: in a factory, a bad part slips through.",
              },
              {
                Icon: FlaskConical,
                color: "bg-warning text-white",
                title: "Look for extra boxes",
                text: "A box where there's no defect means good parts would be thrown away.",
              },
            ].map(({ Icon, color, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", color)}>
                  <Icon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-secondary/40 p-3 text-sm text-muted-foreground">
            For held-out photos, compare &ldquo;Model found&rdquo; with &ldquo;Labelled in the dataset&rdquo;. The
            differences tell you which examples to add or relabel before training again.
          </p>
        </section>
      </div>

      {/* Progress + results */}
      {run && (
        <section className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="results-heading" role="status">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="results-heading" className="text-lg font-semibold text-foreground">
              {results ? "Your results" : learning ? "Testing the model" : "Testing your model"}
            </h3>
            {selectedModel && <span className="text-xs text-muted-foreground">Model: {selectedModel.modelVersion}</span>}
          </div>

          {run.status === "queued" && (
            <p className="mt-3 flex items-start gap-2 text-sm text-foreground">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              Waiting for a computer to run your model. You can leave this page and come back.
            </p>
          )}
          {run.status === "running" && (
            <div className="mt-3">
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div className="h-full bg-ring" animate={{ width: `${run.percent}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Looking at your photos... {Math.round(run.percent)}%</p>
            </div>
          )}
          {(run.status === "failed" || run.status === "cancelled") && (
            <p className="mt-3 text-sm text-destructive">The test didn&apos;t finish. Try running it again.</p>
          )}

          {results && (
            <>
              <div data-tour="result-actions" className="mt-4 flex flex-col gap-3 rounded-xl border bg-secondary/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Done with this test?</span>{" "}
                  <span className="text-muted-foreground">
                    Make a PDF report to keep the results, or close it.
                    {closesAt && ` It closes by itself at ${closesAt}.`} Either way its photos are deleted.
                  </span>
                </p>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => void closeTest()} disabled={!!finishing}>
                    {finishing === "close" && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                    Close test
                  </Button>
                  <Button size="sm" onClick={() => void makeReport()} disabled={!!finishing}>
                    {finishing === "report" ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileText className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    Generate report
                  </Button>
                </div>
              </div>

              {results.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">No result photos came back.</p>
              ) : (
                <TestResultsView items={resultItems} datasetId={datasetId} />
              )}
            </>
          )}
        </section>
      )}

      {!run && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ImagePlus className="h-4 w-4" /> Your results will appear here, photo by photo.
        </p>
      )}
    </div>
  );
};
