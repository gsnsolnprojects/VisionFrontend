import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "object-detection-in-manufacturing",
  title: "Object Detection in Manufacturing: Counting, Missing Parts and Assembly Checks",
  description:
    "How object detection is used in manufacturing to count products, find missing parts and verify assembly, with setup tips, common problems and test advice.",
  excerpt: "One technology, three very useful jobs: count what’s there, notice what’s missing and confirm the assembly is right.",
  audience: "engineers",
  date: "2026-12-15",
  readMinutes: 5,
  cover: "labels",
  image: "/blog/object-detection.webp",
  imageAlt: "Tray of bolts under a camera with one empty slot",
  cta: "station",
  body: [
    { type: "p", text: "Not every quality problem is a scratch or a crack. Very often the fault is simpler: a box with 11 pieces instead of 12, a bracket with one bolt missing, or the wrong clip on the right part. These mistakes are easy to make and surprisingly easy to overlook." },
    { type: "p", text: "**Object detection** is well suited to this kind of problem. This guide explains what it does, how it is used for counting, missing parts and assembly checks, and what to watch out for." },
    { type: "h2", text: "What is object detection?" },
    { type: "p", text: "Object detection is an AI method that answers two questions about an image: **what** is there, and **where** is it? It draws a box around each object and gives it a name, such as “bolt”, “washer” or “cap”." },
    { type: "p", text: "Once you have names and positions, simple logic does the rest. Count the boxes and you have a quantity. Compare them with a list and you know what is missing. Check their positions and you know whether each item is in the right place." },
    {
      type: "flow",
      steps: [
        { title: "1. Image", text: "The camera takes a picture of the tray, box or assembly." },
        { title: "2. Detect", text: "AI finds each object and draws a box around it." },
        { title: "3. Compare", text: "Results are checked against the expected items, number and positions." },
      ],
    },
    { type: "h2", text: "Use 1: Counting objects" },
    { type: "p", text: "Counting by hand is slow, and people lose their place. Weighing is quick, but small differences in part weight add up in large quantities, and a scale can’t tell one type of part from another. A camera counts what it can see and keeps the picture as proof." },
    { type: "p", text: "Typical examples:" },
    {
      type: "list",
      items: [
        "Pieces in a tray, carton or kit before it is sealed.",
        "Bottles, packs or biscuits passing on a conveyor.",
        "Bars, pipes or rods in a bundle, counted from the end.",
        "Components left in a tray after a shift.",
      ],
    },
    { type: "h3", text: "Counting on a moving conveyor" },
    { type: "p", text: "When products move, the same item appears in several pictures. The system must **track** each item so it is counted only once, usually when it crosses a line in the image. If products always arrive one by one, a simple sensor may be all you need." },
    { type: "h2", text: "Use 2: Finding missing parts" },
    { type: "p", text: "Here the system knows what should be present and looks for gaps. There are two ways to set it up:" },
    {
      type: "list",
      items: [
        "**Detect the part.** Train the AI to recognise the bolt. If it finds 3 bolts instead of 4, one is missing.",
        "**Detect the gap.** Also train it to recognise an empty hole. This gives a clear positive sign that something is missing.",
      ],
    },
    { type: "p", text: "Using both is safer. “I can’t see a bolt” might mean the bolt is missing, or that a hand or cable is blocking the view. “I can see an empty hole” is much clearer." },
    { type: "h2", text: "Use 3: Assembly checks" },
    { type: "p", text: "Assembly checks go further. The right part must be in the right place and fitted the right way. Examples include:" },
    {
      type: "list",
      items: [
        "The correct bolt or clip type for that model.",
        "A connector plugged in, and not hanging loose.",
        "A gasket or O-ring present before the cover is closed.",
        "A component facing the right direction.",
        "The right accessories in the box for the right product variant.",
      ],
    },
    { type: "p", text: "The camera works as a **poka-yoke**, or mistake-proofing step. The best place for it is straight after the operation, before the next part covers the mistake. A missing gasket is quick to fix before the cover goes on. Afterwards, it means taking the whole assembly apart." },
    { type: "h2", text: "Which method should you use?" },
    {
      type: "table",
      head: ["Task", "Often the best choice"],
      rows: [
        ["Count products arriving one at a time", "A simple sensor"],
        ["Count mixed or touching items", "Object detection"],
        ["Count very tiny, identical parts in bulk", "Weighing or a dedicated counting machine"],
        ["Check one fixed feature that never changes", "Rule-based vision"],
        ["Check several parts across many variants", "Object detection"],
        ["Find fine surface defects", "[AI defect detection](/blogs/ai-defect-detection-in-manufacturing)"],
        ["Confirm that a bolt is tight", "A torque tool: a camera can see the bolt, not how tight it is"],
      ],
    },
    { type: "h2", text: "Problems you should plan for" },
    {
      type: "list",
      items: [
        "**Overlapping items.** The camera can’t count what is hidden. Spread parts in a single layer or add a second view.",
        "**Parts that look almost the same.** M6 and M8 bolts look alike from far away. Use a closer view and a fixed distance so size can be compared.",
        "**Hands and tools in the picture.** Take the image when the operator signals “done” or when the station is clear.",
        "**New variants.** Plan how new parts will be added, and who will do it.",
        "**Shiny parts.** Use diffused light to avoid bright spots that hide the edges.",
      ],
    },
    { type: "h2", text: "How to set up a first project" },
    {
      type: "list",
      ordered: true,
      items: [
        "Choose one station where missing or wrong parts cause real trouble.",
        "List every item that must be present and where it belongs.",
        "Fix the camera so the view is always the same.",
        "Collect images of correct assemblies, and deliberately create wrong ones.",
        "[Label the images](/blogs/how-image-labelling-works) with a clear name for each part and each empty position.",
        "Train, then test with new mistakes the system hasn’t seen.",
        "Run it beside the operator before relying on it.",
      ],
    },
    { type: "callout", text: "This kind of project has one big advantage: you don’t have to wait for defects to happen. You can remove a bolt, take a picture and put it back." },
    { type: "h2", text: "Where Vision-M fits" },
    { type: "p", text: "A **Vision-M** station can be trained to recognise the parts in your assembly or pack, and shows the operator a clear OK or NOT OK. Every result can be saved with its image. If you have a station where parts get missed, send us a few photos and we’ll tell you whether a camera can catch it." },
  ],
  faqs: [
    { q: "What is the difference between object detection and image classification?", a: "Classification gives one label to the whole image. Object detection finds each object separately and shows where it is, which is what you need for counting and for finding missing parts." },
    { q: "Can a camera count objects accurately?", a: "Yes, when each object is visible and separate. Accuracy drops when items overlap or hide each other, so the way parts are presented is important." },
    { q: "Can object detection check whether a bolt is tight?", a: "No. It can see that the bolt is present and is the right type, but not the torque. Use a torque-controlled tool for that." },
    { q: "Is object detection fast enough for a production line?", a: "Compact models can check many images per second on suitable hardware. Test at your real line speed with your real image size to be sure." },
  ],
};

export default post;
