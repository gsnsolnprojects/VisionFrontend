import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "ai-defect-detection-in-manufacturing",
  title: "AI Defect Detection in Manufacturing: Scratches, Dents, Cracks and More",
  description:
    "How AI defect detection works in manufacturing, which surface defects it can find, the lighting each one needs, the methods used and how to test the results.",
  excerpt: "Which defects AI can find, what makes each one hard, and how to tell whether a system is good enough for your line.",
  audience: "engineers",
  date: "2026-12-15",
  readMinutes: 5,
  cover: "versus",
  image: "/blog/ai-defect-detection.webp",
  imageAlt: "Scratch on a brushed metal plate under an inspection camera",
  cta: "station",
  body: [
    { type: "p", text: "No two scratches are the same. One is long and thin, the next is short and faint, and a third only shows when the light hits it from the side. That is why surface defects have always been difficult to automate with fixed rules." },
    { type: "p", text: "**AI defect detection** takes a different approach. Instead of describing a scratch in numbers, you show the system many examples until it learns what one looks like. This guide covers the defects it can find, how each one should be photographed, and how to judge the results." },
    { type: "h2", text: "Common defects and what makes them hard" },
    {
      type: "table",
      head: ["Defect", "Why it is difficult", "What helps"],
      rows: [
        ["**Scratches**", "Thin, and visible only from some angles", "Low-angle light that makes the edges shine"],
        ["**Dents**", "Same colour as the surface, only the shape changes", "Angled or striped light, or 3D"],
        ["**Cracks**", "Very fine, and easily confused with machining marks", "High resolution and strong contrast"],
        ["**Rust and stains**", "Irregular shape and gradual colour change", "Even light and a colour camera"],
        ["**Chips and broken edges**", "Can be tiny and appear anywhere on the edge", "Backlight that shows the outline"],
        ["**Holes and porosity**", "Small dark dots that look like dust", "Clean parts, even light and enough resolution"],
        ["**Coating and paint faults**", "Low contrast and reflections", "Diffused light that removes glare"],
        ["**Missing or wrong parts**", "Many product variants", "A fixed view and clear images of each variant"],
      ],
    },
    { type: "p", text: "The right-hand column matters most. If the light doesn’t reveal the defect, no AI model will find it reliably. Our [camera and lighting guide](/blogs/machine-vision-camera-and-lighting-guide) explains these setups." },
    { type: "h2", text: "How AI defect detection works" },
    {
      type: "flow",
      steps: [
        { title: "1. Collect", text: "Take images of good and defective parts at the real station." },
        { title: "2. Label", text: "Mark each defect and give it a name, such as scratch or dent." },
        { title: "3. Train", text: "The AI model learns the patterns from those examples." },
        { title: "4. Test", text: "Check it on parts that were not used for training." },
        { title: "5. Run", text: "The model checks new parts as they arrive." },
        { title: "6. Improve", text: "Mistakes are added to the examples and the model is retrained." },
      ],
    },
    { type: "h2", text: "Four ways AI can find a defect" },
    {
      type: "list",
      items: [
        "**Classification** gives one answer for the whole image: good or defective. It is simple, but doesn’t show where the problem is.",
        "**Object detection** draws a box around each defect and names it. A practical choice for most inspection jobs.",
        "**Segmentation** marks the exact shape of the defect. Useful when you need its area or length, for example the size of a rust patch.",
        "**Anomaly detection** learns mainly from good parts and flags anything unusual. Helpful when defects are rare, though it may not tell you the type of defect.",
      ],
    },
    { type: "h2", text: "Why is defect data the hardest part?" },
    { type: "p", text: "A well-run factory makes very few bad parts, which is good for business and difficult for AI. You can deal with this in several ways:" },
    {
      type: "list",
      items: [
        "Start collecting rejected parts now, even before the project begins.",
        "Photograph the same defect in different positions and on different batches.",
        "Use [data augmentation](/blogs/data-augmentation-explained-defect-detection) to add realistic variation.",
        "Include plenty of good parts with harmless marks, such as dust, oil or tool lines, so the model learns to ignore them.",
      ],
    },
    { type: "p", text: "For numbers, read [how many images you need to train a defect detection model](/blogs/how-many-images-to-train-defect-detection-model)." },
    { type: "h2", text: "Set your limits before you train" },
    { type: "p", text: "The AI can find a 1 mm scratch. Should that part be rejected? This is your decision, not the model’s. Write down simple limits for each defect:" },
    {
      type: "list",
      items: [
        "**Size:** for example, scratches shorter than 2 mm are acceptable.",
        "**Place:** a mark on a visible face matters more than one on a hidden side.",
        "**Number:** one small spot may be fine, while five are not.",
      ],
    },
    { type: "p", text: "Ask two inspectors to judge the same 50 parts separately. If they disagree often, agree on the standard first. The AI will copy any confusion in your examples." },
    { type: "h2", text: "How good is good enough?" },
    { type: "p", text: "Look at two numbers, not one:" },
    {
      type: "list",
      items: [
        "**Missed defects:** out of all bad parts, how many passed?",
        "**False rejects:** out of all good parts, how many were rejected?",
      ],
    },
    { type: "p", text: "Here is why one “accuracy” figure can mislead. Suppose 10 parts in 1,000 are defective. A system that passes everything is 99% accurate, and it has missed every single defect. Our guide to [precision, recall and mAP](/blogs/precision-recall-map-explained-simply) explains the measures to ask for." },
    { type: "callout", text: "Always test on parts the model has never seen, from a different day or batch. Good results on training images prove very little." },
    { type: "h2", text: "When AI isn’t the right tool" },
    {
      type: "list",
      items: [
        "The defect is **inside** the part. Use X-ray, ultrasonic or leak testing.",
        "You need an **exact dimension**. Rule-based measurement is usually better.",
        "The defect **can’t be seen** in an image, even with good lighting.",
        "Volumes are very low and every part is different.",
      ],
    },
    { type: "h2", text: "Where Vision-M fits" },
    { type: "p", text: "**Vision-M** uses AI trained on images of your own product, with a camera and lighting chosen to make the defect visible. Every result can be saved with its image, so your team can see what was flagged and why. Send us a few good and defective samples, and we’ll check whether your defect can be detected reliably before you invest in a full setup." },
  ],
  faqs: [
    { q: "What types of defects can AI detect?", a: "Defects that are visible in an image: scratches, dents, cracks, rust, stains, chips, coating faults, and missing or wrong parts. Defects inside the part need other methods." },
    { q: "Can AI detect very small defects?", a: "Yes, if the defect covers enough pixels in the image and the lighting gives it contrast. Resolution and lighting usually set the limit, more than the AI model does." },
    { q: "Can AI find a defect it has never seen before?", a: "A model trained on specific defects may miss new types. Anomaly detection, which learns what good parts look like, can flag unusual ones. It still needs testing for your product." },
    { q: "Can AI tell a scratch from dust?", a: "Often, if the training images include both. It is also worth cleaning parts with air before inspection, which removes the problem at the source." },
    { q: "Can YOLO be used for defect detection?", a: "Yes. YOLO is a family of object detection models, so it can be trained on your images to draw a box around each defect. The results depend on your images, labels and lighting." },
    { q: "What is the difference between AI and traditional image processing for defect detection?", a: "Traditional image processing follows rules written by a person, such as brightness limits. AI learns from labelled examples. Rules suit fixed, measurable checks, while AI suits defects that vary in shape and appearance." },
  ],
};

export default post;
