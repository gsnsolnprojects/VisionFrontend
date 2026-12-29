import {
  Award,
  BarChart3,
  Boxes,
  BrainCircuit,
  Factory,
  Gauge,
  GraduationCap,
  Camera,
  Images,
  PenLine,
  Percent,
  SlidersHorizontal,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

/** Beginner's eleven lessons and its final test, in order (services/playgroundLevelService.js has the same ids) */
export type LessonId =
  | "problem"
  | "machine"
  | "examples"
  | "dataset"
  | "labelling"
  | "variations"
  | "training"
  | "settings"
  | "results"
  | "confidence"
  | "factory";
export type StepId = LessonId | "assessment";

export const BEGINNER_STEPS: { id: StepId; label: string; title: string; intro: string; Icon: LucideIcon }[] = [
  { id: "problem", label: "The problem", title: "What can go wrong?", intro: "Every inspection starts with a problem worth solving.", Icon: TriangleAlert },
  { id: "machine", label: "The idea", title: "How do we teach a machine?", intro: "The whole journey in one picture, before we take it step by step.", Icon: BrainCircuit },
  { id: "examples", label: "Why photos", title: "Why do we need images?", intro: "A machine learns to see from examples, the way you did.", Icon: Images },
  { id: "dataset", label: "Good photos", title: "Choose good photos", intro: "What makes a photo good, and how a dataset is put together.", Icon: Camera },
  { id: "labelling", label: "Labelling", title: "Show the model what to look for", intro: "A label is a box around the defect, with its name.", Icon: PenLine },
  { id: "variations", label: "More photos", title: "Turn one photo into many", intro: "Changed copies of your photos give the model more to learn from.", Icon: Boxes },
  { id: "training", label: "Training", title: "How a model learns", intro: "It guesses, checks the label, corrects itself, and does it all again.", Icon: GraduationCap },
  { id: "settings", label: "Settings", title: "The parameters", intro: "Five settings decide how your model learns.", Icon: SlidersHorizontal },
  { id: "results", label: "Results", title: "Training is done. How good is the model?", intro: "Meet your trained model, then check it with scores called metrics.", Icon: Percent },
  { id: "confidence", label: "Confidence", title: "How sure is sure enough?", intro: "You decide how sure the model must be before you believe it.", Icon: Gauge },
  { id: "factory", label: "In the factory", title: "From a model to a factory line", intro: "See a finished model at work.", Icon: Factory },
  { id: "assessment", label: "Final test", title: "Final test", intro: "Ten questions on everything you've learned. Seven right answers pass it.", Icon: Award },
];

/** How a machine is taught, from the first photo to the factory line, and the lessons about each part */
export const JOURNEY: { Icon: LucideIcon; name: string; text: string; lessons: LessonId[] }[] = [
  { Icon: Images, name: "Collect images", text: "Good ones and bad ones", lessons: ["examples", "dataset"] },
  { Icon: PenLine, name: "Mark the defects", text: "So it knows what to look for", lessons: ["labelling", "variations"] },
  { Icon: BrainCircuit, name: "Train", text: "Pre-trained model + your images + parameters", lessons: ["training", "settings"] },
  { Icon: BarChart3, name: "Check the metrics", text: "Is it good enough?", lessons: ["results", "confidence"] },
  { Icon: Factory, name: "Use it on the line", text: "It finds the defects by itself", lessons: ["factory"] },
];

export const stepIndexOf = (id: string | null) => BEGINNER_STEPS.findIndex((s) => s.id === id);
