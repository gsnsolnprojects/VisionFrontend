import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "automated-optical-inspection-aoi-pcb",
  title: "Automated Optical Inspection (AOI) for PCBs Explained",
  description:
    "What automated optical inspection (AOI) is, how it works on PCBs, the defects it finds, 2D vs 3D AOI, AOI vs SPI, X-ray and ICT, and how to reduce false calls.",
  excerpt: "How AOI checks circuit boards, what it can and can’t see, and how to handle the problem of false calls.",
  audience: "professionals",
  date: "2026-12-15",
  readMinutes: 5,
  cover: "dataset",
  image: "/blog/aoi-pcb.webp",
  imageAlt: "Green circuit board under an inspection camera with a ring light",
  cta: "station",
  body: [
    { type: "p", text: "A single circuit board can carry hundreds of components, many smaller than a grain of rice. One shifted part or one bridge of solder can make the whole board fail. Checking all of them by eye, board after board, isn’t realistic." },
    { type: "p", text: "**Automated optical inspection (AOI)** uses cameras, controlled lighting and software to check printed circuit boards for visible faults. This guide explains how it works, what it finds, where it belongs on the line and where its limits are." },
    { type: "h2", text: "How does AOI work?" },
    {
      type: "flow",
      steps: [
        { title: "1. Load", text: "The board enters and is held in a fixed position." },
        { title: "2. Align", text: "The system finds reference marks (fiducials) to know exactly where the board is." },
        { title: "3. Capture", text: "Cameras take images under light from different angles." },
        { title: "4. Compare", text: "Each component and solder joint is checked against rules, a known-good board or an AI model." },
        { title: "5. Report", text: "Possible faults are marked on the board image." },
        { title: "6. Verify", text: "An operator confirms each fault or marks it as a false call." },
      ],
    },
    { type: "p", text: "Lighting does much of the work. A good solder joint has a smooth, sloping surface, so light from different angles reflects from it in a predictable way. A missing or poor joint reflects differently." },
    { type: "h2", text: "Which defects can AOI find?" },
    {
      type: "table",
      head: ["Component faults", "Solder faults", "Bare board faults"],
      rows: [
        ["Missing component", "Solder bridge between pins", "Broken track (open)"],
        ["Shifted or rotated component", "Too little or too much solder", "Short between tracks"],
        ["Wrong polarity or direction", "Open or unsoldered joint", "Scratches and damaged pads"],
        ["Tombstone (part standing on one end)", "Solder balls", "Missing or off-centre holes"],
        ["Wrong part, if its marking is visible", "Lifted lead, more reliably with 3D", "Solder mask faults"],
      ],
    },
    { type: "h2", text: "2D vs 3D AOI" },
    {
      type: "table",
      head: ["", "2D AOI", "3D AOI"],
      rows: [
        ["What it sees", "A flat image: shape, colour and brightness", "The image plus the height of parts and solder"],
        ["Strong at", "Missing parts, polarity, markings, bridges", "Lifted leads, parts not sitting flat, solder volume"],
        ["Weak at", "Anything that is mainly a height difference", "Tall parts can cast shadows; height range is limited"],
        ["Cost", "Lower", "Higher"],
      ],
    },
    { type: "p", text: "Many modern machines combine both. If your main problems are missing, shifted or reversed components, 2D may be enough. If lifted leads or solder volume cause your failures, look at 3D." },
    { type: "h2", text: "Where AOI belongs on the line" },
    {
      type: "list",
      items: [
        "**After solder paste printing:** usually handled by a dedicated machine called **SPI** (solder paste inspection).",
        "**Before reflow:** finds missing or shifted parts while they are still easy to correct.",
        "**After reflow:** the most common position, because it checks the finished solder joints.",
        "**After wave or hand soldering:** checks through-hole parts and manual work.",
      ],
    },
    { type: "p", text: "If you can afford only one position, after reflow gives the widest coverage. Checking earlier makes repair cheaper and shows you which process caused the fault." },
    { type: "h2", text: "AOI vs other inspection methods" },
    {
      type: "table",
      head: ["Method", "What it checks", "What it can’t do"],
      rows: [
        ["**Manual inspection**", "Anything visible, with human judgement", "Stay consistent on small parts at high volume"],
        ["**SPI**", "Amount and position of solder paste", "Check components or finished joints"],
        ["**AOI**", "Visible components and solder joints", "See hidden joints or test electrical function"],
        ["**X-ray (AXI)**", "Hidden joints, such as those under BGAs", "Match the speed and cost of AOI"],
        ["**In-circuit test (ICT)**", "Electrical connections and component values", "Judge appearance or weak-looking joints"],
        ["**Functional test**", "Whether the board works", "Show easily where the fault is"],
      ],
    },
    { type: "p", text: "These methods support each other. A board can look perfect and still fail electrically, or work today with a weak joint that fails later." },
    { type: "h2", text: "The biggest daily problem: false calls" },
    { type: "p", text: "A **false call** happens when AOI marks a good board as faulty. Each one needs an operator to look at it. When there are too many, operators begin pressing “OK” without really looking, and real faults slip through." },
    { type: "p", text: "Common causes are small changes in component colour or supplier, slightly different solder shine, board warping and limits that are too tight. You can reduce false calls by:" },
    {
      type: "list",
      items: [
        "Adding approved alternative components to the library.",
        "Setting limits from many good boards, not just one “golden” board.",
        "Reviewing the most frequent false calls every week and fixing the cause.",
        "Using AI to judge the variable cases that fixed rules handle badly.",
      ],
    },
    { type: "callout", text: "Track two figures together: false calls per board and real faults found later in testing. Loosening the limits improves the first number, and can quietly make the second one worse." },
    { type: "h2", text: "How AI is changing AOI" },
    { type: "p", text: "Traditional AOI needs detailed programming for each board: every part, position and limit. **AI-based inspection** learns from example images, so it copes better with normal variation in colour, shine and print. It still needs good images, correctly labelled examples and careful testing. For the background, see [conventional machine vision vs AI vision](/blogs/conventional-machine-vision-vs-ai-vision-inspection)." },
    { type: "h2", text: "Do you need a full AOI machine?" },
    {
      type: "table",
      head: ["Your situation", "Consider"],
      rows: [
        ["High-volume SMT line, very small parts, all joints to check", "A dedicated inline AOI machine, possibly 3D"],
        ["Medium volume, many board types", "An offline or benchtop AOI"],
        ["A few specific checks: missing part, wrong polarity, connector not fitted", "A focused AI inspection station"],
        ["BGAs and other hidden joints", "X-ray as well as AOI"],
      ],
    },
    { type: "h2", text: "Where Vision-M fits" },
    { type: "p", text: "**Vision-M** isn’t a replacement for a high-speed SMT AOI machine that measures every solder joint. It suits **focused checks**: missing or shifted components, wrong polarity, visible solder bridges, or connectors and assemblies at the final stage. If one or two visible faults cause most of your rework, share some sample boards with us and we’ll tell you whether our station is a good fit." },
  ],
  faqs: [
    { q: "What does AOI stand for?", a: "AOI stands for automated optical inspection. It means using cameras and software to check products, most often printed circuit boards, for visible faults." },
    { q: "Can AOI detect solder faults under a BGA?", a: "No. Those joints are hidden beneath the component. X-ray inspection is used for them." },
    { q: "What is the difference between AOI and SPI?", a: "SPI checks the solder paste before components are placed. AOI checks components and solder joints, usually after reflow." },
    { q: "Does AOI replace electrical testing?", a: "No. AOI checks appearance and position. Electrical and functional tests confirm that the board actually works." },
    { q: "What is a golden board?", a: "It is a board known to be good, used as a reference for comparison. Using several good boards is better because it shows the normal variation between them." },
  ],
};

export default post;
