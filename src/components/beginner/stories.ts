/** What each GSN sample is about, in plain words: its defects, what a missed one costs, and the factory line */
export interface SampleStory {
  /** One part, and many */
  part: string;
  parts: string;
  lead: string;
  /** By class name, in lower case with spaces */
  kinds: Record<string, string>;
  /** What happens when one bad part slips through */
  chain: [string, string, string];
  /** What the line does with a bad part */
  reject: string;
  camera: string;
}

const STORIES: Record<string, SampleStory> = {
  pcb: {
    part: "circuit board",
    parts: "circuit boards",
    lead: "Copper tracks carry electricity between the parts of a circuit board. The tracks are thin, and one tiny fault can stop the whole device.",
    kinds: {
      "missing hole": "A hole wasn't drilled, so a part can't be fitted there.",
      "mouse bite": "Small bites out of the copper edge make the track thin and weak.",
      "open circuit": "The track is broken, so electricity can't get through.",
      short: "Two tracks touch when they shouldn't, so electricity takes the wrong path.",
      spur: "A small spike of copper sticks out and may touch the next track.",
      "spurious copper": "A bit of extra copper sits where there should be none.",
    },
    chain: ["A faulty board is fitted into a device", "The device stops working in someone's hands", "It comes back for repair, and the customer loses trust"],
    reject: "The board is taken out for repair before any parts are fitted to it.",
    camera: "A camera above the line takes a sharp, close photo of each board.",
  },
  "bottle caps": {
    part: "bottle",
    parts: "bottles",
    lead: "Every bottle must leave the factory with its cap on. The machine that fits the caps misses one now and then, and the line doesn't stop for it.",
    kinds: {
      "bottle cap": "The cap is on, as it should be. The model learns what good looks like too.",
      "no cap": "The bottle is open. It can leak, and the drink isn't safe to sell.",
    },
    chain: ["An open bottle is packed with the others", "It leaks over the whole box", "The shop sends the box back"],
    reject: "A push of air or a small arm takes the open bottle off the line.",
    camera: "A camera beside the line looks at each bottle from the side, so it can see the cap.",
  },
  nails: {
    part: "nail",
    parts: "nails",
    lead: "A nail holds things together only if its head is right. Machines shape thousands of heads, and some come out damaged or missing.",
    kinds: {
      "good nail": "Its round head is whole. The model learns what good looks like too.",
      "bad head": "The head is flattened or damaged, so the hammer can slip off it.",
      "no head": "A plain rod. With no head, it can't hold anything down.",
    },
    chain: ["A nail with no head goes into the packet", "It can't hold, or it jams a nail gun", "The customer complains, or buys from someone else"],
    reject: "A small push of air blows the bad nail into a tray.",
    camera: "A camera above the line looks at each nail against a plain, bright background.",
  },
  "blister pack": {
    part: "tablet pack",
    parts: "tablet packs",
    lead: "Every pocket of a tablet pack must hold one whole tablet. People rely on that pack to get well, so even one bad pocket matters.",
    kinds: {
      defect: "An empty pocket, or a tablet that is broken or damaged.",
    },
    chain: ["A pack with an empty pocket leaves the factory", "A patient misses a dose", "The maker may have to call back the whole batch"],
    reject: "The pack is pushed into a locked bin, so it can't be sold by mistake.",
    camera: "A camera above the line looks at every pocket of the pack.",
  },
};

const ANY: SampleStory = {
  part: "part",
  parts: "parts",
  lead: "Machines make thousands of parts a day, and a few always come out wrong. Finding those few, every time, is the job of inspection.",
  kinds: {},
  chain: ["A bad part leaves the factory", "It fails when someone uses it", "It comes back, and the customer loses trust"],
  reject: "The bad part is pushed off the line into a tray.",
  camera: "A camera takes a photo of each part as it passes.",
};

export const storyFor = (project: string): SampleStory => STORIES[project.trim().toLowerCase()] ?? ANY;

export const niceName = (name: string | undefined) => (name ?? "defect").replace(/_/g, " ").trim();

/** A class that marks a good part, not a defect */
export const isGoodKind = (name: string) => /^(good\b|bottle cap$)/i.test(niceName(name));

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
