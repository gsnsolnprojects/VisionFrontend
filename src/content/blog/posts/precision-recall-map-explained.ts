import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "precision-recall-map-explained-simply",
  title: "Confusion Matrix, Precision, Recall, F1 and mAP Explained Simply",
  description:
    "What the confusion matrix, precision, recall, F1 score, IoU, mAP50 and mAP50-95 really mean for object detection and defect detection, explained with simple worked examples and real numbers.",
  excerpt: "Model reports are full of scores. Here is what each one tells you about missed defects and false alarms, with worked examples.",
  audience: "professionals",
  date: "2026-11-25",
  readMinutes: 8,
  cover: "metrics",
  image: "/blog/precision-recall.webp",
  imageAlt: "Monitor showing detection boxes on a circuit board next to a results chart",
  body: [
    {
      type: "p",
      text: "After training a computer vision model, you get a page of numbers: precision, recall, F1, mAP50, mAP50-95. They look technical, but each one answers a simple question about how the model behaves on your parts. Once you know the questions, the numbers become easy to read, and you can tell whether a model is ready for the line.",
    },
    {
      type: "p",
      text: "This guide explains each metric in plain language, works through real numbers step by step, and shows how to read a model report without being misled.",
    },
    { type: "h2", text: "Start with the two mistakes" },
    {
      type: "p",
      text: "An inspection model can be wrong in two ways:",
    },
    {
      type: "list",
      items: [
        "**A missed defect**: the part is defective but the model says nothing. In quality terms, a defect escapes to the customer.",
        "**A false alarm**: the part is fine, but the model flags a defect. Good parts get rejected or sent for a recheck.",
      ],
    },
    {
      type: "p",
      text: "Every score below is a different way of counting these two mistakes.",
    },
    { type: "h2", text: "The confusion matrix: four possible outcomes" },
    {
      type: "p",
      text: "For every part (or every defect), the model’s answer falls into one of four boxes. This table is called the **confusion matrix**:",
    },
    {
      type: "table",
      head: ["", "Model says: defect", "Model says: good"],
      rows: [
        ["Really defective", "True positive (TP): correct catch", "False negative (FN): missed defect"],
        ["Really good", "False positive (FP): false alarm", "True negative (TN): correctly passed"],
      ],
    },
    { type: "h2", text: "A worked example" },
    {
      type: "p",
      text: "Imagine you test a model on **1,000 parts**, of which **50 are really defective**. The model flags 60 parts. Of those 60, 45 are real defects and 15 are good parts. So:",
    },
    {
      type: "list",
      items: [
        "**TP = 45**: defects correctly caught.",
        "**FP = 15**: good parts wrongly flagged.",
        "**FN = 5**: defects missed (50 real defects − 45 caught).",
        "**TN = 935**: good parts correctly passed (950 good parts − 15 false alarms).",
      ],
    },
    { type: "image", src: "/blog/inline/confusion-matrix.webp", width: 1536, height: 890, alt: "Confusion matrix for 1,000 parts: 45 true positives, 5 false negatives, 15 false positives and 935 true negatives", caption: "The same example as a confusion matrix. Correct answers are yellow and mistakes are orange." },
    {
      type: "p",
      text: "We will use these numbers for every metric below.",
    },
    { type: "h2", text: "Precision: when it flags something, is it right?" },
    {
      type: "p",
      text: "**Precision = TP ÷ (TP + FP)**. It is the share of the model’s detections that are real defects. In our example: 45 ÷ 60 = **75%**. One in four alarms is false. Low precision means many false alarms, extra rechecks and wasted good parts.",
    },
    { type: "h2", text: "Recall: of all real defects, how many did it find?" },
    {
      type: "p",
      text: "**Recall = TP ÷ (TP + FN)**. It is the share of real defects the model found. In our example: 45 ÷ 50 = **90%**. One in ten defects escapes. Low recall means defects are slipping through to customers. Recall is also called **sensitivity** or **detection rate**.",
    },
    {
      type: "callout",
      text: "Easy way to remember: precision is about the boxes the model drew. Recall is about the defects that were really there.",
    },
    { type: "h2", text: "Why “accuracy” can fool you" },
    {
      type: "p",
      text: "**Accuracy = (TP + TN) ÷ all parts**. In our example: (45 + 935) ÷ 1,000 = **98%**. That sounds excellent. But a “model” that simply says “good” for every part would score 950 ÷ 1,000 = **95%** accuracy while catching zero defects. When defects are rare, accuracy is dominated by the easy good parts and hides the misses. That is why inspection teams use precision and recall instead.",
    },
    { type: "h2", text: "F1 score: one number that balances both" },
    {
      type: "p",
      text: "**F1 = 2 × precision × recall ÷ (precision + recall)**. It is the harmonic mean of the two, so it is only high when both are high. In our example: 2 × 0.75 × 0.90 ÷ 1.65 = **0.82**. F1 is handy for comparing models or thresholds with a single number, but always look at precision and recall separately too, because they cost you different things.",
    },
    { type: "h2", text: "The confidence threshold links them" },
    {
      type: "p",
      text: "For every box, the model gives a confidence score between 0 and 1. You choose a threshold: boxes below it are ignored. Moving the threshold trades one mistake for the other. An illustrative example for one model:",
    },
    {
      type: "table",
      head: ["Confidence threshold", "Precision", "Recall", "What it means on the line"],
      rows: [
        ["0.25 (low)", "70%", "94%", "Few escapes, many false alarms"],
        ["0.50 (middle)", "82%", "88%", "Balanced"],
        ["0.75 (high)", "93%", "74%", "Few false alarms, more escapes"],
      ],
    },
    { type: "image", src: "/blog/inline/threshold-tradeoff.webp", width: 1536, height: 1040, alt: "Bar chart showing precision rising from 70% to 93% and recall falling from 94% to 74% as the confidence threshold goes up", caption: "As the threshold goes up, precision rises and recall falls." },
    {
      type: "p",
      text: "There is no universally right setting. If a missed defect is very costly, such as on a safety part, you accept more false alarms. If false alarms stop the line, you might set it higher and add a second check. Choose the threshold on your **validation** images, then confirm it on the test set.",
    },
    { type: "h2", text: "What “a correct box” means: IoU" },
    {
      type: "p",
      text: "In object detection, finding a defect is not enough; the box must also be in the right place. The overlap between the predicted box and the labelled box is measured as **IoU** (intersection over union): the overlapping area divided by the total area covered by both boxes. 1.0 is a perfect match, 0 is no overlap.",
    },
    {
      type: "p",
      text: "Example: the labelled box is 100 × 100 pixels, and the model’s box is the same size but shifted 20 pixels to the right. The overlap is 80 × 100 = 8,000 pixels. The total area covered is 10,000 + 10,000 − 8,000 = 12,000 pixels. IoU = 8,000 ÷ 12,000 = **0.67**. With the common rule of IoU ≥ 0.5, this counts as a correct detection.",
    },
    { type: "image", src: "/blog/inline/iou-example.webp", width: 1536, height: 860, alt: "Two boxes overlapping by 80 x 100 pixels, giving 8,000 divided by 12,000, an IoU of 0.67", caption: "The worked example drawn to scale." },
    { type: "h2", text: "Average precision (AP) and the precision-recall curve" },
    {
      type: "p",
      text: "If you try every possible confidence threshold and plot precision against recall, you get the **precision-recall curve**. A perfect model stays at 100% precision all the way to 100% recall. **Average precision (AP)** is the area under this curve: one number per class that summarises performance across all thresholds, so it doesn’t depend on which threshold you picked.",
    },
    { type: "h2", text: "mAP50 and mAP50-95" },
    {
      type: "p",
      text: "**mAP** (mean average precision) is the AP averaged over all classes. It is the standard single number for comparing object detection models.",
    },
    {
      type: "list",
      items: [
        "**mAP50** (also written mAP@0.5) counts a box as correct when IoU is at least 0.5. It mainly tells you whether the model finds the defects in roughly the right place.",
        "**mAP50-95** (also written mAP@[.5:.95]) averages mAP over ten stricter IoU rules, from 0.5 up to 0.95. It also rewards tight, accurate boxes, so it is always lower than mAP50. Public benchmarks such as COCO report this one.",
      ],
    },
    {
      type: "callout",
      text: "For pass/fail inspection, where you mostly care whether a defect is found, mAP50 is usually the more meaningful number. mAP50-95 matters more when exact position or size is important, such as measuring a defect.",
    },
    { type: "h2", text: "Metrics your quality team already uses" },
    {
      type: "p",
      text: "Precision and recall map directly onto the numbers production and quality teams track:",
    },
    {
      type: "table",
      head: ["ML metric", "Quality / production term", "From our example"],
      rows: [
        ["Recall", "Detection rate", "90% of defects caught"],
        ["1 − recall", "Escape rate", "10% of defects escape"],
        ["FP ÷ all good parts", "False reject rate", "15 ÷ 950 ≈ 1.6% of good parts flagged"],
        ["False rejects per 1,000 good parts", "Rework / recheck load", "About 16 per 1,000"],
      ],
    },
    {
      type: "p",
      text: "Translating results into these terms makes it much easier to agree with the quality and production teams on whether a model is good enough.",
    },
    { type: "h2", text: "How to actually read a report" },
    {
      type: "list",
      ordered: true,
      items: [
        "Use **mAP50** to compare two models trained on the same data and tested on the same images.",
        "Check **precision and recall per class**. A good average can hide one class that is badly missed.",
        "Look at the **test images themselves**. Open the misses and false alarms; the scores tell you how often, the images tell you why.",
        "Make sure the scores come from **images the model never trained on**. Scores on training images say little about real performance.",
        "Check the **number of test examples** per class. A score from five examples is not reliable.",
      ],
    },
    {
      type: "p",
      text: "In Vision-M Studio you can run a trained model on test images and see its boxes drawn on each picture, which makes it much easier to connect the scores to real mistakes.",
    },
  ],
  faqs: [
    {
      q: "What is a good mAP50 score?",
      a: "It depends on the task and on how strict the test set is. Rather than chase a target number, check whether missed defects and false alarms are acceptable for your process.",
    },
    {
      q: "Which matters more, precision or recall?",
      a: "In most quality work recall matters more, because escaped defects reach the customer. But very low precision creates so many false alarms that people stop trusting the system.",
    },
    {
      q: "What is the difference between mAP50 and mAP50-95?",
      a: "mAP50 counts a detection as correct when its box overlaps the true box by at least 50%. mAP50-95 averages over stricter overlaps from 50% to 95%, so it also rewards precise box placement and is always lower.",
    },
    {
      q: "What is a good F1 score?",
      a: "Closer to 1 is better, but like mAP it depends on the task. Use F1 to compare models or thresholds on the same test set, not as an absolute target.",
    },
    {
      q: "Why is my score high but the model fails on the line?",
      a: "Usually the test images were too similar to the training images, or the line conditions (light, angle, product variant) differ from the dataset.",
    },
    {
      q: "Is accuracy the same as precision?",
      a: "No. Accuracy counts all correct answers, including the many easy good parts, so it can look high even when many defects are missed. Precision only looks at the parts the model flagged.",
    },
  ],
};

export default post;
