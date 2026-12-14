import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "how-many-images-to-train-defect-detection-model",
  title: "How Many Images Do You Need to Train a Defect Detection Model?",
  description:
    "How many images a defect detection or object detection model needs: practical starting numbers, what changes them, dataset splits, rare defects and how to know when you have enough.",
  excerpt: "The honest answer is “it depends”. Here is what it depends on, realistic starting numbers, and a practical way to find your own.",
  audience: "engineers",
  date: "2026-11-25",
  readMinutes: 8,
  cover: "dataset",
  image: "/blog/how-many-images.webp",
  imageAlt: "Rows of printed product photos laid out like a dataset with coloured markers",
  body: [
    {
      type: "p",
      text: "It is the first question on almost every computer vision project: how many images do we need to train the model? The honest answer is that there is no fixed number. But that doesn’t mean you have to guess. The right number depends on a few things you can describe and measure, and there is a reliable way to find it for your own case.",
    },
    {
      type: "p",
      text: "This guide gives realistic starting numbers for defect detection, explains what pushes them up or down, and shows how to tell when more data will help and when it won’t.",
    },
    { type: "h2", text: "Why modern models need fewer images than you think" },
    {
      type: "p",
      text: "Almost no one trains a vision model from zero today. Models start from weights **pre-trained** on millions of general images, so they already know how to see edges, textures, shapes and colours. Training on your images then only has to teach the last step: what your product and your defects look like. This is called **transfer learning**, and it is why a few hundred good images can be enough for a first working model, where training from scratch would need many thousands.",
    },
    { type: "h2", text: "Count examples, not images" },
    {
      type: "p",
      text: "A detection model learns from **labelled instances**, the individual boxes. One image with five scratches gives the model five scratch examples. So think in terms of “how many examples of each defect class” rather than “how many photos”.",
    },
    {
      type: "p",
      text: "The weakest class sets the limit. If you have 400 examples of “missing cap” and 15 of “loose cap”, the model will be poor at loose caps no matter how big the dataset looks overall.",
    },
    { type: "h2", text: "Realistic starting numbers" },
    {
      type: "p",
      text: "These ranges come from practical experience with inspection projects using pre-trained detection models. Treat them as a place to start, not a guarantee.",
    },
    {
      type: "table",
      head: ["Situation", "Examples per defect class", "Good-part images", "What to expect"],
      rows: [
        ["Quick feasibility test, clear defect, fixed setup", "30–50", "50–100", "Shows whether the idea can work at all"],
        ["First working model, clear defect", "100–300", "200–500", "Useful results in a controlled setup"],
        ["Subtle or small defects", "300–1,000", "500+", "Needed to learn faint differences reliably"],
        ["Many product variants or changing conditions", "1,000+ across all variants", "1,000+", "Each variant and condition needs its own share"],
      ],
    },
    {
      type: "callout",
      text: "Treat the first dataset as a feasibility test, not the final dataset. Its job is to tell you where the model struggles, so you know what to collect next.",
    },
    { type: "h2", text: "What pushes the number up or down" },
    {
      type: "table",
      head: ["Factor", "Fewer images needed", "More images needed"],
      rows: [
        ["Defect visibility", "Large, high contrast", "Small, faint, low contrast"],
        ["Product variation", "One product, one colour", "Many variants, finishes or colours"],
        ["Setup", "Fixed camera and lighting", "Changing angle, distance or light"],
        ["Classes", "One or two", "Many, or classes that look alike"],
        ["Background", "Plain and stable", "Busy or changing"],
        ["Label quality", "Tight, consistent boxes", "Loose or inconsistent boxes"],
        ["Required accuracy", "Rough screening", "Near-zero missed defects"],
      ],
    },
    { type: "h2", text: "Don’t forget the good parts" },
    {
      type: "p",
      text: "Images of acceptable products, with no labels, are just as important. They teach the model what normal variation looks like: small marks that are allowed, reflections, slight colour changes. Without them, the model tends to raise false alarms on perfectly good parts. A healthy defect detection dataset often has **as many or more good-part images than defect images**.",
    },
    { type: "h2", text: "Variety beats volume" },
    {
      type: "p",
      text: "Two hundred images covering different shifts, batches, positions and lighting will usually beat a thousand near-identical images taken in one minute. Near-identical images add almost no new information; they mostly make training slower. When collecting, deliberately capture:",
    },
    {
      type: "list",
      items: [
        "Different **batches and material lots**.",
        "Different **positions and orientations** of the part.",
        "Both **obvious and borderline** defects.",
        "The **real lighting** at the station, at different times of day if it changes.",
        "Every **product variant** the model will see on the line.",
      ],
    },
    { type: "h2", text: "Split the data correctly" },
    {
      type: "p",
      text: "Split your data before training into three parts:",
    },
    {
      type: "table",
      head: ["Set", "Typical share", "Used for"],
      rows: [
        ["Training", "70–80%", "The images the model learns from"],
        ["Validation", "10–15%", "Checking progress during training and choosing settings"],
        ["Test", "10–15%", "One final, honest score on images the model never saw"],
      ],
    },
    {
      type: "p",
      text: "The test images must stay out of training completely, and they must not be near-duplicates of training images either, such as two shots of the same part taken a second apart. A safe habit is to split **by part or by batch**, not by photo, so every shot of one part lands in the same set. Otherwise your test score will look better than the real performance.",
    },
    {
      type: "callout",
      text: "Make sure every defect class appears in the test set. If the test set has only three examples of a class, one mistake swings its score by over 30%.",
    },
    { type: "h2", text: "What to do when defects are rare" },
    {
      type: "p",
      text: "On a good line, defects might be one in a thousand parts. Collecting enough examples is the hardest part of many projects. Practical options:",
    },
    {
      type: "list",
      items: [
        "**Keep rejected parts** from quality checks and returns, and photograph each one from several angles and positions.",
        "**Collect over time**: set up the camera early and save every suspicious part for weeks.",
        "**Create defects on scrap parts**, such as scratches or missing components, as long as they look like real ones.",
        "**Use augmentation** to add small variations of the defect images you have.",
        "**Consider anomaly detection**: models that learn only from good parts and flag anything different. They need few or no defect images, which suits very rare defects.",
      ],
    },
    { type: "h2", text: "Augmentation helps, but it is not new data" },
    {
      type: "p",
      text: "Augmentation creates variations of your images: flips, small rotations, brightness changes. It helps the model cope with small differences and is worth using. But it can’t invent a defect type or a lighting condition you never captured. Use it to stretch good data, not to replace collecting it.",
    },
    { type: "h2", text: "Image resolution changes everything" },
    {
      type: "p",
      text: "Before training, images are resized, often to around 640 pixels wide. A scratch that is 10 pixels wide in a 4000-pixel photo becomes under 2 pixels after resizing, and no amount of data will make the model see it. If defects are tiny, fix this first: move the camera closer, crop to the area that matters, or train at a larger image size.",
    },
    { type: "h2", text: "How to know when you have enough: the learning curve" },
    {
      type: "p",
      text: "The most reliable way to answer “how many images?” is to measure it on your own data:",
    },
    {
      type: "list",
      ordered: true,
      items: [
        "Fix a **test set** and never change it.",
        "Train on part of your training data, for example 25%, then 50%, then 100%.",
        "**Plot the test score** against the number of training images.",
        "If the score is still climbing clearly at 100%, **more data will help**: keep collecting, focusing on the classes and conditions where the model fails.",
        "If the curve has flattened, the bottleneck is elsewhere: **labels, image quality, camera position or lighting**.",
      ],
    },
    {
      type: "p",
      text: "This loop is faster when retraining is easy. In Vision-M Studio you can add images to a dataset, train a new model version and test it on the same images as the last one, so each round of collection is backed by results.",
    },
    { type: "h2", text: "Signs you need more data, and signs you don’t" },
    {
      type: "table",
      head: ["What you see", "Likely cause", "What to do"],
      rows: [
        ["High score on training images, low on test images", "Too little or too similar data (overfitting)", "Add more varied images"],
        ["One class much worse than the others", "Too few examples of that class", "Collect more of that defect"],
        ["Misses only in certain lighting or positions", "Those conditions are missing from the data", "Collect images in those conditions"],
        ["Low score everywhere, even on training images", "Labels inconsistent or defect not visible", "Fix labels or the camera setup first"],
        ["Score stopped improving after adding data", "Data is no longer the limit", "Check labels, resolution and model size"],
      ],
    },
  ],
  faqs: [
    {
      q: "Can I train with just 50 images?",
      a: "You can, and for a very clear defect it may give a useful first signal. Don’t expect it to hold up on a real line; use it to learn what to collect next.",
    },
    {
      q: "What if defects are rare on our line?",
      a: "Collect defective parts over time, use rejected parts from quality checks, and photograph each from several angles. Some teams create defects on scrap parts. For very rare defects, anomaly detection that learns from good parts only is worth considering.",
    },
    {
      q: "Should good and defective images be 50/50?",
      a: "Not necessarily. What matters is enough examples of each defect class and enough good images to show normal variation. Real lines have far more good parts, and that is fine.",
    },
    {
      q: "Does image resolution change how many I need?",
      a: "Resolution affects whether small defects are visible at all. Low resolution can make a defect impossible to learn, no matter how many images you have.",
    },
    {
      q: "Do more images always give a better model?",
      a: "Only up to a point. Once the learning curve flattens, extra images of the same kind add little. Better labels, better lighting or a different camera position then help more.",
    },
    {
      q: "What is transfer learning?",
      a: "Starting from a model already trained on millions of general images, then training it further on your own images. It lets you get good results with hundreds of images instead of many thousands.",
    },
  ],
};

export default post;
