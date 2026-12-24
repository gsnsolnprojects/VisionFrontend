import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "image-classification-vs-object-detection-vs-segmentation",
  title: "Image Classification vs Object Detection vs Segmentation: What’s the Difference?",
  description:
    "Image classification vs object detection vs segmentation explained simply: what each one outputs, how labelling differs, real examples and how to choose.",
  excerpt: "One image, three kinds of answer. See what each method gives you, what it costs in labelling, and how to pick the right one.",
  audience: "students",
  date: "2026-12-24",
  readMinutes: 5,
  cover: "labels",
  image: "/blog/classification-detection-segmentation.webp",
  imageAlt: "Monitor showing the same scratched and dented metal plate three times: whole image outlined, defects boxed, and defects filled in",
  body: [
    { type: "p", text: "Look at a photo of a metal plate with two scratches and a dent. A computer can describe it in three ways. It can say “defective”. It can draw a box around each mark. Or it can colour in the exact shape of each mark." },
    { type: "p", text: "Those three answers are **image classification**, **object detection** and **image segmentation**. Choosing the right one is an early decision in any computer vision project, because it decides how you label your images." },
    { type: "h2", text: "The short answer" },
    {
      type: "table",
      head: ["", "Classification", "Object detection", "Segmentation"],
      rows: [
        ["**Question**", "What is in this image?", "What is there, and where?", "Which exact pixels belong to it?"],
        ["**Output**", "One label for the image", "A box and a name for each object", "A precise outline or mask"],
        ["**Our metal plate**", "“Defective”", "2 scratch boxes, 1 dent box", "The exact shape of all 3 marks"],
        ["**Can it count?**", "No", "Yes", "Instance segmentation can"],
        ["**Labelling effort**", "Low", "Medium", "High"],
      ],
    },
    { type: "h2", text: "What is image classification?" },
    { type: "p", text: "**Image classification** gives one answer for the whole picture, with a confidence score: “cat, 96%” or “good part, 91%”. To train it, you sort images into groups, such as a folder of good parts and a folder of bad parts." },
    {
      type: "list",
      items: [
        "**Good for:** sorting fruit by ripeness, checking whether a part is the right model, or pass/fail on a closely cropped image.",
        "**Advantage:** labelling is fast and the models are light.",
        "**Limit:** it doesn’t show where the problem is, and a tiny defect in a large image is easily missed.",
      ],
    },
    { type: "h2", text: "What is object detection?" },
    { type: "p", text: "**Object detection** finds each object, draws a rectangle around it and names it. One image can contain many objects of different types. To train it, you draw boxes on your images, as shown in our [image labelling guide](/blogs/how-image-labelling-works)." },
    {
      type: "list",
      items: [
        "**Good for:** counting bottles, finding missing screws, spotting scratches, or detecting people and vehicles.",
        "**Advantage:** it tells you what, where and how many, with reasonable labelling effort.",
        "**Limit:** a box is only a rectangle. A thin diagonal scratch gets a large box that is mostly clean metal.",
      ],
    },
    { type: "p", text: "YOLO is the best-known family of object detection models. See [object detection in manufacturing](/blogs/object-detection-in-manufacturing) for factory examples." },
    { type: "h2", text: "What is image segmentation?" },
    { type: "p", text: "**Segmentation** works at the level of pixels. Instead of a box, you get the exact outline of the object. To train it, you trace the shape of each object, which takes longer than drawing a box." },
    {
      type: "list",
      items: [
        "**Good for:** measuring the area of a rust patch, following a crack, medical scans, or finding the road for a self-driving car.",
        "**Advantage:** you can measure size and shape.",
        "**Limit:** labelling is slow, and unclear edges are hard to trace the same way every time.",
      ],
    },
    { type: "h3", text: "Semantic vs instance segmentation" },
    {
      type: "list",
      items: [
        "**Semantic segmentation** gives every pixel a class, but doesn’t separate objects of the same class. Three overlapping coins become one “coin” area.",
        "**Instance segmentation** separates each object. The three coins get three masks, so you can count them.",
        "**Panoptic segmentation** combines both: every pixel has a class, and each countable object is separate.",
      ],
    },
    { type: "h2", text: "One example, three answers" },
    { type: "p", text: "Imagine a blister pack with 10 pockets, where two tablets are missing and one is broken:" },
    {
      type: "table",
      head: ["Method", "What you get", "Is it enough?"],
      rows: [
        ["**Classification**", "“Defective pack”", "Yes, if you only need to reject the pack"],
        ["**Object detection**", "7 good tablets, 2 empty pockets, 1 broken tablet, each with a box", "Yes, if you want the reason and the position"],
        ["**Segmentation**", "The exact shape of each tablet, including the broken one", "Only needed if you must measure how much is missing"],
      ],
    },
    { type: "image", src: "/blog/inline/blister-three-ways.webp", width: 1536, height: 1004, alt: "The same blister pack shown three ways: one border for classification, a box around each pocket for object detection, and filled tablet shapes for segmentation", caption: "The same blister pack, described by each method." },
    { type: "callout", text: "More detail isn’t automatically better. Choose the simplest method that answers your question." },
    { type: "h2", text: "How to choose" },
    {
      type: "flow",
      steps: [
        { title: "1. Yes or no?", text: "If one answer for the whole image is enough, start with classification." },
        { title: "2. Where or how many?", text: "If you need position, count or several defect types, use object detection." },
        { title: "3. How big?", text: "If you need area, length or exact shape, use segmentation." },
      ],
    },
    { type: "p", text: "If you aren’t sure, object detection is a sensible starting point for most inspection projects. It gives useful detail without the labelling time that segmentation needs." },
    { type: "h2", text: "How each one is measured" },
    {
      type: "table",
      head: ["Method", "Common metrics"],
      rows: [
        ["Classification", "Accuracy, precision, recall, F1 score"],
        ["Object detection", "mAP50, mAP50-95, precision, recall"],
        ["Segmentation", "IoU, Dice score, mask mAP"],
      ],
    },
    { type: "p", text: "Because each metric measures something different, don’t compare 95% accuracy from a classifier with 0.95 mAP from a detector. Our [guide to precision, recall and mAP](/blogs/precision-recall-map-explained-simply) explains the numbers with worked examples." },
    { type: "h2", text: "Common mistakes" },
    {
      type: "list",
      items: [
        "**Choosing segmentation because it looks impressive.** You may spend weeks tracing shapes you never needed.",
        "**Using classification for tiny defects.** Shrinking a large photo can make a small scratch disappear.",
        "**Labelling before deciding.** Folders can’t become boxes, and boxes can’t become exact outlines, without more work. Going the other way is easy.",
      ],
    },
    { type: "h2", text: "Try it yourself" },
    { type: "p", text: "The difference becomes clear once you train a model. In Vision-M Playground you work on object detection with guided steps: draw boxes on real inspection images, train a model in your browser and see what it finds on new pictures." },
  ],
  faqs: [
    { q: "What is the main difference between image classification and object detection?", a: "Classification gives one label for the whole image. Object detection finds each object, names it and shows its position with a box." },
    { q: "Is segmentation better than object detection?", a: "Only when you need exact shape, area or length. Otherwise object detection usually gives enough information with much less labelling." },
    { q: "Is YOLO classification or object detection?", a: "YOLO is best known for object detection. Some newer versions also offer models for classification and segmentation." },
    { q: "Which one needs the least labelling?", a: "Classification, because you only sort images into groups. Detection needs a box for each object, and segmentation needs its outline." },
    { q: "Can object detection count objects?", a: "Yes. Each detected object has its own box, so you can count the boxes. Heavily overlapping objects can cause mistakes." },
  ],
};

export default post;
