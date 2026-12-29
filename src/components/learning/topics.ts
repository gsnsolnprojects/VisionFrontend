/**
 * The Learning centre's topics, in reading order. "Know more" buttons name one of these;
 * what each page teaches is in ./study.
 */

export type ChapterId = "basics" | "types" | "data" | "training" | "results" | "factory";

export const CHAPTERS: { id: ChapterId; title: string; blurb: string }[] = [
  { id: "basics", title: "How machines see", blurb: "What a photo is to a computer, and how it learns from one." },
  { id: "types", title: "Types of vision AI", blurb: "Four kinds of answers a model can give about a photo." },
  { id: "data", title: "Photos and labels", blurb: "The study material: what goes in decides what comes out." },
  { id: "training", title: "Training a model", blurb: "What happens after you press Start, and what each setting does." },
  { id: "results", title: "Checking a model", blurb: "The scores, how they are worked out and how to read them." },
  { id: "factory", title: "Using it in a factory", blurb: "From a trained model to a working inspection line." },
];

const LIST = [
  { id: "machine-vision", chapter: "basics", name: "Machine vision", title: "Machine vision and automated inspection", about: "How a camera, a computer and an actuator check every part on a line.", words: "quality control inspector eye brain hand lighting defect" },
  { id: "digital-images", chapter: "basics", name: "Digital images", title: "How a computer sees a photo", about: "Pixels, colour channels and why a photo is really a table of numbers.", words: "pixel resolution rgb grayscale grid dots" },
  { id: "supervised-learning", chapter: "basics", name: "Learning from examples", title: "Learning from examples", about: "Why we show a machine examples instead of writing rules for it.", words: "supervised machine learning rules generalisation ai" },
  { id: "neural-networks", chapter: "basics", name: "The model", title: "Inside a model: neural networks", about: "Neurons, weights and layers: what a model is made of.", words: "neuron weight bias activation layer convolution cnn deep learning parameters" },
  { id: "pre-trained-models", chapter: "basics", name: "Pre-trained models", title: "Pre-trained models and transfer learning", about: "Why a model that has already seen everyday photos learns your job faster.", words: "transfer learning fine-tuning base model coco imagenet" },

  { id: "model-types", chapter: "types", name: "Choosing a type", title: "Choosing the right type of AI", about: "Four types compared: the question each answers and what it costs to teach.", words: "classification detection segmentation anomaly compare" },
  { id: "classification", chapter: "types", name: "Classification", title: "Image classification", about: "One answer for the whole photo, and how it's turned into a probability.", words: "softmax class probability resnet efficientnet sort" },
  { id: "object-detection", chapter: "types", name: "Object detection", title: "Object detection", about: "Finding each object, naming it and putting a box around it.", words: "bounding box yolo rt-detr backbone neck head nms" },
  { id: "segmentation", chapter: "types", name: "Segmentation", title: "Image segmentation", about: "Marking the exact pixels of an object, so it can be measured.", words: "mask outline polygon pixel u-net mask r-cnn dice area" },
  { id: "anomaly-detection", chapter: "types", name: "Anomaly detection", title: "Anomaly detection", about: "Learning only what is normal, then noticing anything different.", words: "outlier unusual normal patchcore padim heat map" },

  { id: "dataset", chapter: "data", name: "Dataset", title: "The dataset", about: "What belongs in it, how much is enough, and how it becomes unfair.", words: "images classes balance variety bias how many photos" },
  { id: "good-photos", chapter: "data", name: "Good photos", title: "Taking photos a model can learn from", about: "Light, focus, exposure and framing, and what each does to the pixels.", words: "lighting focus blur exposure contrast camera distance angle" },
  { id: "labelling", chapter: "data", name: "Labelling", title: "Labels and bounding boxes", about: "What a label really stores, and what a careless one teaches.", words: "annotation box class coordinates ground truth label" },
  { id: "data-split", chapter: "data", name: "Training, validation and test", title: "Training, validation and test photos", about: "Why photos are split into three groups, and how a score becomes false.", words: "split held-out test set validation leakage unseen exam" },
  { id: "augmentation", chapter: "data", name: "Data augmentation", title: "Data augmentation", about: "Making changed copies of a photo, and the changes that do harm.", words: "flip rotate brightness copies augment" },

  { id: "training", chapter: "training", name: "Training", title: "What happens during training", about: "The loop of guessing, measuring the mistake and correcting it.", words: "gradient descent backpropagation forward pass learn" },
  { id: "loss", chapter: "training", name: "Loss", title: "Loss: measuring the mistake", about: "The number training tries to make small, and how to read its curve.", words: "loss curve error cost function box loss class loss" },
  { id: "training-settings", chapter: "training", name: "Parameters", title: "Training parameters", about: "The five choices you make before training, and how they affect each other.", words: "hyperparameters settings tuning parameters" },
  { id: "epochs", chapter: "training", name: "Epochs", title: "Epochs", about: "How often the model goes through all the training photos.", words: "epoch pass iterations steps early stopping" },
  { id: "overfitting", chapter: "training", name: "Overfitting", title: "Overfitting and underfitting", about: "The difference between understanding and learning by heart.", words: "overfit underfit memorise generalise" },
  { id: "batch-size", chapter: "training", name: "Batch size", title: "Batch size", about: "How many photos the model studies before each correction.", words: "batch memory gpu gradient noise" },
  { id: "image-size", chapter: "training", name: "Image size", title: "Image size", about: "How many pixels are left of a defect after the photo is resized.", words: "resolution imgsz 640 resize small defects field of view" },
  { id: "learning-rate", chapter: "training", name: "Learning rate", title: "Learning rate", about: "How big a step the model takes with each correction.", words: "step size gradient descent warm-up schedule diverge" },
  { id: "model-size", chapter: "training", name: "Model size", title: "Model size", about: "Nano or Small: what a bigger model gains and what it costs.", words: "nano small parameters speed capacity" },

  { id: "errors", chapter: "results", name: "False alarms and misses", title: "False alarms and missed defects", about: "The four possible outcomes of a check, and what each mistake costs.", words: "false positive false negative true positive confusion matrix cost miss" },
  { id: "precision-recall", chapter: "results", name: "Precision and recall", title: "Precision and recall", about: "Two scores for two kinds of mistakes, with the sums worked out.", words: "metrics accuracy f1 score formula" },
  { id: "iou", chapter: "results", name: "Box overlap (IoU)", title: "Box overlap: IoU", about: "How we decide whether a box is in the right place.", words: "intersection over union overlap box" },
  { id: "map", chapter: "results", name: "mAP", title: "mAP: one score for the whole model", about: "How one number sums up precision, recall and box overlap.", words: "map50 mean average precision curve ap" },
  { id: "confidence", chapter: "results", name: "Confidence", title: "Confidence and its limit", about: "What the percentage beside a box means, and how to choose the limit.", words: "threshold sure probability score 25%" },

  { id: "inspection-line", chapter: "factory", name: "The inspection line", title: "A model on the inspection line", about: "Trigger, photo, decision and action, all before the next part arrives.", words: "conveyor camera trigger plc reject cycle time deployment" },
  { id: "model-drift", chapter: "factory", name: "Keeping a model good", title: "Why a model has to keep learning", about: "How the real world moves away from your photos, and what to do about it.", words: "drift retrain monitoring version new defect" },
] as const satisfies readonly { id: string; chapter: ChapterId; name: string; title: string; about: string; words: string }[];

export type TopicId = (typeof LIST)[number]["id"];
export interface TopicInfo {
  id: TopicId;
  chapter: ChapterId;
  /** Short, for buttons */
  name: string;
  title: string;
  about: string;
  /** Other words a student may search for */
  words: string;
}

export const TOPICS: readonly TopicInfo[] = LIST;
export const topicInfo = (id: string | undefined) => TOPICS.find((t) => t.id === id);
export const topicPath = (id: TopicId) => `/learn/${id}`;
