import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Circle, Compass, HelpCircle, Loader2, Lock, PenLine, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoadingState } from "@/components/pages/LoadingState";
import { useToast } from "@/hooks/use-toast";
import { useProfile } from "@/hooks/useProfile";
import { usePlanAccess } from "@/contexts/plan-access-context";
import { getProject, listProjects } from "@/lib/api/account";
import { apiRequest, apiUrl, getAuthHeaders } from "@/lib/api/config";
import { addDatasetFiles, deleteDatasetFile, uploadUnlabelledDataset } from "@/lib/api/datasets";
import { getLearningProgress } from "@/lib/api/dashboard";
import { BEGINNER, getLevels, levelName, missionLabel, MODERATE, saveLevelProgress, type LevelProgress } from "@/lib/api/levels";
import { photoName } from "@/lib/photoName";
import { cn } from "@/lib/utils";
import { BOX_COLORS, LabelledThumbnail, type Box } from "@/components/playground/LabelledThumbnail";
import { PlaygroundTrainStep } from "@/components/playground/PlaygroundTrainStep";
import { PlaygroundTestStep } from "@/components/playground/PlaygroundTestStep";
import { PlaygroundReportStep } from "@/components/playground/PlaygroundReportStep";
import { PlaygroundLabelPractice } from "@/components/playground/PlaygroundLabelPractice";
import { GuidedTour, useFirstTimeTour } from "@/components/playground/GuidedTour";
import { PROJECT_DATA_TOUR } from "@/components/playground/projectGuides";
import { PhotoDropZone } from "@/components/playground/PhotoDropZone";
import { photoRulesFrom } from "@/lib/imageRules";
import { ConceptButtons } from "@/components/playground/ConceptButtons";
import { STEP_CONCEPTS } from "@/components/playground/concepts";
import { StepGuide } from "@/components/playground/StepGuide";
import { getSamples } from "@/lib/api/samples";
import { PhotoCountSelect, photoCountsFor } from "@/components/samples/PhotoCountSelect";
import { useBreadcrumbs } from "@/components/app-shell/breadcrumb-context";
import { DeleteProjectModal } from "@/components/dashboard/DeleteProjectModal";

/**
 * Playground project screen (/dataset/:id for Playground workspaces): the Upload & label →
 * Train → Test & evaluate → Report path (?step=train / test / report). Shows the project's dataset as an
 * image grid with each image's labelled boxes drawn on it. A GSN sample dataset is view-only;
 * the company's own dataset can take more images and each image opens the labelling tool.
 * Other plans keep DatasetManager. A project that belongs to a level (Moderate or Advanced) also carries
 * it: each step is explained and opens once the ones before it are done. A Moderate practice space
 * opens here too, though it isn't a project: it adds a warm-up (?step=practice), where the student's
 * boxes are checked against GSN's, and can be started again instead of deleted.
 */

interface DatasetVersion {
  datasetId: string;
  version: string;
  isActive?: boolean;
  isLinkedSample?: boolean;
  /** the GSN sample dataset it links to */
  linkedFrom?: string | null;
  /** a GSN sample's photos the company labels itself (its own folder, its own labels) */
  labelledSampleOf?: string | null;
  /** extra training photos made from another version (augmentedFromVersion) */
  isAugmented?: boolean;
  augmentedFromVersion?: string | null;
  augmentationStatus?: string | null;
  totalImages?: number;
  trainCount?: number;
  valCount?: number;
  testCount?: number;
  status?: string;
}

interface ImageFile {
  id: string;
  storedName: string;
  originalName: string;
  folder: string | null;
}

type Filter = "all" | "training" | "validation" | "test" | "unlabelled";

const PAGE_SIZE = 24;
/** Labelled photos a model needs before it can train */
const MIN_LABELLED = 20;

const LEVEL_GUIDE = {
  label: {
    what: "Add photos of what you want to inspect, then draw a box around each defect.",
    why: `Label your photos: the model learns only from what your boxes show it. Once you have, you can make more training photos from them.`,
  },
  train: {
    what: "Train your model on the photos you labelled.",
    why: "Training takes a while and keeps going if you leave, so you can come back to it later.",
  },
  test: {
    what: "Test your model on photos it never learned from.",
    why: "A model's real score comes from photos it has never seen. If it misses defects, label more photos and train again.",
  },
  report: {
    what: "Turn your test into a report. In a factory, this is how results get shared with the team.",
    why: "Each report is kept for 24 hours, so download the ones you want to keep.",
  },
};

const PRACTICE_GUIDE = {
  practice: {
    what: "Draw a box around each defect, and your boxes are checked against GSN's labels.",
    why: "This warm-up shows you what a good label looks like. Do as many photos as you like, or go straight to labelling.",
  },
  label: {
    what: "Draw a box around each defect in GSN's photos. These labels are yours, and your model learns from them.",
    why: `Label at least ${MIN_LABELLED} to train. More is better, and you can make extra copies of the ones you labelled.`,
  },
};

const baseOf = (name: string) => name.replace(/\.[^./]+$/, "");
/** An extra training photo, made from one of the student's own */
const isCopy = (f: { storedName: string }) => /_aug_\d+\.[^.]+$/i.test(f.storedName);

const splitOf = (folder: string | null): { label: string; kind: "training" | "test" | "other" } => {
  if (folder === "train" || folder === "val") return { label: folder === "train" ? "Training" : "Validation", kind: "training" };
  if (folder === "test") return { label: "Held-out test", kind: "test" };
  return { label: "Not split yet", kind: "other" };
};

