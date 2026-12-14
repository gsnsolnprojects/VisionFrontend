import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "ai-vision-projects-for-your-resume",
  title: "5 Computer Vision Projects That Make Your Resume Stand Out (2026 Guide for Students)",
  description:
    "Five real-world computer vision project ideas for students and freshers, with difficulty, skills, where to find data, how to present them on your resume and GitHub, and interview questions.",
  excerpt: "Skip the cat-vs-dog classifier. Five real-world vision projects, the skills each one proves, and how to talk about them in an interview.",
  audience: "students",
  date: "2026-11-25",
  readMinutes: 8,
  cover: "projects",
  image: "/blog/resume-projects.webp",
  imageAlt: "Engineering student at a desk with a laptop showing a blister pack inspection project",
  body: [
    {
      type: "p",
      text: "Recruiters see the same AI projects again and again: handwritten digits, cats versus dogs, a face detector copied from a tutorial. They show you can follow steps, but not that you can solve a problem. A project based on a **real industry problem** tells a much stronger story, especially for jobs in manufacturing, quality, automation and AI engineering.",
    },
    {
      type: "p",
      text: "Here are five computer vision project ideas taken from real visual inspection work. Each one is small enough to finish in a few weeks, and meaningful enough to discuss in an interview. After the list, you will find how to structure the project, present it on your resume and GitHub, and answer the questions interviewers usually ask.",
    },
    { type: "h2", text: "The five projects at a glance" },
    {
      type: "table",
      head: ["Project", "Difficulty", "Best for", "Main skill it proves"],
      rows: [
        ["Blister pack inspection", "Beginner", "All branches, pharma interest", "Clean end-to-end detection workflow"],
        ["Bottle cap inspection", "Beginner", "Mechanical, production", "Handling lighting and reflections"],
        ["Label and print check", "Intermediate", "All branches, packaging", "Alignment and fine detail"],
        ["PCB component check", "Intermediate", "Electronics, electrical", "Small objects and image resolution"],
        ["Surface rust detection", "Advanced", "Mechanical, civil", "Irregular shapes and labelling decisions"],
      ],
    },
    { type: "h2", text: "1. Missing tablet detection in blister packs" },
    {
      type: "p",
      text: "**The problem:** pharma lines must make sure every pocket of a blister pack has a tablet, and that no tablet is broken. **Your project:** detect empty pockets and broken tablets with an object detection model.",
    },
    {
      type: "p",
      text: "**Why it’s good:** the defect is clear, the classes are simple, and it connects directly to patient safety, which makes it easy to explain why it matters. A perfect first project to learn the full workflow: collect, label, train, test, analyse.",
    },
    {
      type: "p",
      text: "**Make it stronger:** test on packs photographed under different light, and report how results change.",
    },
    { type: "h2", text: "2. Bottle cap inspection" },
    {
      type: "p",
      text: "**The problem:** a loose or missing cap means leaks, contamination and complaints. **Your project:** detect caps that are present, missing or not sealed properly.",
    },
    {
      type: "p",
      text: "**Why it’s good:** it is quick to explain to anyone, and it teaches you how lighting and reflections on shiny surfaces affect a model, a real problem in food and beverage plants.",
    },
    {
      type: "p",
      text: "**Make it stronger:** compare results with and without a diffuser or different light angle, and show the difference in false alarms.",
    },
    { type: "h2", text: "3. Label and print check" },
    {
      type: "p",
      text: "**The problem:** packaging with a missing, crooked or smudged label can be rejected by customers or retailers. **Your project:** detect missing labels, wrong positions or damaged print.",
    },
    {
      type: "p",
      text: "**Why it’s good:** it mixes object detection with ideas about alignment and print quality, and it applies to almost every industry.",
    },
    {
      type: "p",
      text: "**Make it stronger:** add a simple rule on top of the detection, such as flagging labels whose box is tilted or off-centre beyond a set limit.",
    },
    { type: "h2", text: "4. PCB component check" },
    {
      type: "p",
      text: "**The problem:** circuit boards can leave the line with missing or misplaced components, or soldering defects. **Your project:** detect missing components or common board defects on PCB images.",
    },
    {
      type: "p",
      text: "**Why it’s good:** the defects are small, so you will learn about image resolution, cropping and model size. Great for electronics and electrical students.",
    },
    {
      type: "p",
      text: "**Make it stronger:** train at two image sizes or two model sizes and show how accuracy and speed change.",
    },
    { type: "h2", text: "5. Surface rust or corrosion detection" },
    {
      type: "p",
      text: "**The problem:** rust on metal parts, structures or vehicles needs to be found early, before it weakens the part. **Your project:** detect and mark rusted areas in photos.",
    },
    {
      type: "p",
      text: "**Why it’s good:** rust has no fixed shape, so you face real labelling decisions about where a defect starts and ends. You can also compare bounding boxes with segmentation masks. Good for mechanical and civil students.",
    },
    {
      type: "p",
      text: "**Make it stronger:** estimate the share of the surface that is rusted and turn it into a simple severity grade (light, medium, heavy).",
    },
    { type: "h2", text: "Where to find images" },
    {
      type: "list",
      items: [
        "**Collect your own**: blister packs, bottles and labels are easy to photograph at home with a phone and a lamp. Your own data makes the project unique.",
        "**Public datasets**: research datasets exist for surface defects, PCB defects and industrial anomalies. Search for them by defect type, and always check the licence before using them.",
        "**Guided sample datasets**: platforms such as Vision-M Studio’s Playground give you ready, labelled datasets from real inspection projects.",
      ],
    },
    { type: "h2", text: "How to structure the project" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Problem statement**: which product, which defect, and why it matters (cost, safety, customer complaints).",
        "**Data**: how many images, how you collected them, how you split them into training, validation and test sets.",
        "**Labelling rules**: what counts as a defect, with examples of borderline cases.",
        "**Training**: which model type and size, image size, and why you chose them.",
        "**Results**: precision, recall and mAP on the test set, per class.",
        "**Error analysis**: images of missed defects and false alarms, with your explanation of each.",
        "**Improvements**: what you changed in a second round and what happened.",
        "**Next steps**: what you would do with more time, data or better hardware.",
      ],
    },
    {
      type: "callout",
      text: "Interviewers often ask “what went wrong?” A good answer, with a reason and a fix, is worth more than a perfect score you can’t explain.",
    },
    { type: "h2", text: "Skills each project shows employers" },
    {
      type: "list",
      items: [
        "**Problem framing**: turning a business problem into a clear technical task.",
        "**Data handling**: collecting, cleaning, labelling and splitting data correctly.",
        "**Model training and evaluation**: choosing settings and measuring results honestly.",
        "**Debugging**: finding why a model fails and fixing the cause, often in the data.",
        "**Communication**: explaining results to people who are not AI experts.",
      ],
    },
    { type: "h2", text: "How to put it on your resume" },
    {
      type: "p",
      text: "Keep it to two or three lines that show problem, method and result. Start with an action verb and include one real number. For example:",
    },
    {
      type: "callout",
      text: "**Blister pack inspection (computer vision)**: Labelled 300+ images of blister packs, trained an object detection model to find empty pockets, and evaluated it on a separate test set. Analysed missed defects and improved results by adding more varied lighting examples.",
    },
    {
      type: "p",
      text: "Only write numbers you actually measured, and be ready to explain each one. Add a link to the GitHub repository or write-up next to the project name.",
    },
    { type: "h2", text: "Make your GitHub or LinkedIn post count" },
    {
      type: "list",
      items: [
        "A **README** that starts with the problem and one result image, not with installation steps.",
        "A small **results table** and three or four images with the model’s boxes drawn on them.",
        "A short **“what I learned”** section, including one mistake and how you fixed it.",
        "Clear **instructions to run it**, and no large dataset files committed to the repository.",
      ],
    },
    { type: "h2", text: "Interview questions to prepare for" },
    {
      type: "list",
      items: [
        "Why did you choose this problem, and who would use the result?",
        "How did you split your data, and how did you make sure test images were not in training?",
        "What is the difference between precision and recall, and which matters more here?",
        "What was the most common mistake your model made, and why?",
        "Why did you pick that model size, and what would change with a bigger one?",
        "How would this work on a real production line? What would you need to change?",
      ],
    },
    { type: "h2", text: "Where to start" },
    {
      type: "p",
      text: "Finding good images is often the hardest part of a student project. Vision-M Studio’s Playground gives you sample datasets from real inspection projects, such as PCB boards, blister packs and bottle caps, with guided steps from labelling to training and testing. Once you have finished one, try the same workflow on images you collect yourself.",
    },
  ],
  faqs: [
    {
      q: "Do I need my own dataset?",
      a: "Not for your first project. Sample datasets let you learn the workflow. Collecting even a small dataset of your own for a second project makes your resume much stronger.",
    },
    {
      q: "Do I need a powerful GPU for these projects?",
      a: "No. Small detection models train quickly on cloud GPUs or online platforms, so a normal laptop is enough to manage the project.",
    },
    {
      q: "How long does one project take?",
      a: "With a ready dataset, you can finish a first version in a few days. Leave time to analyse the results; that part makes the project interview-ready.",
    },
    {
      q: "Is it okay if my model isn’t very accurate?",
      a: "Yes, as long as you measured it honestly and can explain why. Showing you understand the limits is a strong signal to employers.",
    },
    {
      q: "How many projects should I put on my resume?",
      a: "Two or three well-explained projects are better than many small tutorial copies. Depth matters more than count.",
    },
    {
      q: "Should I put the project on GitHub or LinkedIn?",
      a: "Yes. A short write-up with a few result images, the problem and what you learned is easy for recruiters to look at.",
    },
  ],
};

export default post;
