import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "how-to-start-ai-inspection-pilot-factory",
  title: "How to Start an AI Visual Inspection Pilot in Your Factory: A Step-by-Step Plan",
  description:
    "A step-by-step plan for your first AI visual inspection pilot: choosing the use case, success criteria, sample collection, camera and lighting, timeline, ROI and the go / no-go decision.",
  excerpt: "A small, well-defined pilot beats a big, vague project. A practical plan to get from idea to a clear go / no-go decision.",
  audience: "corporate",
  date: "2026-11-25",
  readMinutes: 8,
  cover: "pilot",
  image: "/blog/start-a-pilot.webp",
  imageAlt: "Team at a production line reviewing a detected defect on a tablet",
  body: [
    {
      type: "p",
      text: "Many AI inspection projects fail for the same reason: they start too big and too vague. “Use AI to improve quality” is not a project. “Detect missing caps on line 2 for our 500 ml bottle” is. A good pilot is small, measurable and designed to end in a clear decision.",
    },
    {
      type: "p",
      text: "This guide is a practical plan for a first AI visual inspection pilot in manufacturing: how to choose the use case, what to measure, what you need on the shop floor, how long it takes, how to estimate the return, and how to decide what comes next.",
    },
    { type: "h2", text: "What a pilot is, and what it is not" },
    {
      type: "p",
      text: "A pilot answers one question: **can AI reliably detect this defect, on this product, at this station, well enough to be worth deploying?** It is not a full rollout, a factory-wide digital transformation, or a test of every possible defect. Keeping the scope narrow is what makes the answer clear.",
    },
    { type: "h2", text: "Step 1: Choose the right first use case" },
    {
      type: "p",
      text: "The ideal first use case has four qualities:",
    },
    {
      type: "list",
      items: [
        "**Visible**: a person can see the defect clearly in a photo.",
        "**Costly**: escapes or false rejects of this defect cost real money or customer trust.",
        "**Frequent enough** that you can collect defective samples within weeks, not months.",
        "**Stable setup**: one product, one station, controlled positioning.",
      ],
    },
    {
      type: "p",
      text: "If you have several candidates, score each from 1 to 5 on these four points and start with the highest total. A simple scoring table makes the choice easy to explain to management:",
    },
    {
      type: "table",
      head: ["Candidate", "Visible", "Costly", "Frequent", "Stable setup", "Total"],
      rows: [
        ["Missing cap, line 2", "5", "4", "4", "5", "18"],
        ["Label misprint", "4", "3", "3", "4", "14"],
        ["Hairline crack on casting", "2", "5", "2", "3", "12"],
      ],
    },
    {
      type: "p",
      text: "Hard, high-value defects like hairline cracks are tempting, but they are better as a second project, once the team has learned from an easier first one.",
    },
    { type: "h2", text: "Step 2: Define the defect in writing" },
    {
      type: "p",
      text: "Write down what counts as a defect and what doesn’t, with photos of each. Include the borderline cases and the decision for each one. If your own team can’t agree on a part, a model trained on their labels won’t be consistent either. This document becomes the labelling guide and the basis for judging results.",
    },
    { type: "h2", text: "Step 3: Set success criteria before you start" },
    {
      type: "p",
      text: "Decide in advance what a successful pilot looks like, in numbers. Agreeing on this up front keeps the final decision honest. Typical criteria:",
    },
    {
      type: "table",
      head: ["Criterion", "Example target"],
      rows: [
        ["Detection rate (recall) on the test set", "At least 95% of defects found"],
        ["False rejects", "No more than 5 per 1,000 good parts"],
        ["Speed", "Decision within the time each part spends at the station"],
        ["Stability", "Same results across shifts and batches during the parallel run"],
      ],
    },
    {
      type: "callout",
      text: "Measure both missed defects and false alarms. A system that catches everything but rejects too many good parts will be switched off within a week.",
    },
    { type: "h2", text: "Step 4: Get the image setup right" },
    {
      type: "p",
      text: "Most pilot problems trace back to the images, not the AI. Before collecting a dataset, check:",
    },
    {
      type: "list",
      items: [
        "**Camera position**: fixed and repeatable, with the defect area clearly in view.",
        "**Resolution**: the smallest defect should cover at least a handful of pixels after the image is resized for the model. If not, move closer or use a higher-resolution camera.",
        "**Lighting**: controlled and consistent. Enclosing the station or adding dedicated lights removes changes from daylight and factory lighting. Shiny parts often need diffuse light to avoid reflections.",
        "**Motion**: on a moving line, a short exposure or a trigger sensor avoids blurred images.",
        "**Computing**: where the model runs, on an edge computer at the station or a server, and whether it is fast enough for the line.",
      ],
    },
    {
      type: "p",
      text: "Take a few test photos of known defective parts first. If a person can’t see the defect clearly in those photos, fix the setup before going further.",
    },
    { type: "h2", text: "Step 5: Collect representative samples" },
    {
      type: "list",
      items: [
        "Images from the **real station**, with the real lighting and camera position.",
        "**Good parts** showing normal variation, not just perfect ones.",
        "**Defective parts** from different batches, including faint and borderline examples.",
        "A separate set of parts kept aside **only for the final test**.",
      ],
    },
    {
      type: "p",
      text: "For a clear defect, a few hundred labelled images with at least 100 examples of each defect type is a common starting point. Rare defects can be collected over several weeks from quality rejects.",
    },
    { type: "h2", text: "Step 6: Label, train and test" },
    {
      type: "p",
      text: "Label the images following your written definition, train a model, and test it on the held-out set. Expect more than one round. The first model usually reveals gaps in the data, such as a lighting condition or product variant that was missing. Review the missed defects and false alarms image by image; they tell you what to fix.",
    },
    { type: "h2", text: "Step 7: Run it alongside your current process" },
    {
      type: "p",
      text: "Before relying on the system, run it in parallel with existing inspection for a period, typically two to four weeks. Compare its decisions with your inspectors’ on the same parts and record every disagreement. This builds evidence and trust, and shows how the system behaves on real day-to-day variation across shifts and batches.",
    },
    { type: "h2", text: "Step 8: Decide" },
    {
      type: "p",
      text: "At the end, compare results with the criteria from step 3. There are three good outcomes:",
    },
    {
      type: "list",
      items: [
        "**Go**: criteria met. Plan the move to production, including integration with the line, operator training and model maintenance.",
        "**Adjust**: close but not there. Change the camera, lighting or data, and run a short second round.",
        "**Stop**: the defect is not reliably visible with this setup. That is a valuable answer that saves you a much larger investment.",
      ],
    },
    { type: "h2", text: "A typical pilot timeline" },
    {
      type: "table",
      head: ["Phase", "Typical duration", "Output"],
      rows: [
        ["Use case selection and defect definition", "1 week", "Written defect guide and success criteria"],
        ["Camera and lighting setup", "1–2 weeks", "Repeatable, clear images at the station"],
        ["Sample collection and labelling", "2–4 weeks", "Labelled dataset and held-out test set"],
        ["Training and testing rounds", "1–3 weeks", "Model meeting (or not) the criteria on the test set"],
        ["Parallel run on the line", "2–4 weeks", "Real-world evidence across shifts and batches"],
        ["Decision", "1 meeting", "Go, adjust or stop"],
      ],
    },
    {
      type: "p",
      text: "The biggest variable is usually how quickly you can collect enough real defective samples. With samples ready, the labelling, training and testing rounds are the faster part.",
    },
    { type: "h2", text: "Estimating the return (ROI)" },
    {
      type: "p",
      text: "A simple estimate is enough for a pilot decision. Add up the yearly cost of the problem today, then estimate how much of it the system would remove:",
    },
    {
      type: "list",
      items: [
        "**Escaped defects**: customer complaints, returns, replacements, penalties and lost orders.",
        "**Inspection labour**: hours spent on manual checks that could be reduced or moved to higher-value work.",
        "**False rejects today**: good parts scrapped or reworked because manual inspection is cautious.",
        "**Data value**: defect counts by shift, batch and machine, which help fix problems at the source.",
      ],
    },
    {
      type: "p",
      text: "Compare the expected yearly saving with the cost of cameras, lighting, computing, software and the team’s time. Many teams look for a payback within one to two years.",
    },
    { type: "h2", text: "Common reasons pilots fail" },
    {
      type: "list",
      items: [
        "**Scope too broad**: many defects, products or lines at once.",
        "**No agreed defect definition**: inspectors disagree, so labels disagree.",
        "**Images from the wrong setup**: photos from a phone or a lab instead of the real station.",
        "**No success criteria**: the pilot ends with opinions instead of a decision.",
        "**Too few defect samples**: the model never sees enough examples of the defect that matters.",
        "**No owner**: nobody is responsible for taking the result to a decision.",
      ],
    },
    { type: "h2", text: "Who should be on the team" },
    {
      type: "list",
      items: [
        "A **quality engineer** who owns the defect definition.",
        "A **production or line contact** for access, samples and line conditions.",
        "Someone to **label and review results**, often the quality engineer with support.",
        "A **maintenance or automation contact** for mounting, power and line signals.",
        "A **decision owner** who agreed to the success criteria.",
      ],
    },
    { type: "h2", text: "Get started" },
    {
      type: "p",
      text: "Vision-M’s Pilot plan is built around this approach: one specific use case, defined sample and defect criteria, and an evaluation that ends in an informed decision. If you are not sure where to start, begin with the defect that costs you the most and that you can see clearly in a photo.",
    },
  ],
  faqs: [
    {
      q: "How long does an AI inspection pilot take?",
      a: "Typically two to three months from start to decision. It depends mainly on how quickly you can collect representative defective samples.",
    },
    {
      q: "Do we need new cameras for a pilot?",
      a: "Not always for the first feasibility check. For a decision about production, the images should come from the camera and lighting setup you would actually use.",
    },
    {
      q: "How many images do we need for a pilot?",
      a: "For a clear defect, a few hundred labelled images with at least 100 examples of each defect type is a common starting point. Subtle defects need more.",
    },
    {
      q: "What if the pilot fails?",
      a: "A clear “not feasible with this setup” is a useful result. It tells you what would need to change, such as resolution or lighting, before investing more.",
    },
    {
      q: "Will AI inspection replace our inspectors?",
      a: "Usually it changes their work rather than removing it. The system handles the repetitive checks, and people handle borderline cases, root-cause analysis and improving the process.",
    },
    {
      q: "Can we run several pilots at once?",
      a: "It is better to finish one first. The lessons from the first pilot make the next ones faster and cheaper.",
    },
  ],
};

export default post;
