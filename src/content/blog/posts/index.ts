/**
 * All published blog posts. To add a post: create a file next to this one (copy an existing
 * post), then add it to the list below. Newest first when dates are equal.
 */
import type { BlogAudience, BlogPost } from "../types";
import whatIsComputerVision from "./what-is-computer-vision";
import howImageLabellingWorks from "./how-image-labelling-works";
import aiModelSizes from "./ai-model-sizes-explained";
import howManyImages from "./how-many-images";
import conventionalVsAiVision from "./conventional-vs-ai-vision";
import precisionRecallMap from "./precision-recall-map-explained";
import manualVsAiCosts from "./manual-vs-ai-inspection-costs";
import startAiPilot from "./start-ai-inspection-pilot";
import aiVisionProjects from "./ai-vision-projects-for-resume";
import dataAugmentation from "./data-augmentation-explained";
import machineVisionSystem from "./machine-vision-system";
import automatedVisualInspection from "./automated-visual-inspection";
import visionSystemPrice from "./vision-inspection-system-price";
import chooseManufacturer from "./choose-vision-system-manufacturer";
import aiDefectDetection from "./ai-defect-detection";
import objectDetection from "./object-detection-manufacturing";
import cameraAndLighting from "./camera-and-lighting-guide";
import packagingInspection from "./packaging-inspection";
import aoiPcb from "./aoi-pcb-inspection";
import pharmaInspection from "./pharma-visual-inspection";
import sevenQcTools from "./seven-qc-tools";
import weldingDefects from "./welding-defects";
import classificationDetectionSegmentation from "./classification-detection-segmentation";
import overfittingVsUnderfitting from "./overfitting-vs-underfitting";
import interviewQuestions from "./computer-vision-interview-questions";

const ALL: BlogPost[] = [
  sevenQcTools,
  weldingDefects,
  classificationDetectionSegmentation,
  overfittingVsUnderfitting,
  interviewQuestions,
  machineVisionSystem,
  automatedVisualInspection,
  visionSystemPrice,
  chooseManufacturer,
  aiDefectDetection,
  objectDetection,
  cameraAndLighting,
  packagingInspection,
  aoiPcb,
  pharmaInspection,
  whatIsComputerVision,
  aiModelSizes,
  conventionalVsAiVision,
  manualVsAiCosts,
  howImageLabellingWorks,
  howManyImages,
  precisionRecallMap,
  startAiPilot,
  aiVisionProjects,
  dataAugmentation,
];

/** Newest first; posts with the same date keep the order above */
export const BLOG_POSTS: BlogPost[] = ALL.map((p, i) => ({ p, i }))
  .sort((a, b) => b.p.date.localeCompare(a.p.date) || a.i - b.i)
  .map(({ p }) => p);

export const BLOG_AUDIENCES: { id: BlogAudience; label: string }[] = [
  { id: "students", label: "Students" },
  { id: "engineers", label: "Engineers" },
  { id: "professionals", label: "Professionals" },
  { id: "corporate", label: "Corporate" },
];

export const audienceLabel = (id: BlogAudience) => BLOG_AUDIENCES.find((a) => a.id === id)?.label ?? id;

/** Old addresses of posts that were replaced, so links already shared still work */
export const BLOG_REDIRECTS: Record<string, string> = {
  "ai-for-quality-engineers-what-changes": "conventional-machine-vision-vs-ai-vision-inspection",
  "yolo-nano-vs-small-which-model-size": "ai-model-sizes-explained-which-one-to-train",
};

export const getBlogPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);
