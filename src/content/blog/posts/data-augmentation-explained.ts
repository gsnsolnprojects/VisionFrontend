import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "data-augmentation-explained-defect-detection",
  title: "Data Augmentation Explained: Techniques, Examples and Mistakes for Computer Vision",
  description:
    "What image data augmentation is, the main techniques (flips, rotation, brightness, mosaic, cutout), which help defect detection, which hurt, and how to use them without fooling yourself.",
  excerpt: "Flips, rotations and brightness changes can stretch a small dataset. Used wrongly, they teach the model the wrong thing. Here is how to use them well.",
  audience: "engineers",
  date: "2026-11-25",
  readMinutes: 8,
  cover: "augment",
  image: "/blog/data-augmentation.webp",
  imageAlt: "Four photos of the same circuit board: original, mirrored, rotated and brighter",
  body: [
    {
      type: "p",
      text: "Collecting and labelling inspection images takes time, especially images of defects. **Data augmentation** helps you get more out of the images you already have by creating new, slightly changed copies of them for training.",
    },
    {
      type: "p",
      text: "It is one of the most useful tools in a computer vision project, and one of the easiest to misuse. This guide covers what augmentation does, the main techniques, which changes make sense for inspection and defect detection, and the mistakes to avoid.",
    },
    { type: "h2", text: "What is data augmentation?" },
    {
      type: "p",
      text: "Augmentation takes a labelled image and changes it: flips it, rotates it a little, makes it brighter or darker, and so on. The labels move with the image, so a box around a scratch still sits on the scratch after a flip.",
    },
    {
      type: "p",
      text: "The model then sees more variety during training. Instead of memorising the exact images, it learns that **a scratch is a scratch** whether the part is slightly rotated or the light is a bit dimmer. This reduces **overfitting**, where a model does well on its training images but poorly on new ones.",
    },
    { type: "h2", text: "Why augmentation works" },
    {
      type: "p",
      text: "A model trained on 300 photos taken in one afternoon has seen one lighting condition, a few positions and one camera setting. On the line, it will meet small changes it never saw. Augmentation simulates those changes during training, so the model learns which differences matter (the defect) and which don’t (the exact brightness or angle). In machine-learning terms, it teaches the model to be **invariant** to changes that don’t affect the answer.",
    },
    { type: "h2", text: "The main types of image augmentation" },
    { type: "h3", text: "Geometric augmentations" },
    {
      type: "p",
      text: "These change the position or shape of the image. The labels must be transformed in the same way.",
    },
    {
      type: "table",
      head: ["Augmentation", "What it simulates", "Use it when"],
      rows: [
        ["Horizontal / vertical flip", "Part placed the other way round", "The part can appear in either orientation"],
        ["Small rotation (e.g. ±10°)", "Slight misalignment on the conveyor", "Position is not perfectly fixed"],
        ["Scale / zoom", "Small changes in camera distance", "Parts can be slightly nearer or farther"],
        ["Translation (shift)", "Part not perfectly centred", "Parts arrive at slightly different positions"],
        ["Random crop", "Part partly out of view", "The defect can appear anywhere in the frame"],
        ["Perspective / shear", "Camera viewing at a slight angle", "The camera angle may vary between stations"],
      ],
    },
    { type: "h3", text: "Photometric (colour and light) augmentations" },
    {
      type: "p",
      text: "These change pixel values but not positions, so labels stay exactly where they are.",
    },
    {
      type: "table",
      head: ["Augmentation", "What it simulates", "Use it when"],
      rows: [
        ["Brightness / contrast", "Lighting changes, time of day", "Lighting is not fully controlled"],
        ["Hue / saturation", "Small colour differences between batches or cameras", "Colour is not part of the defect"],
        ["Blur", "Motion or slight focus loss", "The line moves fast or focus can drift"],
        ["Noise", "Lower image quality, sensor noise", "Images can be grainy in low light"],
        ["Sharpen / JPEG compression", "Different cameras or image settings", "Images may come from more than one source"],
      ],
    },
    { type: "h3", text: "Advanced augmentations" },
    {
      type: "list",
      items: [
        "**Mosaic**: four training images are combined into one, in a 2 × 2 grid. The model sees objects at different scales and in new contexts. Widely used when training modern object detectors.",
        "**MixUp**: two images are blended together, with their labels combined. Helps the model generalise, mostly with larger datasets.",
        "**Cutout / random erasing**: random rectangles of the image are blanked out. The model learns not to rely on one small area, which helps when parts are partly hidden.",
        "**Copy-paste**: defects cut from one image are pasted onto other good-part images. Useful for rare defects, but the pasted defects must look natural, with matching light and edges.",
      ],
    },
    { type: "h2", text: "Augmentations that can hurt" },
    {
      type: "p",
      text: "Every augmentation tells the model “this change doesn’t matter”. If the change **does** matter for your defect, you are teaching the model the wrong thing.",
    },
    {
      type: "list",
      items: [
        "**Colour changes when colour is the defect.** If you are looking for discolouration or the wrong colour cap, strong colour shifts can hide the very thing you want to find.",
        "**Flips when orientation is the defect.** If a component placed backwards is a defect, flipping images makes a backwards part look correct. Flips also mirror any text on labels.",
        "**Strong blur on tiny defects.** A hairline crack can disappear completely after heavy blur, while its label stays. The model learns to find defects that aren’t visible.",
        "**Large rotations on a fixed setup.** If parts always arrive the same way up, 90° rotations add variety the model will never see on the line.",
        "**Crops that cut defects in half.** A random crop can leave a sliver of a defect at the edge with a full label, which confuses training.",
      ],
    },
    {
      type: "callout",
      text: "Simple rule: only use an augmentation if that change could really happen at your station, and if it doesn’t change whether the part is good or bad.",
    },
    { type: "h2", text: "Choosing augmentations for common inspection tasks" },
    {
      type: "table",
      head: ["Task", "Usually safe", "Be careful with"],
      rows: [
        ["Missing component on a PCB", "Small rotation, brightness, slight scale", "Flips if board orientation is fixed; strong blur"],
        ["Scratches or dents on metal", "Flips, rotation, brightness, noise", "Heavy blur that hides fine scratches"],
        ["Wrong colour or discolouration", "Flips, small rotation, small scale", "Any hue, saturation or colour change"],
        ["Label position or print check", "Brightness, small shift", "Flips (mirrored text), large rotations"],
        ["Bottle cap present / missing", "Brightness, contrast, small rotation", "Crops that cut off the cap"],
      ],
    },
    { type: "h2", text: "Offline vs online augmentation" },
    {
      type: "list",
      items: [
        "**Online (on-the-fly) augmentation**: random changes are applied each time an image is loaded during training, so the model sees a slightly different version every epoch. Nothing extra is saved to disk. Most modern training tools do this by default.",
        "**Offline augmentation**: augmented copies are created once and saved as extra images in the dataset. Easy to inspect and reuse, and useful for small datasets, but it makes the dataset larger.",
      ],
    },
    {
      type: "p",
      text: "Because many training tools already apply random augmentation during training, extra saved copies help most when your dataset is small or lacks variety. A few copies per image is usually enough; many copies of the same small dataset add little new information and slow training down.",
    },
    { type: "h2", text: "Never augment your test set" },
    {
      type: "p",
      text: "Augmentation is for training only. Your validation and test images must stay as they are, real photos of the real setup. Split the data **before** augmenting. Otherwise copies of the same original photo can end up in both training and testing, and your scores will look better than they really are.",
    },
    { type: "h2", text: "Augmentation is not a replacement for real data" },
    {
      type: "p",
      text: "Augmentation creates variations of what you already have. It can’t create:",
    },
    {
      type: "list",
      items: [
        "A **defect type** you never photographed.",
        "A **product variant** that wasn’t in the dataset.",
        "A **lighting condition or background** far from anything you captured.",
      ],
    },
    {
      type: "p",
      text: "If the model fails on one of these, the fix is new real images, not more augmentation.",
    },
    { type: "h2", text: "Augmentation vs synthetic data" },
    {
      type: "p",
      text: "**Augmentation** changes real images slightly. **Synthetic data** is generated from scratch, for example by rendering 3D models of a part with simulated defects, or by using generative AI to create defect images. Synthetic data can help with very rare defects, but it is harder to make realistic, and a model trained mostly on it may not transfer well to real photos. Augmentation is the simpler, safer first step.",
    },
    { type: "h2", text: "A practical workflow" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Split your data first** into training, validation and test sets.",
        "**Train a first model without extra augmentation** to get a baseline score on your test set.",
        "**Pick two or three augmentations** that match real variation at your station.",
        "**Look at a few augmented images** to check the defects are still visible and the boxes still fit.",
        "**Train again** on the augmented version and compare on the same test images.",
        "**Keep what helps**, drop what doesn’t, and look at the images where results changed.",
      ],
    },
    {
      type: "p",
      text: "In Vision-M Studio you can create an augmented version of a dataset and keep the original alongside it, so it is easy to train on both and compare the results.",
    },
  ],
  faqs: [
    {
      q: "What is data augmentation in simple words?",
      a: "Making new training images by slightly changing the ones you have, such as flipping, rotating or brightening them, so the model learns to handle small real-world differences.",
    },
    {
      q: "How many augmented copies should I make per image?",
      a: "A few copies per image is usually enough. Many copies of the same small dataset add little new information and make training slower.",
    },
    {
      q: "Does augmentation fix class imbalance?",
      a: "It can help a little, but the real fix for a rare defect class is collecting more real examples of it.",
    },
    {
      q: "Can augmentation make a model worse?",
      a: "Yes, if the changes don’t match reality or remove the defect from view. That’s why you compare against a baseline on an untouched test set.",
    },
    {
      q: "Should I augment validation and test images?",
      a: "No. Only training images should be augmented. Validation and test images must stay real, so the scores reflect real performance.",
    },
    {
      q: "Is augmentation the same as synthetic data?",
      a: "No. Augmentation changes real images slightly. Synthetic data is generated from scratch, for example by rendering 3D models. Both have uses, but augmentation is the simpler first step.",
    },
  ],
};

export default post;
