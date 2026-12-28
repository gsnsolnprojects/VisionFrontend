/** Short explanations of the ideas behind each step, for the concept buttons */

export interface Concept {
  name: string;
  text: string;
}

const TRAINING_SETTINGS: Concept[] = [
  {
    name: "Model size",
    text: "How big the model is. Nano trains fastest; Small takes longer and usually spots defects a little better.",
  },
  {
    name: "Epochs",
    text: "How many times the model goes through all the training photos. Too few and it hasn't learned enough; too many and it starts memorising the photos instead of learning.",
  },
  {
    name: "Batch size",
    text: "How many photos it looks at before correcting itself. A bigger batch needs more computer memory.",
  },
  {
    name: "Image size",
    text: "How large each photo is made before the model sees it. Larger keeps small defects visible, but training takes longer.",
  },
  {
    name: "Learning rate",
    text: "How big a step the model takes each time it corrects itself. Too big and it overshoots; too small and it learns very slowly.",
  },
];

export const STEP_CONCEPTS: Record<"label" | "train" | "test" | "report", Concept[]> = {
  label: [
    { name: "Label", text: "A box around a defect, with the defect's name. It's how you show the model what to look for." },
    { name: "Class", text: "One kind of defect, such as \"bad head\". The model can only find the classes you label." },
    { name: "Good part", text: "A photo with no defect. Mark it as good, so the model also learns what normal looks like." },
    {
      name: "Dataset split",
      text: "Your labelled photos are put into three groups: most to learn from, some to check itself on while learning, and some kept hidden for the final test.",
    },
    { name: "Augmentation", text: "Making extra training photos by flipping, turning, brightening or darkening the ones you labelled. It helps when you have only a few." },
  ],
  train: TRAINING_SETTINGS,
  test: [
    { name: "Held-out photos", text: "Photos the model never saw while learning. Only these show how it would do on new parts." },
    { name: "Confidence", text: "How sure the model is about a box, from 0 to 1. Boxes below 0.25 aren't shown." },
    { name: "Precision", text: "When the model says there's a defect, how often it is right. Low precision means good parts get thrown away." },
    { name: "Recall", text: "Of all the real defects, how many it found. Low recall means bad parts slip through." },
    {
      name: "Overlap",
      text: "How well the model's box covers the box you drew. A defect counts as found only when the two overlap enough.",
    },
  ],
  report: [
    { name: "Found, missed, extra", text: "Found: a real defect it spotted. Missed: a defect it didn't see. Extra: a box where there is no defect." },
    { name: "Overall score (mAP50)", text: "One number for how well the model finds defects and places its boxes, from 0 to 100%. Higher is better." },
  ],
};
