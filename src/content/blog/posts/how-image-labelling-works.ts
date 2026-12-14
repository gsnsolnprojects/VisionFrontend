import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "how-image-labelling-works",
  title: "How Image Labelling Works: A Complete Guide to Annotating Images for AI",
  description:
    "A beginner's guide to image labelling (annotation) for computer vision: label types, drawing good bounding boxes, label formats, quality checks and common mistakes.",
  excerpt: "Your model can only be as good as your labels. What labelling is, the different label types, how to draw them well and how to check them.",
  audience: "students",
  date: "2026-11-25",
  readMinutes: 9,
  cover: "labels",
  image: "/blog/image-labelling.webp",
  imageAlt: "Engineer drawing a box around a scratch on a metal part on screen",
  body: [
    {
      type: "p",
      text: "When people talk about AI, they usually talk about models. But in most computer vision projects, the thing that decides whether a model works is much less exciting: **the labels**. Image labelling (also called image annotation) is the process of marking what is in each picture so a model can learn from it.",
    },
    {
      type: "p",
      text: "A model learns only from the examples you give it. If your labels are careless, the model learns carelessness. This guide explains what labelling is, the main types of labels, how to draw them well, how labels are stored, and how to check them before training.",
    },
    { type: "h2", text: "What is image labelling?" },
    {
      type: "p",
      text: "Image labelling means adding information to an image that describes what it contains. For a person, “this photo shows a bottle with a missing cap” is obvious. For a computer, the photo is just a grid of coloured pixels. Labels connect those pixels to meaning, so the model can learn which pixel patterns belong to which thing.",
    },
    {
      type: "p",
      text: "This is called **supervised learning**: the model studies many labelled examples, makes guesses, compares them with the labels, and adjusts itself to make fewer mistakes. The labels act as the teacher.",
    },
    { type: "h2", text: "The main types of image labels" },
    {
      type: "p",
      text: "Different computer vision tasks need different kinds of labels. The task you choose decides how you label.",
    },
    {
      type: "table",
      head: ["Label type", "What you mark", "Used for", "Effort per image"],
      rows: [
        ["Image class", "One name for the whole image, e.g. “good” or “defective”", "Image classification: sorting whole images or parts", "Lowest"],
        ["Bounding box", "A rectangle around each object, plus its class name", "Object detection: finding and locating things", "Low to medium"],
        ["Polygon", "The exact outline of each object, point by point", "Instance segmentation: exact shape and area", "High"],
        ["Pixel mask", "Every pixel coloured by its class", "Semantic segmentation: measuring areas such as rust or stains", "Highest"],
        ["Keypoints", "Specific points, such as corners or joints", "Pose estimation, alignment, measurement", "Medium"],
      ],
    },
    {
      type: "p",
      text: "For most visual inspection and defect detection tasks, **bounding boxes are the best starting point**. They are fast to draw and tell you both what the defect is and where it is. Polygons and masks are worth the extra effort when you need the exact size or shape of a defect, for example measuring the area of corrosion on a surface.",
    },
    { type: "h2", text: "What a bounding box label contains" },
    {
      type: "p",
      text: "For object detection, a label is a **box drawn around something in an image, plus a name** for what is inside it. The name is called a **class**. For a bottle line, your classes could be “cap ok”, “cap missing” and “cap loose”.",
    },
    {
      type: "p",
      text: "Each image can have many labels, one for every object or defect in it. An image with no defects can have no labels at all, and that is useful too: it teaches the model what “nothing wrong” looks like. These are often called **background images** or negative examples.",
    },
    { type: "h2", text: "How labels are stored: common formats" },
    {
      type: "p",
      text: "Behind the drawing tool, every label is saved as plain numbers. You don’t need to write these by hand, but knowing the formats helps when you move data between tools.",
    },
    {
      type: "list",
      items: [
        "**Normalised text format**: one small text file per image, one line per box: class number, box centre x, centre y, width and height, all as fractions of the image size (between 0 and 1). Compact and widely used for training detection models.",
        "**COCO JSON**: one large JSON file for the whole dataset, with boxes stored as top-left x, top-left y, width and height in pixels. Also supports polygons and keypoints. Common in research.",
        "**Pascal VOC XML**: one XML file per image, with boxes stored as the top-left and bottom-right corners in pixels. An older format still found in many public datasets.",
        "**CSV**: simple tables with one row per box. Easy to open in a spreadsheet, but there is no single standard layout.",
      ],
    },
    {
      type: "callout",
      text: "When converting between formats, always open a few images afterwards and check the boxes are still in the right place. A swapped width and height, or a pixels-vs-fractions mix-up, is easy to miss and ruins training.",
    },
    { type: "h2", text: "Why labels matter so much" },
    {
      type: "p",
      text: "During training, the model compares its guesses with your labels and corrects itself. Your labels are the answer key. If the answer key is wrong or inconsistent, the model is being marked against the wrong answers. Researchers have found label errors even in famous public benchmark datasets. In a small industrial dataset of a few hundred images, every wrong label has an even bigger effect.",
    },
    {
      type: "callout",
      text: "A common surprise: fixing 50 sloppy labels often improves a model more than adding 200 new images.",
    },
    { type: "h2", text: "Seven rules for good bounding boxes" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Box tightly.** The box should touch the edges of the object or defect. Extra background inside the box teaches the model that the background is part of the defect.",
        "**Label everything, every time.** If an image has three scratches, label all three. An unlabelled scratch tells the model “this is not a scratch”.",
        "**Be consistent.** Decide your rules once and follow them. If you include the shadow of a dent in one image, include it in all of them.",
        "**Keep class names clear.** Use names that leave no doubt, like “crack” and “stain”, rather than vague names like “bad” and “issue”.",
        "**Label partly visible objects too.** If a defect is cut off by the image edge or partly hidden, box the visible part. Real images will contain such cases.",
        "**Decide how to handle groups.** For a cluster of small dots or pits, decide once whether you draw one box around the cluster or one box per dot, write it down, and stick to it.",
        "**Don’t guess.** If you can’t tell whether something is a defect, a model trained on your guess won’t be able to tell either. Flag unclear images and agree on a rule.",
      ],
    },
    { type: "h2", text: "Write a one-page labelling guide" },
    {
      type: "p",
      text: "Professional labelling teams always work from a written guide, and even a one-person project benefits from it. A good guide fits on one page and includes:",
    },
    {
      type: "list",
      items: [
        "The **list of classes**, each with a one-line definition.",
        "**Example images** of each class, including borderline cases, marked “label” or “don’t label”.",
        "Rules for **edge cases**: partly hidden defects, groups, reflections, dust that looks like a defect.",
        "The **minimum size** to label, if very tiny marks are acceptable on your product.",
      ],
    },
    {
      type: "p",
      text: "When two or more people label the same dataset, the guide keeps their work consistent. A simple test: give the same 20 images to two people and compare their boxes. Wherever they disagree, the guide needs a clearer rule.",
    },
    { type: "h2", text: "Common beginner mistakes" },
    {
      type: "list",
      items: [
        "**Boxes that are too loose**, especially on small defects, where a big box can be mostly background.",
        "**Missing small or partly hidden objects** near the edges of the image.",
        "**Mixing classes**: calling the same defect “scratch” in some images and “line mark” in others.",
        "**Only labelling obvious examples.** The faint, borderline cases are often the most valuable ones to label.",
        "**Too many classes too early**: splitting defects into fine types before you have enough examples of each.",
        "**Rushing at the end.** Label quality often drops as people get tired. Take breaks and review your last batch.",
      ],
    },
    { type: "h2", text: "How many classes should you have?" },
    {
      type: "p",
      text: "Start with as few as possible. Two or three well-defined classes with plenty of examples each will train better than ten classes with a handful of examples each. You can always split a class later once the basics work. If people often confuse two classes, consider merging them: the model will confuse them too.",
    },
    { type: "h2", text: "How long does labelling take?" },
    {
      type: "p",
      text: "Speed depends on the label type and how busy the images are. As a rough guide for a practised person:",
    },
    {
      type: "table",
      head: ["Task", "Typical time per image"],
      rows: [
        ["Whole-image class (good / defective)", "1–3 seconds"],
        ["1–3 bounding boxes", "5–20 seconds"],
        ["10 or more bounding boxes", "1–3 minutes"],
        ["Polygons or pixel masks", "Several minutes"],
      ],
    },
    {
      type: "p",
      text: "So 500 images with a couple of boxes each is usually a few hours of focused work, not weeks. Planning this time up front avoids rushing at the end, which is when quality drops.",
    },
    { type: "h2", text: "Ways to label faster without losing quality" },
    {
      type: "list",
      items: [
        "**Use keyboard shortcuts** for switching classes and moving to the next image.",
        "**Model-assisted labelling**: train a first model on a small labelled set, let it suggest boxes on new images, and correct them. Correcting is much faster than drawing from scratch.",
        "**Label similar images together**, so your eye stays tuned to one product and one defect type.",
        "**Review a sample**, not everything: re-check about 1 in 10 images from each labelling session.",
      ],
    },
    { type: "h2", text: "Check your labels before training" },
    {
      type: "p",
      text: "Before you press Train, scroll through your labelled images quickly. Look for:",
    },
    {
      type: "list",
      items: [
        "Boxes that are clearly too big or shifted off the object.",
        "Images where you forgot a defect.",
        "Classes with very few examples compared with the others.",
        "Duplicate or near-identical images that might end up in both the training and test sets.",
      ],
    },
    {
      type: "p",
      text: "Five minutes here can save a whole training run. After training, look at the model’s mistakes as well: when it “misses” a defect you never labelled, or flags something you labelled wrongly, the error is in the data, not the model.",
    },
    { type: "h2", text: "Practise on real examples" },
    {
      type: "p",
      text: "Labelling is a skill you build by doing it. In Vision-M Studio’s Playground, label practice uses real inspection images, so you learn on the kind of defects that factories actually deal with. When the model is trained, you can see straight away how your labelling choices showed up in its results.",
    },
  ],
  faqs: [
    {
      q: "What is the difference between image labelling and image annotation?",
      a: "They mean the same thing. Both describe marking what is in an image so a model can learn from it.",
    },
    {
      q: "How long does labelling take?",
      a: "It depends on the number of objects per image. A simple image with one or two defects takes a few seconds once you have practised; busy images or polygon labels take longer.",
    },
    {
      q: "Should I label images with no defects?",
      a: "Keep them in your dataset without any boxes. They teach the model what an acceptable product looks like, which helps reduce false alarms.",
    },
    {
      q: "What is the difference between a box and a polygon label?",
      a: "A box is a rectangle around the object and is used for object detection. A polygon follows the exact outline and is used for segmentation. Boxes are faster and enough for most inspection tasks.",
    },
    {
      q: "Can two people label the same dataset?",
      a: "Yes, but agree on written rules first and check a few of each other’s images. Different labelling styles confuse the model.",
    },
    {
      q: "Can AI label images automatically?",
      a: "Partly. A model trained on a small labelled set can suggest boxes on new images, which speeds things up a lot. A person should still review and correct every suggestion before it is used for training.",
    },
  ],
};

export default post;
