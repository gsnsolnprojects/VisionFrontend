import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "conventional-machine-vision-vs-ai-vision-inspection",
  title: "Conventional Machine Vision vs AI Vision: What’s the Difference?",
  description:
    "Rule-based machine vision vs AI-based vision inspection: how each works, where each fits, a side-by-side comparison, and how to choose for your production line.",
  excerpt: "Rule-based systems follow fixed instructions. AI systems learn from examples. Here’s what that means on a real production line.",
  audience: "professionals",
  date: "2026-11-25",
  readMinutes: 10,
  cover: "versus",
  image: "/blog/conventional-vs-ai.webp",
  imageAlt: "An older industrial camera next to a modern camera with ring light and edge computer above a conveyor",
  body: [
    {
      type: "p",
      text: "Cameras have been checking products on production lines for decades. But the way those systems “think” has changed a lot. Older systems follow **fixed rules written by an engineer**. Newer systems use **AI that learns from example images**, much like a new inspector learns by being shown good and bad parts.",
    },
    {
      type: "p",
      text: "Both are called machine vision, and both use cameras. But they behave very differently on a real line. This guide explains the difference in plain words, so you can judge which one fits your inspection problem.",
    },
    { type: "h2", text: "Conventional machine vision: inspection by rules" },
    {
      type: "p",
      text: "A conventional (or rule-based) vision system is programmed step by step. A vision engineer looks at sample images and writes instructions such as:",
    },
    {
      type: "list",
      items: [
        "“If this area is darker than a set value, it’s a defect.”",
        "“There must be exactly 10 bright spots in this region.”",
        "“The edge of the part must be between these two lines.”",
        "“The printed label must match this stored template.”",
      ],
    },
    {
      type: "p",
      text: "Common tools are **brightness thresholds, edge detection, blob counting, measurement and template matching**. When the conditions are tightly controlled, these rules are fast, predictable and very precise.",
    },
    { type: "h3", text: "Where conventional systems struggle" },
    {
      type: "list",
      items: [
        "**Natural variation.** Real parts differ in colour, texture, shine and position. A rule tuned for one batch can raise false alarms on the next.",
        "**Defects without a fixed shape.** Scratches, stains, dents, rust and cracks look different every time, so they are very hard to describe with fixed rules.",
        "**Lighting changes.** A small change in light or a reflection can push a part across a fixed threshold and cause wrong rejects.",
        "**Every change needs an expert.** A new product, a new defect or a moved camera usually means a vision engineer must reprogram and re-tune the rules.",
      ],
    },
    { type: "h2", text: "AI vision: inspection by learning" },
    {
      type: "p",
      text: "An AI-based vision system works differently. Instead of writing rules, you **show it labelled example images**: good parts, and defects marked with a box and a name. The model studies these examples and learns, by itself, what separates acceptable from defective.",
    },
    {
      type: "p",
      text: "This is the same way an experienced inspector works. Nobody gives them a list of pixel values; they have seen enough parts to recognise a defect even when it looks a little different from the last one.",
    },
    { type: "h3", text: "What AI vision does well" },
    {
      type: "list",
      items: [
        "**Handles variation.** Because it learned from many real examples, it copes better with natural differences in parts, positions and lighting.",
        "**Finds irregular defects.** Scratches, cracks, stains, dents and missing items that have no fixed shape are exactly what learning is good at.",
        "**Improves with data.** When it makes a mistake, you add that image to the examples and train again. The system gets better over time instead of staying fixed.",
        "**Easier to extend.** A new product or defect type is often handled by collecting and labelling new images, not by rewriting the whole program.",
        "**Less specialist programming.** The key skill moves from writing image-processing rules to knowing what a defect looks like, which your quality team already knows.",
      ],
    },
    { type: "h3", text: "What AI vision needs" },
    {
      type: "list",
      items: [
        "**Representative images** of good and defective parts, from the real station.",
        "**Careful, consistent labelling** of the defects.",
        "**Honest testing** on parts the model has never seen before.",
        "**Suitable computing power** to run the model at line speed.",
      ],
    },
    { type: "h2", text: "Side-by-side comparison" },
    {
      type: "table",
      head: ["", "Conventional (rule-based)", "AI-based"],
      rows: [
        ["How it decides", "Fixed rules written by an engineer", "Patterns learned from labelled examples"],
        ["Setup", "Programming and tuning rules for each product", "Collecting and labelling images, then training"],
        ["Natural variation in parts", "Sensitive; may cause false rejects", "Handles it well when trained on varied images"],
        ["Irregular defects (scratches, stains, cracks)", "Hard to describe with rules", "A main strength"],
        ["Lighting changes", "Often needs re-tuning", "More tolerant if the training images cover them"],
        ["New product or defect", "Reprogramming by a vision expert", "Add new images and retrain"],
        ["Precise measurement (gauging)", "Excellent", "Possible, but rules are usually simpler"],
        ["Barcodes and fixed text", "Excellent", "Not needed for this"],
        ["Improves over time", "No, stays as programmed", "Yes, with more and better examples"],
        ["Who maintains it", "A vision engineer", "Quality team with simple tools, plus support"],
      ],
    },
    { type: "h2", text: "Is conventional vision obsolete?" },
    {
      type: "p",
      text: "No. Rule-based tools are still the best choice for some jobs, such as **measuring a dimension to a fraction of a millimetre, reading barcodes, or checking a perfectly fixed feature** under controlled light. Many modern systems combine both: rules for precise measurements and AI for the defects that rules cannot describe.",
    },
    {
      type: "p",
      text: "But for the most common quality problems, **visual defects that vary from part to part**, AI vision is usually the better fit. That is also where many factories have struggled with older systems: too many false rejects, constant re-tuning, and defects that slip through because nobody could write a rule for them.",
    },
    {
      type: "callout",
      text: "A quick test: if you can describe your defect with a ruler and a single number, rules may be enough. If your inspectors say “you just know it when you see it”, that is a job for AI.",
    },
    { type: "h2", text: "Signs it’s time to move to AI vision" },
    {
      type: "list",
      items: [
        "Your current system has **too many false rejects** and operators have started ignoring or bypassing it.",
        "Rules need **re-tuning every time** the material batch, lighting or product changes.",
        "Some defects are still **checked manually** because the existing system can’t catch them.",
        "You are launching **new products often** and reprogramming has become slow and expensive.",
        "You want **records and images** of every inspection to find and fix root causes.",
      ],
    },
    { type: "h2", text: "Where Vision-M fits" },
    {
      type: "p",
      text: "Vision-M is built on the AI approach. With **Vision-M Studio**, your images are labelled, models are trained and results are tested in the browser, so you can see how AI performs on your own parts before committing to a larger project. **Vision-M** stations then bring the trained model to the production line with a camera, lighting and an industrial computer, and can signal the line to reject defective parts.",
    },
    {
      type: "p",
      text: "If you are weighing an upgrade from an older system, or adding inspection for the first time, the best first step is a focused evaluation on one product and one defect. It shows, with your own parts, what AI vision can and cannot do for you.",
    },
  ],
  faqs: [
    {
      q: "Is AI vision more accurate than rule-based vision?",
      a: "For defects that vary in shape and appearance, it usually is, because it learns from real examples. For precise measurement or reading codes under fixed conditions, rule-based tools remain very accurate. The right answer depends on the defect.",
    },
    {
      q: "Can we keep our existing cameras?",
      a: "Sometimes. It depends on the image quality and position of the current cameras. An evaluation with images from your existing setup will show whether they are good enough.",
    },
    {
      q: "Does AI vision need a lot of images?",
      a: "It needs enough representative examples of each defect and of good parts. For a clear defect in a controlled setup, a few hundred labelled images are often enough for a first evaluation.",
    },
    {
      q: "Is AI vision a black box?",
      a: "It shows where it found each defect by drawing a box on the image, and every decision can be saved with its image. Teams review flagged parts and test the model on known samples, so its behaviour is checked, not just trusted.",
    },
    {
      q: "Can rule-based and AI vision work together?",
      a: "Yes. Many lines use rules for measurements and codes, and AI for surface and appearance defects, in the same station.",
    },
  ],
};

export default post;
