/**
 * The Learning centre's first-project walkthrough and its glossary. Plain data so it's easy to edit;
 * the topics themselves are in ./topics and ./study.
 */
import type { TopicId } from "./topics";

export type WalkthroughTarget = "overview" | "label" | "train" | "test" | "report";

export const WALKTHROUGH: { title: string; text: string; target: WalkthroughTarget; action: string }[] = [
  {
    title: "Pick one clear question",
    text: "Choose a single defect to find, like a missing screw. A narrow question gives a model you can understand and improve.",
    target: "overview",
    action: "Choose a mission",
  },
  {
    title: "Label every photo the same way",
    text: "Draw boxes the same way on every photo: tight around the defect, every defect, every time. Consistency teaches more than quantity.",
    target: "label",
    action: "Open my photos",
  },
  {
    title: "Keep test photos aside",
    text: "The model must never learn from the photos you test it on, or its score means nothing. Vision-M keeps a held-out test set for you.",
    target: "train",
    action: "See the split",
  },
  {
    title: "Look at the mistakes, not just the score",
    text: "Test on the held-out photos and study the misses and the extra boxes. They tell you which examples to add or fix.",
    target: "test",
    action: "Test a model",
  },
  {
    title: "Write down what you learned",
    text: "Make a report of your test. Note what worked, what didn't, and what you would change next time.",
    target: "report",
    action: "Make a report",
  },
];

/** Each word leads to the topic that explains it */
export const GLOSSARY: { term: string; meaning: string; topic: TopicId }[] = [
  { term: "Anomaly detection", meaning: "Learning only what good parts look like, then marking anything that looks different.", topic: "anomaly-detection" },
  { term: "Augmentation", meaning: "Making extra training photos by flipping, turning, brightening or darkening the ones you have.", topic: "augmentation" },
  { term: "Base model", meaning: "A model already trained on lots of general images, used as the starting point so yours learns faster from fewer photos.", topic: "pre-trained-models" },
  { term: "Batch size", meaning: "How many photos the model looks at before it corrects itself once.", topic: "batch-size" },
  { term: "Bounding box", meaning: "A rectangle drawn around a defect, in a label or in the model's answer.", topic: "labelling" },
  { term: "Class", meaning: "The name of a kind of thing the model finds, like \"missing screw\". Every box has one class.", topic: "labelling" },
  { term: "Classification", meaning: "Giving one answer for the whole photo, such as good or bad.", topic: "classification" },
  { term: "Confidence", meaning: "How sure the model is about a box, from 0 to 1, or 0 to 100%.", topic: "confidence" },
  { term: "Confidence limit", meaning: "The confidence a box needs to be counted. Vision-M uses 25%. Also called a threshold.", topic: "confidence" },
  { term: "Dataset", meaning: "A collection of photos and their labels, used to train and test a model.", topic: "dataset" },
  { term: "Defect", meaning: "A fault that makes a part fail its requirements, such as a missing cap.", topic: "machine-vision" },
  { term: "Detection", meaning: "Finding defects and drawing a box around each one. What Vision-M Playground does.", topic: "object-detection" },
  { term: "Drift", meaning: "When real photos slowly become different from the training photos, and the model gets worse.", topic: "model-drift" },
  { term: "Epoch", meaning: "One full pass over all the training photos during training.", topic: "epochs" },
  { term: "F1 score", meaning: "One number for precision and recall together. It is only high when both are.", topic: "precision-recall" },
  { term: "False alarm", meaning: "The model flags a defect that isn't there (a false positive).", topic: "errors" },
  { term: "Fine-tuning", meaning: "Training a pre-trained model further on your own photos. It's the usual form of transfer learning.", topic: "pre-trained-models" },
  { term: "Held-out test set", meaning: "Photos kept aside and never learned from, used for a final honest check.", topic: "data-split" },
  { term: "Image size", meaning: "How many pixels the longer side of a photo has when the model sees it.", topic: "image-size" },
  { term: "Inference / prediction", meaning: "Running a trained model on photos to see what it finds.", topic: "inspection-line" },
  { term: "IoU", meaning: "How well two boxes cover each other, from 0 to 1.", topic: "iou" },
  { term: "Label", meaning: "The correct answer on a photo: where each defect is and which class it belongs to.", topic: "labelling" },
  { term: "Learning rate", meaning: "How big a step the model takes each time it corrects itself.", topic: "learning-rate" },
  { term: "Loss", meaning: "A number for how wrong the model still is during training. Lower is better.", topic: "loss" },
  { term: "Machine vision", meaning: "A camera and a computer doing a job that needs eyes, such as checking parts.", topic: "machine-vision" },
  { term: "mAP50", meaning: "An overall score from 0 to 1 combining precision and recall across all classes. A box counts as right from an overlap (IoU) of 0.5.", topic: "map" },
  { term: "Miss", meaning: "A real defect the model didn't flag (a false negative).", topic: "errors" },
  { term: "Model", meaning: "The trained program that looks at a photo and finds the defects it learned.", topic: "neural-networks" },
  { term: "Neural network", meaning: "The kind of model used here: many small calculations in layers.", topic: "neural-networks" },
  { term: "Overfitting", meaning: "When a model memorises its training photos instead of learning the defect, so it does badly on new photos.", topic: "overfitting" },
  { term: "Parameters", meaning: "The settings you choose before training, such as epochs and batch size. Textbooks call them hyperparameters.", topic: "training-settings" },
  { term: "Pixel", meaning: "One small dot of a photo, stored as numbers.", topic: "digital-images" },
  { term: "Precision", meaning: "Of everything the model flagged, the share that really were defects.", topic: "precision-recall" },
  { term: "Recall", meaning: "Of all the real defects, the share the model caught.", topic: "precision-recall" },
  { term: "Segmentation", meaning: "Marking the exact pixels of each defect (an outline) instead of a box.", topic: "segmentation" },
  { term: "Training", meaning: "Teaching a model by letting it guess on labelled photos and correcting it, many times over.", topic: "training" },
  { term: "Underfitting", meaning: "When a model has learned too little and does badly even on its training photos.", topic: "overfitting" },
  { term: "Validation set", meaning: "Photos checked after every epoch to see if the model is improving; never learned from.", topic: "data-split" },
  { term: "Weights", meaning: "The numbers inside a model that change while it learns.", topic: "neural-networks" },
];