/** A dataset's photos (metadata only), and the names of those that have labels */
const readImages = async (datasetId: string): Promise<{ images: ImageFile[]; labelledNames: string[] }> => {
  const json = await apiRequest<{ files: Record<string, unknown>[]; labeledBaseNames?: string[] }>(
    `/dataset/${encodeURIComponent(datasetId)}/files?type=image&limit=5000`
  );
  return {
    images: (json.files ?? []).map((f) => ({
      id: String(f._id ?? f.id ?? f.storedName),
      storedName: String(f.storedName ?? ""),
      originalName: String(f.originalName ?? f.storedName ?? ""),
      folder: (f.folder as string) ?? null,
    })),
    labelledNames: json.labeledBaseNames ?? [],
  };
};

export const PlaygroundProjectPage: React.FC = () => {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const stepParam = searchParams.get("step");
  const step =
    stepParam === "train" || stepParam === "test" || stepParam === "report" || stepParam === "practice" ? stepParam : "label";
  const goToStep = (next: "label" | "train" | "test" | "report" | "practice") => {
    setSearchParams(next === "label" ? {} : { step: next });
    window.scrollTo({ top: 0 });
  };
  const { toast } = useToast();
  const { company, profile, user } = useProfile();
  const [confirmDelete, setConfirmDelete] = useState(false);
  /** The photo, or the whole selected dataset, waiting for "Delete" in the dialog */
  const [toDelete, setToDelete] = useState<ImageFile | "dataset" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const planAccess = usePlanAccess();
  const limits = planAccess.data?.access?.limits;

  const [project, setProject] = useState<{ id: string; name: string; description: string | null; is_practice?: boolean } | null>(null);
  const [allProjects, setAllProjects] = useState<{ id: string; name: string; description: string | null }[]>([]);
  const [versions, setVersions] = useState<DatasetVersion[] | null>(null);
  const [labelling, setLabelling] = useState(false);
  /** The dataset more training photos are being added to, while they are */
  const [augmentingFrom, setAugmentingFrom] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [files, setFiles] = useState<ImageFile[]>([]);
  const [labelled, setLabelled] = useState<Set<string>>(new Set());
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [boxes, setBoxes] = useState<Record<string, Box[]>>({});
  const [classNames, setClassNames] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [hasModel, setHasModel] = useState(false);
  const [hasPrediction, setHasPrediction] = useState(false);
  const [sampleProject, setSampleProject] = useState<string | null>(null);
  /** Photos of that sample the student can label themselves, and how many they chose */
  const [photosToLabel, setPhotosToLabel] = useState(0);
  const [labelCount, setLabelCount] = useState<number | null>(null);
  /** The level this project belongs to, if any */
  const [level, setLevel] = useState<LevelProgress | null>(null);
  /** Steps done on this visit that the last read of the level may not show yet */
  const [justDone, setJustDone] = useState<string[]>([]);

  const companyName = company?.name ?? "";
  const dataset = versions?.find((v) => v.datasetId === selectedId) ?? null;
  const isPractice = !!project?.is_practice;
  const practiceSampleId = isPractice ? versions?.find((v) => v.labelledSampleOf)?.labelledSampleOf ?? null : null;
  const isSample = !!dataset?.isLinkedSample;
  // Where new photos go: the company's own upload, not extra photos made from it or a sample it labels
  const ownDataset = versions?.find((v) => !v.isLinkedSample && !v.isAugmented && !v.labelledSampleOf) ?? null;

  // Label practice is part of Moderate; old ?step=practice links to a GSN sample go there
  useEffect(() => {
    if (step === "practice" && dataset?.linkedFrom) navigate(`/moderate?sample=${dataset.linkedFrom}`, { replace: true });
  }, [step, dataset?.linkedFrom, navigate]);

  // Which GSN sample this dataset links to (Test offers that sample's ready-made model)
  useEffect(() => {
    setSampleProject(null);
    setPhotosToLabel(0);
    if (!dataset?.linkedFrom) return;
    getSamples()
      .then(({ datasets }) => {
        const sample = datasets.find((d) => d.id === dataset.linkedFrom);
        setSampleProject(sample?.project ?? null);
        setPhotosToLabel(sample?.photosToLabel ?? 0);
        setLabelCount(photoCountsFor(sample?.photosToLabel ?? 0)[0] ?? null);
      })
      .catch(() => undefined);
  }, [dataset?.linkedFrom]);

  // The warm-up's photos: the GSN sample itself, whose labels the student's boxes are checked against
  const [warmUpFiles, setWarmUpFiles] = useState<ImageFile[] | null>(null);
  useEffect(() => {
    if (step !== "practice" || !practiceSampleId) return;
    let cancelled = false;
    setWarmUpFiles(null);
    readImages(practiceSampleId)
      .then(({ images }) => !cancelled && setWarmUpFiles(images))
      .catch((err) => {
        if (!cancelled) toast({ title: "Couldn't load the warm-up", description: (err as Error).message, variant: "destructive" });
      });
    return () => {
      cancelled = true;
    };
  }, [step, practiceSampleId, toast]);

  // ---- Load project and its datasets ----
  const loadVersions = useCallback(async (projectName: string) => {
    if (!companyName) return;
    const q = new URLSearchParams({ company: companyName, project: projectName, includeInactive: "true" });
    const json = await apiRequest<{ datasets?: Record<string, unknown>[] } | Record<string, unknown>[]>(`/datasets?${q}`);
    const items = (Array.isArray(json) ? json : json.datasets ?? []) as Record<string, unknown>[];
    const list: DatasetVersion[] = items.map((it) => ({
      ...(it as object),
      datasetId: String(it.id ?? it.datasetId ?? it._id),
      version: String(it.version ?? ""),
    }));
    setVersions(list);
    setSelectedId((current) =>
      current && list.some((v) => v.datasetId === current)
        ? current
        : (list.find((v) => v.isActive) ?? list[0])?.datasetId ?? null
    );
  }, [companyName]);

  useEffect(() => {
    if (!projectId) return;
    (async () => {
      const data = await getProject(projectId, { liveOnly: false }).catch(() => null);
      if (!data) {
        toast({ title: "Project not found", description: "It may have been deleted.", variant: "destructive" });
        navigate("/dashboard", { replace: true });
        return;
      }
      setProject(data);
    })();
  }, [projectId, navigate, toast]);

  useEffect(() => {
    if (project) void loadVersions(project.name).catch(() => setVersions([]));
  }, [project, loadVersions]);

  // Remember the project being worked on, so Close in the labelling tool comes back here. The
  // sidebar does the same, but on a narrow screen it isn't on the page until opened.
  useEffect(() => {
    if (!project?.id) return;
    try {
      localStorage.setItem(`visionm_playground_last_project_${user?.id ?? "anon"}`, project.id);
    } catch {
      // a convenience only
    }
  }, [project?.id, user?.id]);

  // Top trail: Dashboard > mission > step (instead of the project id from the address)
  const { setItems: setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    if (!project) return;
    const mission = (project.description ?? "").includes(" · ") ? (project.description ?? "").split(" · ")[1] : missionLabel(project.name);
    const stepLabel = { label: project.is_practice ? "Label" : "Upload & label", train: "Train", test: "Test & evaluate", report: "Report", practice: "Warm-up" }[step];
    setBreadcrumbs([
      { label: "Overview", href: "/dashboard" },
      ...(project.is_practice ? [{ label: "Moderate", href: "/moderate" }] : []),
      { label: mission, href: `/dataset/${project.id}` },
      { label: stepLabel },
    ]);
    return () => setBreadcrumbs(null);
  }, [project, step, setBreadcrumbs]);

  // The company's projects, for the switcher in the mission bar
  useEffect(() => {
    if (!profile?.company_id) return;
    listProjects({ liveOnly: false })
      .then((data) => setAllProjects(data ?? []))
      .catch(() => setAllProjects([]));
  }, [profile?.company_id]);

  useEffect(() => {
    if (!projectId) return;
    getLevels()
      .then(({ levels }) => setLevel(levels.find((l) => l.level !== BEGINNER && l.projectId === projectId) ?? null))
      .catch(() => undefined);
  }, [projectId, step]);

  useEffect(() => {
    getLearningProgress()
      .then((p) => {
        setHasModel(p.models > 0);
        setHasPrediction(p.predictions > 0);
      })
      .catch(() => undefined);
  }, []);

  // ---- Load the selected dataset's images (metadata only; thumbnails load per card) ----
  const loadFiles = useCallback(async (datasetId: string) => {
    setLoadingFiles(true);
    try {
      const { images, labelledNames } = await readImages(datasetId);
      setFiles(images);
      setLabelled(new Set(labelledNames));
    } catch (err) {
      // Keep what's on screen: an empty list would look like the photos were gone
      toast({ title: "Couldn't load images", description: (err as Error).message, variant: "destructive" });
    } finally {
      setLoadingFiles(false);
    }
  }, [toast]);

  // While more training photos are being added: check every 5 s, then show them
  useEffect(() => {
    if (!project) return;
    if (!augmentingFrom) {
      // Started before this page loaded: follow it too
      const running = versions?.find((v) => !v.isAugmented && v.augmentationStatus === "running");
      if (running) setAugmentingFrom(running.datasetId);
      return;
    }
    const target = versions?.find((v) => v.datasetId === augmentingFrom);
    if (target?.augmentationStatus === "succeeded") {
      setAugmentingFrom(null);
      setSelectedId(target.datasetId);
      void loadFiles(target.datasetId);
      toast({ title: "More training photos ready", description: "They're in your dataset. Train on it in the next step." });
      return;
    }
    if (!target || target.augmentationStatus === "failed") {
      setAugmentingFrom(null);
      toast({ title: "Couldn't make more photos", description: "Please try again.", variant: "destructive" });
      return;
    }
    const timer = window.setTimeout(() => void loadVersions(project.name).catch(() => undefined), 5000);
    return () => window.clearTimeout(timer);
  }, [augmentingFrom, versions, project, loadVersions, loadFiles, toast]);

  const emptyRetries = useRef(0);
  useEffect(() => {
    setFilter("all");
    setPage(1);
    setBoxes({});
    emptyRetries.current = 0;
    if (selectedId) void loadFiles(selectedId);
  }, [selectedId, loadFiles]);

  // The server says this dataset has photos but the page has none (e.g. it was read while extra
  // photos were being made): read them again, a few times, rather than show "0 images"
  const selectedTotal = versions?.find((v) => v.datasetId === selectedId)?.totalImages ?? 0;
  useEffect(() => {
    if (!selectedId || loadingFiles || files.length > 0 || selectedTotal <= 0 || emptyRetries.current >= 5) return;
    const timer = window.setTimeout(() => {
      emptyRetries.current += 1;
      void loadFiles(selectedId);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [selectedId, loadingFiles, files.length, selectedTotal, loadFiles]);

  const isLabelled = useCallback(
    (f: ImageFile) => labelled.has(baseOf(f.storedName)) || labelled.has(baseOf(f.originalName)),
    [labelled]
  );

  const counts = useMemo(() => {
    let training = 0, validation = 0, test = 0, unlabelled = 0, copies = 0;
    for (const f of files) {
      if (isCopy(f)) copies += 1;
      const kind = splitOf(f.folder).kind;
      if (kind === "training") training += 1;
      if (f.folder === "val") validation += 1;
      if (kind === "test") test += 1;
      if (!isLabelled(f)) unlabelled += 1;
    }
    return { all: files.length, training, validation, test, unlabelled, labelled: files.length - unlabelled, copies, ownLabelled: files.length - unlabelled - copies };
  }, [files, isLabelled]);

  // With the groups hidden (nothing sorted yet), only "All images" can be picked
  const groupsHidden = counts.training + counts.test === 0;
  useEffect(() => {
    if (groupsHidden && filter !== "all") setFilter("all");
  }, [groupsHidden, filter]);

  const visible = useMemo(() => {
    const filtered = files.filter((f) => {
      if (filter === "training") return f.folder === "train";
      if (filter === "validation") return f.folder === "val";
      if (filter === "test") return splitOf(f.folder).kind === "test";
      if (filter === "unlabelled") return !isLabelled(f);
      return true;
    });
    return { total: filtered.length, items: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
  }, [files, filter, page, isLabelled]);
  const totalPages = Math.max(1, Math.ceil(visible.total / PAGE_SIZE));
  const testFiles = useMemo(() => files.filter((f) => f.folder === "test"), [files]);
  /** The photos a model learns from (before the split, everything but the test photos) */
  const trainFileIds = useMemo(() => {
    const split = files.some((f) => f.folder === "train");
    return files.filter((f) => (split ? f.folder === "train" : f.folder !== "test" && f.folder !== "val")).map((f) => f.id);
  }, [files]);

  // ---- Boxes for the images on this page ----
  useEffect(() => {
    if (!selectedId) return;
    const missing = visible.items.filter((f) => !(f.id in boxes)).map((f) => f.id);
    if (!missing.length) return;
    let cancelled = false;
    apiRequest<{ classes: { index: number; name: string }[]; labels: Record<string, Box[]> }>(
      `/dataset/${encodeURIComponent(selectedId)}/file-labels?ids=${missing.map(encodeURIComponent).join(",")}`
    )
      .then((json) => {
        if (cancelled) return;
        // By index: a class hidden in the Playground (e.g. "product") leaves a gap
        const names: string[] = [];
        for (const c of json.classes) names[c.index] = c.name;
        setClassNames(names);
        setBoxes((prev) => {
          const next = { ...prev };
          for (const id of missing) next[id] = json.labels[id] ?? [];
          return next;
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [selectedId, visible.items, boxes]);

  // ---- Upload (own dataset only) ----
  const maxImages = typeof limits?.imagesPerDataset === "number" ? limits.imagesPerDataset : null;
  const imagesInOwn = ownDataset ? (ownDataset.datasetId === selectedId ? files.length : ownDataset.totalImages ?? 0) : 0;
  const spaceLeft = maxImages === null ? null : Math.max(0, maxImages - imagesInOwn);

  const uploadImages = async (images: File[]) => {
    if (!project) return;

    setUploading(true);
    try {
      if (ownDataset) {
        const folder = (ownDataset.trainCount ?? 0) > 0 ? "train" : "unlabeled";
        const result = await addDatasetFiles(ownDataset.datasetId, images, folder);
        toast({ title: "Images added", description: result.message || `Added ${result.addedImages ?? result.added} image(s).` });
        await loadVersions(project.name);
        setSelectedId(ownDataset.datasetId);
        await loadFiles(ownDataset.datasetId);
      } else {
        const newId = await uploadUnlabelledDataset(companyName, project.name, "my-images", images);
        toast({ title: "Images uploaded", description: `${images.length} image(s) added. Label them to teach your model.` });
        await loadVersions(project.name);
        if (newId) setSelectedId(newId);
      }
    } catch (err) {
      toast({ title: "Upload failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const confirmDeletion = async () => {
    if (!selectedId || !project || !toDelete) return;
    const target = toDelete;
    setToDelete(null);
    setDeleting(true);
    try {
      if (target === "dataset") {
        await apiRequest(`/dataset/${encodeURIComponent(selectedId)}`, { method: "DELETE", maxRetries: 1 });
        setFiles([]);
        setLabelled(new Set());
        setJustDone([]);
        setSelectedId(null);
        await loadVersions(project.name);
        const { levels } = await getLevels();
        setLevel(levels.find((l) => l.level !== BEGINNER && l.projectId === project.id) ?? null);
        toast({ title: "Dataset deleted", description: "Your project is still here. Add new photos to carry on." });
      } else {
        await deleteDatasetFile(selectedId, target.id);
        await Promise.all([loadVersions(project.name), loadFiles(selectedId)]);
        toast({ title: "Photo deleted", description: photoName(target.originalName) });
      }
    } catch (err) {
      toast({ title: "Couldn't delete", description: (err as Error).message, variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  const openLabelling = (file: ImageFile) => {
    if (!selectedId) return;
    navigate(`/annotation/${encodeURIComponent(selectedId)}?image=${encodeURIComponent(file.storedName || file.originalName)}${level ? `&level=${level.level}` : ""}`);
  };

  // Boxes are saved as they're drawn, but training and extra photos read the label files:
  // write them on the way in, so the student doesn't have to press Save Annotations first
  const writeLabels = useCallback(async () => {
    if (!dataset || isSample || dataset.isAugmented || !project) return;
    const result = await apiRequest<{ copiesRemoved?: number }>(`/dataset/${encodeURIComponent(dataset.datasetId)}/convert-annotations-to-labels`, {
      method: "POST",
      body: JSON.stringify({ modelType: "YOLO" }),
      maxRetries: 1,
    });
    if (result?.copiesRemoved) {
      toast({ title: "Extra photos removed", description: "Your labels changed, so make more training photos again in the labelling step." });
    }
    await loadVersions(project.name);
    await loadFiles(dataset.datasetId);
  }, [dataset, isSample, project, loadVersions, loadFiles, toast]);

  const [preparing, setPreparing] = useState(false);
  const preparedFor = useRef<string | null>(null);
  const hasLabelsToWrite = !loadingFiles && !isSample && !dataset?.isAugmented && counts.labelled > 0;
  useEffect(() => {
    if (step !== "train") {
      preparedFor.current = null;
      return;
    }
    if (!selectedId || !hasLabelsToWrite || preparedFor.current === selectedId) return;
    preparedFor.current = selectedId;
    setPreparing(true);
    // A training still running keeps the labels it has (the server refuses): the page stays usable
    writeLabels()
      .catch(() => undefined)
      .finally(() => setPreparing(false));
  }, [step, selectedId, hasLabelsToWrite, writeLabels]);

  // Steps of the level this screen shows are done (the server ignores them for any other mission)
  const levelMission = project ? ((project.description ?? "").includes(" · ") ? (project.description ?? "").split(" · ")[1] : project.name) : null;
  const doneSteps = !dataset || loadingFiles
    ? ""
    : [
        !isSample && counts.all > 0 && "upload",
        !isSample && counts.ownLabelled >= 20 && "label",
        ((dataset.isAugmented && dataset.status === "ready") || counts.copies > 0) && "augment",
      ]
        .filter(Boolean)
        .join(",");
  useEffect(() => {
    if (!levelMission || !doneSteps) return;
    for (const done of doneSteps.split(",")) saveLevelProgress({ mission: levelMission, step: done });
  }, [levelMission, doneSteps]);

  const [showDataTour, setShowDataTour] = useFirstTimeTour("l2_data", !!level && step === "label" && !!dataset && !isSample && !loadingFiles);

  if (!project || versions === null) return <LoadingState message="Loading your project..." />;

  const [industryName, missionName] = (project.description ?? "").includes(" · ")
    ? (project.description ?? "").split(" · ")
    : [null, project.name];
  /** The mission as shown: a practice space's name is only for the server */
  const title = isPractice ? missionLabel(project.name) : missionName;
  const ownDatasetsAllowed = planAccess.data?.access?.features?.trainOnOwnDatasets ?? false;
  // A sample you label yourself keeps GSN's photos, and extra photos are made from another version: no adding to either
  const canUpload = !isSample && !dataset?.labelledSampleOf && !dataset?.isAugmented && ownDatasetsAllowed;

  // "Make more training photos": copies added to the company's own labelled dataset, up to 500 photos
  const makeMorePhotos = async (target: number) => {
    if (!dataset) return;
    try {
      await writeLabels();
      await apiRequest(`/dataset/${encodeURIComponent(dataset.datasetId)}/augment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionName: `${dataset.version}-more-photos`.slice(0, 50), options: { targetTrainTotal: target } }),
        maxRetries: 1,
      });
      // The last read still says how the previous run ended, which would look like this one finishing
      setVersions((prev) =>
        prev
          ?.filter((v) => !v.isAugmented)
          .map((v) => (v.datasetId === dataset.datasetId ? { ...v, augmentationStatus: "running" } : v)) ?? prev
      );
      setAugmentingFrom(dataset.datasetId);
      toast({ title: "Making more training photos", description: "This takes a few minutes. You can stay on this page." });
      if (project) void loadVersions(project.name);
    } catch (err) {
      toast({ title: "Couldn't make more photos", description: (err as Error).message, variant: "destructive" });
    }
  };

  // "Label this sample myself": GSN's photos without GSN's labels, in this project
  const labelSampleYourself = async () => {
    if (!dataset?.linkedFrom || !project) return;
    setLabelling(true);
    try {
      const res = await fetch(apiUrl(`/samples/datasets/${encodeURIComponent(dataset.linkedFrom)}/label-yourself`), {
        method: "POST",
        headers: { ...(await getAuthHeaders()), "Content-Type": "application/json" },
        body: JSON.stringify(labelCount ? { project: project.name, count: labelCount } : { project: project.name }),
      });
      const json = await res.json().catch(() => ({}));
      // Already labelling it: open that one
      if (!res.ok && !(res.status === 409 && json.datasetId)) {
        throw new Error(json.message || json.error || `Request failed: ${res.status}`);
      }
      await loadVersions(project.name);
      setSelectedId(String(json.datasetId));
      toast({
        title: res.ok ? "Sample added for you to label" : "You're already labelling this sample",
        description: "Its photos are being prepared. Then label them and train.",
      });
    } catch (err) {
      toast({ title: "Couldn't add the sample", description: (err as Error).message, variant: "destructive" });
    } finally {
      setLabelling(false);
    }
  };
  const showDropZone = canUpload && (!!dataset || !ownDataset);
  // Labelling comes before training: while there aren't enough labelled photos, Next opens the next photo to label
  const firstToLabel = !isSample && !dataset?.isAugmented && counts.ownLabelled < MIN_LABELLED ? files.find((f) => !isLabelled(f)) : undefined;

  const badges = [
    { label: "Industry explorer", done: true },
    { label: "Label investigator", done: counts.labelled > 0 },
    { label: "Model builder", done: hasModel },
    { label: "Result Review", done: hasPrediction },
  ];
  const levelDone = (id: string) => !!level && (level.completedSteps.includes(id) || justDone.includes(id));
  const labelDone = levelDone("label") || (!!level && !isSample && counts.ownLabelled >= MIN_LABELLED);
  const trainDone = levelDone("train") || level?.training?.status === "completed";
  const testDone = levelDone("test");
  const reportDone = levelDone("report");
  const markLevelStep = (id: string) => setJustDone((prev) => [...prev, id]);
  const steps = [
    ...(isPractice ? [{ label: "Warm-up", active: step === "practice", done: levelDone("practice"), locked: false, id: "practice" as const }] : []),
    { label: isPractice ? "Label" : "Upload & label", active: step === "label", done: labelDone, locked: false, id: "label" as const },
    { label: "Train", active: step === "train", done: trainDone, locked: !!level && !labelDone, id: "train" as const },
    { label: "Test & evaluate", active: step === "test", done: testDone, locked: !!level && !trainDone, id: "test" as const },
    { label: "Report", active: step === "report", done: reportDone, locked: !!level && !testDone, id: "report" as const },
  ];
  const guide = !level ? null : isPractice && (step === "practice" || step === "label") ? PRACTICE_GUIDE[step] : step !== "practice" ? LEVEL_GUIDE[step] : null;
  // The groups only mean something once labelled photos have been sorted into them: until then
  // every count but "All images" is 0 or everything, so only that one is shown, and photos carry no tag
  const splitShown = !groupsHidden;
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All images", count: counts.all },
    ...(splitShown
      ? [
          { id: "training" as Filter, label: "Training", count: counts.training - counts.validation },
          { id: "validation" as Filter, label: "Validation", count: counts.validation },
          { id: "test" as Filter, label: "Held-out test", count: counts.test },
          { id: "unlabelled" as Filter, label: "Needs a label", count: counts.unlabelled },
        ]
      : []),
  ];

  return (
    <motion.div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        {step === "label" ? (
          <div>
            {level && (
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {levelName(level.level)}
              </p>
            )}
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Give your model good examples.</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isPractice ? "Label GSN's photos carefully: your model learns only from your boxes." : "Add images, check their labels and keep test images separate."}
            </p>
          </div>
        ) : step === "practice" ? (
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Learn to label.</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Practise on real inspection photos, with hints when you&apos;re stuck and feedback on every box.
            </p>
          </div>
        ) : (
          <div />
        )}
        {level && step === "label" && dataset && !isSample && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowDataTour(true)}>
            <HelpCircle className="h-4 w-4" aria-hidden="true" /> Show guide
          </Button>
        )}
      </div>
      <GuidedTour steps={PROJECT_DATA_TOUR} open={showDataTour && step === "label"} onClose={() => setShowDataTour(false)} />

      {/* Mission bar: which project this is, and a switcher to the company's other projects */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-secondary/40 px-4 py-3 md:px-5">
        {isPractice ? (
          <div className="flex min-w-0 items-center gap-3 px-2 py-1.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Moderate practice</span>
              <span className="block truncate font-semibold text-foreground">{title}</span>
            </span>
          </div>
        ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="group flex min-w-0 items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-background/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Switch project"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {level ? "Project" : industryName ?? "Project"}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  <span className="truncate">{missionName}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Your projects
            </DropdownMenuLabel>
            {allProjects.map((p) => {
              const [pIndustry, pMission] = (p.description ?? "").includes(" · ") ? (p.description ?? "").split(" · ") : [null, p.name];
              return (
                <DropdownMenuItem
                  key={p.id}
                  onSelect={() => navigate(step === "label" ? `/dataset/${p.id}` : `/dataset/${p.id}?step=${step}`)}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{pMission}</span>
                    {pIndustry && <span className="block truncate text-xs text-muted-foreground">{pIndustry}</span>}
                  </span>
                  {p.id === project.id && <Check className="h-4 w-4 shrink-0 text-ring" />}
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => navigate("/dashboard")} className="gap-2">
              <Plus className="h-4 w-4" /> Start a new mission
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setConfirmDelete(true)}
              className="gap-2 text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Trash2 className="h-4 w-4" /> Delete this project
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        )}
        <DeleteProjectModal
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          companyName={company?.name ?? ""}
          projectName={project.name ?? ""}
          {...(isPractice && {
            title: "Start this practice again?",
            intro: "Your labels, models and tests in this practice go, and you choose the photos afresh:",
            confirmLabel: "Start again",
          })}
          note={
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>{isPractice ? "Download any report you want to keep first." : "GSN's ready-made samples and models aren't affected: only your copy in this project goes."}</li>
              <li>Deleting doesn't give back this month's training runs or predictions.</li>
            </ul>
          }
          onDeleted={() => {
            try {
              const key = `visionm_playground_last_project_${user?.id ?? "anon"}`;
              if (localStorage.getItem(key) === project.id) localStorage.removeItem(key);
            } catch {
              // a convenience only
            }
            if (isPractice) {
              navigate(practiceSampleId ? `/moderate?sample=${practiceSampleId}` : "/moderate");
              return;
            }
            toast({ title: "Project deleted", description: `"${missionName}" is gone, and its project slot is free again.` });
            void planAccess.refresh();
            navigate("/dashboard");
          }}
        />

        <div className="flex flex-wrap items-center gap-2">
          {versions.length > 1 && (
            <select
              value={selectedId ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-9 rounded-md border bg-card px-3 text-sm"
              aria-label="Dataset"
            >
              {versions.map((v) => (
                <option key={v.datasetId} value={v.datasetId}>
                  {v.isLinkedSample
                    ? `GSN sample · ${v.version}`
                    : v.labelledSampleOf
                      ? `GSN photos, my labels · ${v.version}`
                      : v.isAugmented
                        ? `Extra training photos · ${v.version}`
                        : `My images · ${v.version}`}
                </option>
              ))}
            </select>
          )}
        {isPractice ? (
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmDelete(true)}>
              Start again
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/moderate")}>
              Choose another dataset
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" onClick={() => navigate("/dashboard")}>
            Explore worlds
          </Button>
        )}
        </div>
      </div>

      {/* Badges (a level shows its own steps instead) */}
      {!level && (
      <div className="flex flex-wrap gap-2">
        {badges.map((b) => (
          <span
            key={b.label}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs",
              b.done ? "border-success/40 bg-success/10 text-foreground" : "text-muted-foreground"
            )}
          >
            {b.done ? <Check className="h-3 w-3 text-success" /> : <Circle className="h-3 w-3" />}
            {b.label}
          </span>
        ))}
      </div>
      )}

      {/* Steps */}
      <nav className={cn("grid grid-cols-2 overflow-hidden rounded-xl border", isPractice ? "sm:grid-cols-5" : "sm:grid-cols-4")} aria-label="Steps">
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            disabled={s.locked}
            onClick={() => goToStep(s.id)}
            aria-current={s.active ? "step" : undefined}
            className={cn(
              "flex items-center justify-center gap-2 border-b border-r px-3 py-3 text-sm transition-colors last:border-r-0 sm:border-b-0",
              s.active ? "bg-secondary font-medium text-foreground" : "bg-card text-muted-foreground",
              !s.locked && "hover:bg-secondary/60 hover:text-foreground",
              s.locked && "cursor-not-allowed opacity-60"
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                s.done ? "bg-success text-white" : s.active ? "bg-foreground text-background" : "border"
              )}
            >
              {s.done ? <Check className="h-3 w-3" aria-label="Done" /> : i + 1}
            </span>
            {s.label}
            {s.locked && <Lock className="h-3 w-3" aria-label="Locked" />}
          </button>
        ))}
      </nav>

      {guide && <StepGuide what={guide.what} why={guide.why} />}
      {isPractice && step === "practice" && !levelDone("practice") && (
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => goToStep("label")}>
          Skip the warm-up <ArrowRight className="h-4 w-4" />
        </Button>
      )}
      {level?.level === MODERATE && step !== "practice" && <ConceptButtons concepts={STEP_CONCEPTS[step]} />}

      {step === "report" && level && reportDone && (
        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <Check className="h-5 w-5 text-success" aria-hidden="true" /> {levelName(level.level)} complete
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {level.level === MODERATE
                ? "You labelled photos, trained a model and tested it. Next, in Advanced, you do it with your own photos."
                : "You trained and tested your own model. To make it better, label more photos and train again."}
            </p>
          </div>
          <Button className="gap-1.5" onClick={() => navigate(level.level === MODERATE ? "/advanced" : "/dashboard")}>
            {level.level === MODERATE ? "Go to Advanced" : "Back to overview"} <ArrowRight className="h-4 w-4" />
          </Button>
        </section>
      )}

      {step === "train" && (
        preparing ? (
          <div className="flex justify-center rounded-2xl border bg-card py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : dataset && selectedId ? (
          <PlaygroundTrainStep
            projectId={project.id}
            companyName={companyName}
            projectName={project.name}
            datasetId={selectedId}
            isSample={isSample}
            classNames={classNames}
            counts={
              // The dataset's own split numbers when it has them (PCB keeps its split only on disk)
              (dataset.trainCount ?? 0) > 0
                ? { training: dataset.trainCount ?? 0, validation: dataset.valCount ?? 0, test: dataset.testCount ?? 0, labelled: counts.labelled }
                : { training: counts.training - counts.validation, validation: counts.validation, test: counts.test, labelled: counts.labelled }
            }
            trainFileIds={trainFileIds}
            augmented={!!dataset.isAugmented || counts.copies > 0}
            limits={limits}
            onTestModel={() => goToStep("test")}
            missionName={missionName}
            guided={!!level}
          />
        ) : (
          <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            Add photos and label them first: the model needs labelled photos to learn from.
          </p>
        )
      )}

      {step === "practice" && (
        practiceSampleId ? (
          warmUpFiles ? (
            <PlaygroundLabelPractice
              datasetId={practiceSampleId}
              files={warmUpFiles}
              continueLabel="Next: label your photos"
              onContinue={() => goToStep("label")}
              onFinished={(score, cleanPhotos, practicePhotos, practiceTotal) => {
                markLevelStep("practice");
                saveLevelProgress({ mission: missionName, step: "practice", practiceScore: score ?? undefined, cleanPhotos, practicePhotos, practiceTotal });
              }}
            />
          ) : (
            <div className="flex justify-center rounded-2xl border bg-card py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )
        ) : (
          <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">The warm-up is part of Moderate.</p>
        )
      )}

      {step === "report" && <PlaygroundReportStep projectId={project.id} onGoToTest={() => goToStep("test")} guided={!!level} />}

      {step === "test" && (
        dataset && selectedId ? (
          <PlaygroundTestStep
            projectId={project.id}
            companyName={companyName}
            projectName={project.name}
            datasetId={selectedId}
            sampleProject={sampleProject}
            missionName={missionName}
            reportTitle={title}
            industryName={level ? null : industryName}
            onTestFinished={() => markLevelStep("test")}
            onReportCreated={() => {
              markLevelStep("report");
              goToStep("report");
            }}
            preferUpload={searchParams.get("try") === "1"}
            testFiles={testFiles}
            classNames={classNames}
            guided={!!level}
          />
        ) : (
          <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            Add photos and label them first: you need photos to test a model on.
          </p>
        )
      )}

      {/* Dataset */}
      {step === "label" && (
      <section className="rounded-2xl border bg-card p-5 md:p-6" aria-labelledby="dataset-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div data-tour="l2-dataset">
            <h2 id="dataset-heading" className="text-xl font-semibold text-foreground">
              {!dataset
                ? title
                : isSample
                  ? `GSN sample · ${dataset.version}`
                  : dataset.isAugmented
                    ? `Extra training photos · ${dataset.version}`
                    : dataset.labelledSampleOf
                      ? "GSN photos, my labels"
                      : "My images"}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {dataset && augmentingFrom === dataset.datasetId
                ? "Making extra training photos… the counts update when they're ready."
                : dataset
                ? `${counts.all} images · ${counts.labelled} labelled · ${counts.test} held-out test`
                : "No images yet. Add your own to get started."}
            </p>
          </div>
          {dataset && !isSample && !isPractice && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive hover:text-destructive"
              disabled={deleting}
              onClick={() => setToDelete("dataset")}
            >
              <Trash2 className="h-4 w-4" /> Delete this dataset
            </Button>
          )}
        </div>

        {showDropZone && (
          <div data-tour="l2-add" className="mt-5">
            <PhotoDropZone uploading={uploading} rules={photoRulesFrom(limits)} spaceLeft={spaceLeft} onPhotos={(images) => void uploadImages(images)} />
          </div>
        )}

        {isSample && (
          <p className="mt-5 border-l-2 border-ring bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
            This is a ready-made GSN sample: real inspection photos, already labelled. The coloured boxes show what each
            label marks. Samples can&apos;t be changed, and GSN&apos;s labels can&apos;t be used for training.
            {ownDatasetsAllowed && (
              <>
                {" "}
                To train your own model, label these photos yourself.
                <span className="mt-3 flex flex-wrap items-center gap-2">
                  {labelCount && <PhotoCountSelect available={photosToLabel} value={labelCount} onChange={setLabelCount} disabled={labelling} />}
                  <Button size="sm" className="gap-1.5" disabled={labelling} onClick={() => void labelSampleYourself()}>
                    {labelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
                    Label this sample myself
                  </Button>
                </span>
              </>
            )}
          </p>
        )}

        {dataset && !isSample && !dataset.isAugmented && ownDatasetsAllowed && (
          <div data-tour="l2-more" className="mt-5 rounded-xl border bg-secondary/30 p-4">
            <p className="text-sm font-medium text-foreground">Make more training photos</p>
            <p className="mt-1 text-sm text-muted-foreground">
              A few photos rarely train a good model. Make varied copies of your labelled photos (flipped, rotated,
              brighter or darker), with the labels moved to match. Each copy stays in the same set as its photo, so the model is never tested on a photo it learned from.
            </p>
            {augmentingFrom === dataset.datasetId ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Making photos... this takes a few minutes.
              </p>
            ) : counts.ownLabelled < 20 ? (
              <p className="mt-3 text-sm text-muted-foreground">Label more photos first ({counts.ownLabelled} labelled so far).</p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {[100, 250, 500]
                  // Copies are made of labelled photos only
                  .filter((n) => n > counts.ownLabelled)
                  .map((n) => (
                    <Button key={n} size="sm" variant="outline" onClick={() => void makeMorePhotos(n)}>
                      Up to {n} photos
                    </Button>
                  ))}
                <span className="text-xs text-muted-foreground">
                  {counts.copies > 0 ? `This dataset has ${counts.ownLabelled} of your labelled photos and ${counts.copies} copies. ` : ""}
                  The number is the total, your photos included. They're added to this dataset, replacing any copies made before.
                </span>
              </div>
            )}
          </div>
        )}

        {dataset && (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {/* The guide's step on the groups waits until they're shown */}
              <div data-tour={splitShown ? "l2-filters" : undefined} className="flex flex-wrap gap-2" role="tablist" aria-label="Filter images">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.id}
                    onClick={() => {
                      setFilter(f.id);
                      setPage(1);
                    }}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                      filter === f.id ? "border-ring bg-secondary font-medium text-foreground" : "text-muted-foreground hover:border-ring/60"
                    )}
                  >
                    {f.label} <span className="text-xs opacity-70">{f.count}</span>
                  </button>
                ))}
              </div>
              {firstToLabel ? (
                <Button data-tour="l2-next" className="gap-1.5" onClick={() => openLabelling(firstToLabel)}>
                  Next: label your photos
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button data-tour="l2-next" className="gap-1.5" onClick={() => goToStep("train")} disabled={level ? !labelDone : counts.labelled === 0}>
                  Next: train a model
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>

            {classNames.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>Labels:</span>
                {classNames.map((name, i) => (
                  <span key={name} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: BOX_COLORS[i % BOX_COLORS.length] }} />
                    {name.replace(/_/g, " ")}
                  </span>
                ))}
              </div>
            )}

            {loadingFiles ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : visible.total === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No images here.</p>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {visible.items.map((f, i) => {
                  const split = splitOf(f.folder);
                  const done = isLabelled(f);
                  return (
                    <article key={f.id} data-tour={i === 0 ? "l2-first-photo" : undefined} className="overflow-hidden rounded-xl border bg-background/40">
                      <div className="relative aspect-[4/3] bg-pg-ink">
                        {/* Held-out test photos are only for testing the model, so their labels aren't shown */}
                        <LabelledThumbnail datasetId={selectedId!} file={f} boxes={split.kind === "test" ? undefined : boxes[f.id]} classNames={classNames} />
                        {splitShown && (
                          <span
                            className={cn(
                              "absolute left-2 top-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                              split.kind === "test" ? "bg-pg-accent text-pg-ink" : "bg-black/60 text-white"
                            )}
                          >
                            {split.label}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 p-3">
                        <p className="truncate text-xs text-foreground" title={photoName(f.originalName, (page - 1) * PAGE_SIZE + i + 1)}>
                          {photoName(f.originalName, (page - 1) * PAGE_SIZE + i + 1)}
                        </p>
                        {isSample ? (
                          <p className={cn("text-xs", done ? "text-success" : "text-muted-foreground")}>
                            {done ? `${boxes[f.id]?.length ?? "…"} label${boxes[f.id]?.length === 1 ? "" : "s"}` : "No label"}
                          </p>
                        ) : (
                          <div className="flex gap-1.5">
                            {isCopy(f) ? (
                              <p className="flex h-8 min-w-0 flex-1 items-center text-xs text-muted-foreground">Extra copy</p>
                            ) : (
                            <Button
                              variant={done ? "outline" : "default"}
                              size="sm"
                              className="h-8 min-w-0 flex-1 gap-1.5 text-xs"
                              onClick={() => openLabelling(f)}
                            >
                              <PenLine className="h-3.5 w-3.5" />
                              {done ? "Edit labels" : "Label"}
                            </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 w-8 shrink-0 p-0 text-destructive hover:text-destructive"
                              disabled={deleting}
                              onClick={() => setToDelete(f)}
                              aria-label={`Delete ${photoName(f.originalName, (page - 1) * PAGE_SIZE + i + 1)}`}
                              title="Delete this photo"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-3 text-sm">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </section>
      )}

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{toDelete === "dataset" ? "Delete this dataset?" : "Delete this photo?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete === "dataset"
                ? dataset?.isAugmented
                  ? `All ${counts.all} photos in this set of extra training photos go. Your own photos and labels stay.`
                  : `All ${counts.all} photos and their labels go, extra copies included. Your project and trained models stay${level ? `, and ${levelName(level.level)} starts again` : ""}. This can't be undone.`
                : `${photoName(toDelete?.originalName, undefined, "This photo")} and its labels go. This can't be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => void confirmDeletion()}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default PlaygroundProjectPage;
