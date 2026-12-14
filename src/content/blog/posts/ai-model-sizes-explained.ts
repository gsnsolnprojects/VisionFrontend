import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "ai-model-sizes-explained-which-one-to-train",
  title: "AI Model Sizes Explained: Nano to Extra-Large, and Which One to Train",
  description:
    "Why AI vision models come in sizes like nano, small, medium and large, what parameters and FLOPs mean, real benchmark numbers, and how to pick a size for defect detection.",
  excerpt: "Almost every AI vision model comes in several sizes. What really changes between them, and why a small model is usually the right start.",
  audience: "engineers",
  date: "2026-11-25",
  readMinutes: 10,
  cover: "models",
  image: "/blog/ai-model-sizes.webp",
  imageAlt: "Engineer's desk with two monitors showing object detection boxes on circuit boards",
  body: [
    {
      type: "p",
      text: "Pick almost any popular AI vision model and you will find it comes in a **family of sizes**: nano, tiny, small, medium, large, extra-large, or numbered versions like B0 to B7 or ResNet-18 to ResNet-152. The design is the same across the family; only the size changes. Choosing the right size is one of the first decisions in any computer vision project, and one of the most misunderstood. This guide explains what “model size” really means, shows real published numbers from several model families, and gives a practical way to choose a size for visual inspection and defect detection.",
    },
    { type: "h2", text: "Model sizes are everywhere, not just in one model" },
    {
      type: "p",
      text: "Sizing is a general idea in deep learning. Researchers design one architecture, then build smaller and larger versions of it so people can trade speed for accuracy. A few well-known examples:",
    },
    {
      type: "table",
      head: ["Model family", "Task", "Sizes available"],
      rows: [
        ["RT-DETR", "Object detection", "R18, R34, R50, R101"],
        ["D-FINE", "Object detection", "N, S, M, L, X"],
        ["RTMDet", "Object detection", "Tiny, S, M, L, X"],
        ["EfficientDet", "Object detection", "D0 to D7"],
        ["ResNet", "Image classification", "18, 34, 50, 101, 152 (layers deep)"],
        ["EfficientNet", "Image classification", "B0 to B7"],
        ["MobileNetV3", "Image classification on phones and edge devices", "Small, Large"],
        ["Vision Transformer (ViT)", "Image classification", "Tiny, Small, Base, Large, Huge"],
        ["Language models (LLMs)", "Text", "Counted in parameters, e.g. 1B, 8B, 70B"],
      ],
    },
    {
      type: "p",
      text: "The names differ, but the idea is the same everywhere: **smaller is faster and lighter, larger can be more accurate but costs more compute**. Once you understand this trade-off, you can apply it to any model family you meet.",
    },
    { type: "h2", text: "What “size” actually means" },
    {
      type: "p",
      text: "A neural network is a stack of layers, and each layer holds many adjustable numbers called **parameters** (or weights). Training is the process of tuning these numbers so the model gives the right answers. A bigger model has more parameters, which gives it more capacity to learn subtle patterns. There are three main ways a model family is scaled up:",
    },
    {
      type: "list",
      items: [
        "**Depth**: more layers stacked on top of each other. ResNet-18 and ResNet-152 differ mainly in depth.",
        "**Width**: more filters (channels) in each layer, so each layer can look for more kinds of patterns at once.",
        "**Input resolution**: larger input images, so small details survive. EfficientNet and EfficientDet scale depth, width and resolution together, which their authors call compound scaling.",
      ],
    },
    { type: "h2", text: "The numbers you will see on model cards" },
    {
      type: "list",
      items: [
        "**Parameters**: how many weights the model has, usually in millions (M). It tells you roughly how much memory the model needs and how much it can learn.",
        "**FLOPs** (or GFLOPs): how many calculations the model does for one image. It is a better guide to speed than parameters, because two models with the same parameters can need very different amounts of computation.",
        "**Latency**: the real time to process one image on a given device, in milliseconds. This is what matters on a production line, and it depends heavily on the hardware.",
        "**Accuracy**: for detection, usually **mAP** (mean average precision) on the public COCO dataset; for classification, **top-1 accuracy** on ImageNet. Higher is better.",
      ],
    },
    {
      type: "callout",
      text: "Parameters, FLOPs and latency are related but not the same. Always check latency on the hardware you will actually use.",
    },
    { type: "h2", text: "The general trade-off in one table" },
    {
      type: "table",
      head: ["", "Nano / tiny", "Small", "Medium", "Large", "Extra-large"],
      rows: [
        ["Training time", "Shortest", "Short", "Moderate", "Long", "Longest"],
        ["Speed per image", "Fastest", "Fast", "Moderate", "Slow", "Slowest"],
        ["Memory needed", "Lowest", "Low", "Moderate", "High", "Highest"],
        ["Fine or faint defects", "Can struggle", "Usually good", "Better", "Better", "Best potential"],
        ["Data needed to train well", "Least", "Less", "More", "Much more", "Most"],
        ["Typical use", "Fast lines, simple defects, edge devices", "Most inspection tasks", "Harder, varied problems", "Accuracy first, strong hardware", "Research, benchmarks"],
      ],
    },
    { type: "h2", text: "Real numbers: how sizes compare inside a family" },
    {
      type: "p",
      text: "The figures below are published by the authors of each model family, in their papers or official code repositories. Each table is measured one consistent way, so compare sizes **within** a table. Numbers from different tables are not directly comparable, because they were measured on different hardware and settings.",
    },
    { type: "h3", text: "D-FINE (object detection, COCO)" },
    {
      type: "table",
      head: ["Size", "Accuracy (COCO AP)", "Parameters"],
      rows: [
        ["N (nano)", "42.8", "4 million"],
        ["S (small)", "48.5", "10 million"],
        ["M (medium)", "52.3", "19 million"],
        ["L (large)", "54.0", "31 million"],
        ["X (extra-large)", "55.8", "62 million"],
      ],
    },
    {
      type: "p",
      text: "Notice the pattern: going from **nano to small** adds almost 6 accuracy points for 6 million extra parameters. Going from **large to extra-large** adds under 2 points but doubles the parameters. The biggest gains come early; after medium, each step costs much more for a smaller gain.",
    },
    { type: "h3", text: "RT-DETR (object detection, COCO, NVIDIA T4 GPU)" },
    {
      type: "table",
      head: ["Size", "Accuracy (COCO AP)", "Images per second", "Parameters"],
      rows: [
        ["R18", "46.5", "217", "20 million"],
        ["R34", "48.9", "161", "31 million"],
        ["R50", "53.1", "108", "42 million"],
        ["R101", "54.3", "74", "76 million"],
      ],
    },
    {
      type: "p",
      text: "Here you can see speed fall as size grows: the largest version processes about a third as many images per second as the smallest, for about 8 more accuracy points.",
    },
    { type: "h3", text: "EfficientDet (object detection, COCO)" },
    {
      type: "table",
      head: ["Size", "Input image size", "Accuracy (COCO AP)", "Parameters"],
      rows: [
        ["D0", "512 px", "34.6", "3.9 million"],
        ["D1", "640 px", "40.5", "6.6 million"],
        ["D2", "768 px", "43.9", "8.1 million"],
        ["D3", "896 px", "47.2", "12 million"],
        ["D4", "1024 px", "49.7", "20.7 million"],
        ["D5", "1280 px", "51.5", "33.7 million"],
        ["D6", "1280 px", "52.6", "51.9 million"],
        ["D7", "1536 px", "53.7", "51.9 million"],
      ],
    },
    {
      type: "p",
      text: "EfficientDet shows how much **input resolution** matters. D6 and D7 have the same number of parameters, yet D7 is more accurate because it looks at larger images. Larger images also make every prediction slower.",
    },
    { type: "h3", text: "ResNet and EfficientNet (image classification, ImageNet)" },
    {
      type: "table",
      head: ["Model", "Top-1 accuracy", "Parameters"],
      rows: [
        ["ResNet-18", "69.8%", "11.7 million"],
        ["ResNet-50", "76.1%", "25.6 million"],
        ["ResNet-152", "78.3%", "60.2 million"],
        ["EfficientNet-B0", "77.1%", "5.3 million"],
        ["EfficientNet-B3", "81.6%", "12 million"],
        ["EfficientNet-B7", "84.3%", "66 million"],
      ],
    },
    {
      type: "p",
      text: "This table also shows that **size is not the only thing that matters; design matters too**. EfficientNet-B0, a newer design, beats ResNet-50 with about a fifth of the parameters. A well-designed small model can beat an older large one.",
    },
    {
      type: "callout",
      text: "These benchmarks use COCO (everyday objects) and ImageNet (general photos), not factory parts. Your defects, image size, lighting and hardware will give different numbers. Use the tables to understand the trade-offs, then measure on your own test images.",
    },
    { type: "h2", text: "Why bigger isn’t automatically better" },
    {
      type: "list",
      items: [
        "**Overfitting**: a large model trained on a few hundred images can simply memorise them and then do worse on new parts.",
        "**Slower experiments**: every training run takes longer and costs more GPU time, so you try fewer ideas.",
        "**Too slow for the line**: if the model can’t keep up with the conveyor, extra accuracy is useless.",
        "**Harder to deploy**: large models need stronger and more expensive hardware at every station.",
      ],
    },
    {
      type: "p",
      text: "For most visual inspection tasks, with one product, a few defect classes and a fixed camera, **a small model trained on good data beats a big model trained on average data**.",
    },
    { type: "h2", text: "When a nano or tiny model is enough" },
    {
      type: "list",
      items: [
        "The defect is **clearly visible**: a missing cap, an empty blister pocket, a missing component.",
        "You have **only a few classes**, often one or two.",
        "The line is **fast** and every millisecond per image matters.",
        "The model must run on **modest hardware** at the station, such as an edge computer without a large GPU.",
        "Your dataset is **small** and you want quick experiments.",
      ],
    },
    { type: "h2", text: "When a small or medium model is worth it" },
    {
      type: "list",
      items: [
        "Defects are **small or faint**: hairline cracks, light scratches, thin print errors.",
        "Different classes **look similar** to each other.",
        "Backgrounds or products **vary a lot** between batches.",
        "The smaller model’s results have stopped improving even though your **labels and data are good**.",
      ],
    },
    { type: "h2", text: "When large models make sense" },
    {
      type: "p",
      text: "Large and extra-large models are worth considering when you have **many thousands of well-labelled images**, many classes, a powerful GPU at the station, and a line speed that leaves time per image. They are also common in research and in offline analysis, where speed matters less than squeezing out the last bit of accuracy.",
    },
    { type: "h2", text: "A practical way to decide" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Start with the smallest size.** It trains quickly, so you find data and labelling problems early.",
        "**Look at what it misses**, not only the overall score. Open the missed defects on the test images.",
        "If misses are caused by **bad or missing labels**, fix the data first. A bigger model won’t fix a wrong answer key.",
        "If the data is good but the model still misses **fine details**, train the next size up on the same data and compare both on the same test images.",
        "**Pick the smallest model that meets your requirement** for missed defects and false alarms at the speed you need.",
      ],
    },
    { type: "h2", text: "Image size matters as much as model size" },
    {
      type: "p",
      text: "Images are resized before training. If a defect is only a few pixels wide in the resized image, no model size will find it reliably. For tiny defects, check the training image size, crop to the region that matters, or move the camera closer before reaching for a bigger model. As the EfficientDet table shows, resolution alone can change accuracy noticeably.",
    },
    { type: "h2", text: "Making a big model smaller after training" },
    {
      type: "p",
      text: "If a larger model is accurate enough but too slow, there are standard ways to shrink it for deployment:",
    },
    {
      type: "list",
      items: [
        "**Quantisation**: storing weights as 8-bit integers instead of 32-bit numbers. The model becomes about four times smaller and usually much faster, often with only a small accuracy loss.",
        "**Pruning**: removing weights or filters that contribute little to the result.",
        "**Knowledge distillation**: training a small “student” model to copy the outputs of a large “teacher” model, so the small model learns more than it would alone.",
        "**Optimised runtimes**: exporting the model to formats such as ONNX or TensorRT, which run faster on the target hardware.",
      ],
    },
    { type: "h2", text: "Don’t skip the comparison" },
    {
      type: "p",
      text: "The cleanest test is simple: same dataset, same split, same image size, two model sizes. Compare missed defects, false alarms and time per image side by side. Vision-M Studio lets you train both a nano and a small model on the same dataset, so you can make the decision with your own numbers instead of a guess.",
    },
  ],
  faqs: [
    {
      q: "Do all AI models come in different sizes?",
      a: "Most popular vision model families do: detection models like RT-DETR, D-FINE and EfficientDet, and classification models like ResNet, EfficientNet and ViT. Language models are sized the same way, by their number of parameters.",
    },
    {
      q: "Is a bigger model always more accurate?",
      a: "No. On a small or noisy dataset a bigger model can memorise the training images and do worse on new ones. Bigger models help most when you have enough good data.",
    },
    {
      q: "What is the difference between parameters and FLOPs?",
      a: "Parameters are the number of weights the model stores; FLOPs are the number of calculations it does per image. FLOPs give a better idea of speed, but real latency on your hardware is the final test.",
    },
    {
      q: "Can I switch to a bigger size later?",
      a: "Yes. Your labelled dataset stays the same; you simply train a new model with the other size and compare.",
    },
    {
      q: "Which model size should I start with for defect detection?",
      a: "Start with the smallest size. It trains fast and shows data problems early. Move up one size only if the data is good and the model still misses fine details.",
    },
    {
      q: "Does model size affect training cost?",
      a: "Yes. Larger models take longer to train on the same GPU, so each experiment costs more time and money.",
    },
  ],
};

export default post;
