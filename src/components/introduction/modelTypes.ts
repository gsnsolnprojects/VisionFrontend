import { Boxes, ScanSearch, Shapes, Tags, type LucideIcon } from "lucide-react";

/**
 * The types of vision models the Introduction explains. Each has its own status: when a type gets
 * its own level in the Playground, set its status to "open" and it stops saying "Coming soon".
 */

export type ModelTypeId = "classification" | "detection" | "segmentation" | "anomaly";
/** start: the one students begin with. open: ready to use. soon: not in the Playground yet. */
export type ModelTypeStatus = "start" | "open" | "soon";

export interface ModelType {
  id: ModelTypeId;
  name: string;
  Icon: LucideIcon;
  status: ModelTypeStatus;
  /** What it does, in one line */
  does: string;
  /** The question it answers about a photo */
  question: string;
  /** What you give it to learn from */
  give: string;
  learns: string;
  /** Its answer for the bad apple */
  answer: string;
  goodFor: string;
  /** Well-known models of this type */
  models: string;
}

export const MODEL_TYPES: ModelType[] = [
  {
    id: "classification",
    name: "Classification",
    Icon: Tags,
    status: "soon",
    does: "Says what the whole photo shows.",
    question: "Is it good or bad?",
    give: "Photos sorted into groups: good apples and bad apples.",
    learns: "What makes one group look different from the other.",
    answer: "“Bad.” One answer for the whole photo. It doesn't say where the problem is.",
    goodFor: "Sorting apples into good and bad at a fruit store, or passing and rejecting parts in a factory.",
    models: "ResNet, EfficientNet",
  },
  {
    id: "detection",
    name: "Object detection",
    Icon: ScanSearch,
    status: "start",
    does: "Finds each problem and shows where it is.",
    question: "What is wrong, and where?",
    give: "Photos with a box drawn around each bad spot.",
    learns: "What a bad spot looks like, wherever it is in the photo.",
    answer: "“Two bad spots, here and here.” A box around each one, so you can count them too.",
    goodFor: "Finding the bad spots on apples before they reach the stores, missing tablets in a strip, or bottles without a cap.",
    models: "YOLO, RT-DETR",
  },
  {
    id: "segmentation",
    name: "Segmentation",
    Icon: Shapes,
    status: "soon",
    does: "Marks the exact shape of each problem.",
    question: "What is its exact shape and size?",
    give: "Photos with each bad spot carefully traced along its edge.",
    learns: "Exactly which parts of the photo belong to a bad spot.",
    answer: "“These exact areas.” Now you can measure: here, the bad spots cover about 7% of the side you see.",
    goodFor: "Measuring how much of an apple has gone bad, or how much of a steel plate is rusted.",
    models: "Mask R-CNN, U-Net",
  },
  {
    id: "anomaly",
    name: "Anomaly detection",
    Icon: Boxes,
    status: "soon",
    does: "Learns what's normal, then spots anything different.",
    question: "Does anything look unusual?",
    give: "Mostly photos of good apples.",
    learns: "What a normal apple looks like.",
    answer: "“These parts look unusual.” They glow red. It can't tell you what the problem is called.",
    goodFor: "Noticing an apple that doesn't look normal, or a new factory defect that you have no photos of.",
    models: "PatchCore, PaDiM",
  },
];

export const modelType = (id: ModelTypeId) => MODEL_TYPES.find((t) => t.id === id)!;

export const STATUS_LABEL: Record<ModelTypeStatus, string> = { start: "Start here", open: "Ready", soon: "Coming soon" };
