/** What lesson 1 tells about each product's factory, and its pictures in /playground/beginner */
export interface Defect {
  /** The picture: `<key>-<id>.jpg` */
  id: string;
  name: string;
  how: string;
  then: string;
}

export interface Product {
  key: string;
  /** The video of the camera at work: `line-<line>.mp4` */
  line: string;
  one: string;
  many: string;
  welcome: { title: string; say: [string, string]; alt: string };
  perMinute: { min: number; max: number; step: number; start: number };
  /** One in this many comes out wrong, in the example */
  oneIn: number;
  good: { alt: string; text: string };
  defects: Defect[];
  /** The bad one in the line video */
  caught: { say: string; alt: string };
  /** What the student works with from here on */
  ours: string;
}

const PRODUCTS: Record<string, Product> = {
  "bottle caps": {
    key: "bottle",
    line: "caps",
    one: "bottle",
    many: "bottles",
    welcome: {
      title: "Welcome to a water bottle factory",
      say: [
        "Think of the last bottle of water you bought. It came from a place like this one.",
        "Machines fill the bottles, put the caps on and send them off to be packed. Several lines run side by side, day and night. Together they can make thousands of bottles every minute.",
      ],
      alt: "Three lines in a factory, each full of water bottles moving along",
    },
    perMinute: { min: 200, max: 3000, step: 200, start: 1000 },
    oneIn: 1000,
    good: { alt: "A full, clean bottle with its cap on", text: "Cap on, filled to the top, clear water." },
    defects: [
      { id: "nocap", name: "No cap", how: "The capping machine ran empty for a moment, or the cap jumped off.", then: "The water leaks out, and it isn't safe to drink any more." },
      { id: "low", name: "Too little water", how: "The filling nozzle closed too early, or it is partly blocked.", then: "The customer paid for a full bottle and got half of one." },
      { id: "dirty", name: "Dirty water", how: "Something got into the water, or the bottle wasn't clean.", then: "Someone could fall ill. This is the worst one of all." },
    ],
    caught: { say: "Watch the bottle without a cap.", alt: "Bottles pass in front of a camera that sees them from the side. A computer behind the line shows good or bad for each one. The one without a cap gets a red frame and is pushed into a bin." },
    ours: "A real factory checks for every defect you just saw. We'll learn with one of them, the missing cap. Once you can teach a machine one defect, you teach it the others in the same way.",
  },
  pcb: {
    key: "pcb",
    line: "pcb",
    one: "board",
    many: "boards",
    welcome: {
      title: "Welcome to a circuit board factory",
      say: [
        "Your phone, your TV and your washing machine all have one of these inside: a green board with thin copper tracks that carry the electricity.",
        "Machines print the tracks, drill the holes and send the boards on to the next step. Several lines run side by side, day and night, and the tracks can be thinner than a hair.",
      ],
      alt: "Three lines in a factory, each full of green circuit boards moving along",
    },
    perMinute: { min: 10, max: 120, step: 10, start: 40 },
    oneIn: 200,
    good: { alt: "A circuit board with four whole tracks and all its holes", text: "Every track is whole, and every hole is there." },
    defects: [
      { id: "hole", name: "Missing hole", how: "The drill broke or skipped a place.", then: "A part can't be fitted there, so the board can't be finished." },
      { id: "open", name: "Broken track", how: "Dust or a scratch got in the way while the copper was printed. It's also called an open circuit.", then: "Electricity can't get through, and the device won't work." },
      { id: "short", name: "Two tracks touching", how: "Some copper was left where it should have been removed. This is called a short.", then: "Electricity takes the wrong way. The device can fail, or even get hot." },
    ],
    caught: { say: "Watch the board with the broken track.", alt: "Circuit boards pass under a camera. The one with a broken track gets a red frame and is pushed into a bin." },
    ours: "These are GSN's own photos of real boards, up close. The machine in this sample learns to find all of these kinds, and every one is taught in the same way.",
  },
  nails: {
    key: "nails",
    line: "nails",
    one: "nail",
    many: "nails",
    welcome: {
      title: "Welcome to a nail factory",
      say: [
        "Look at the chair you sit on or the door of your room. Somewhere in there, a nail is holding things together.",
        "Machines pull steel wire in, cut it, press a head on one end and a tip on the other. Several lines run side by side, day and night, and one factory can make lakhs of nails a day.",
      ],
      alt: "Three lines in a factory, each full of steel nails moving along",
    },
    perMinute: { min: 200, max: 3000, step: 200, start: 1000 },
    oneIn: 1000,
    good: { alt: "A straight nail with a round head", text: "Straight, with a whole, round head." },
    defects: [
      { id: "nohead", name: "No head", how: "The press missed, so the wire was cut without a head.", then: "It can't hold anything down. It just slips through." },
      { id: "badhead", name: "Damaged head", how: "The press hit it off-centre, or the tool is worn out.", then: "The hammer slips off it, and someone can get hurt." },
      { id: "bent", name: "Bent nail", how: "The wire got stuck for a moment and was pushed over.", then: "It won't go in straight, and it can jam a nail gun." },
    ],
    caught: { say: "Watch the nail without a head.", alt: "Nails pass under a camera. The one without a head gets a red frame and is pushed into a bin." },
    ours: "A real factory checks for every defect you just saw. We'll learn with the head of the nail: is it good, damaged or missing? Once you can teach a machine that, you teach it the others in the same way.",
  },
  "blister pack": {
    key: "blister",
    line: "blister",
    one: "pack",
    many: "packs",
    welcome: {
      title: "Welcome to a medicine factory",
      say: [
        "Think of the last time you had a fever. Someone gave you a tablet, pushed out of a small pack like these. You trusted that pack.",
        "Machines drop a tablet into every pocket, seal the pack and send it off to be boxed. Several lines run side by side and make hundreds of packs every minute.",
      ],
      alt: "Three lines in a factory, each full of tablet packs moving along",
    },
    perMinute: { min: 50, max: 600, step: 50, start: 300 },
    oneIn: 1000,
    good: { alt: "A tablet pack with eight whole, white tablets", text: "One whole, white tablet in every pocket." },
    defects: [
      { id: "empty", name: "Empty pocket", how: "The machine that drops the tablets missed one.", then: "The patient misses a dose." },
      { id: "broken", name: "Broken tablet", how: "The tablet cracked when it was dropped or pressed in.", then: "The patient gets less medicine than the doctor ordered." },
      { id: "stained", name: "Wrong colour", how: "The tablet got damp or dirty, or belongs to another medicine.", then: "It may not be safe to take. This is the worst one of all." },
    ],
    caught: { say: "Watch the pack with the empty pocket.", alt: "Tablet packs pass under a camera. The one with an empty pocket gets a red frame and is pushed into a bin." },
    ours: "These are GSN's own photos. In this sample we teach the machine to mark any pocket that isn't right, and we call all of them “defect”. The way of teaching stays the same for every kind.",
  },
};

export const productFor = (project: string): Product | null => PRODUCTS[project.trim().toLowerCase()] ?? null;

export const pictureOf = (product: Product, id: string) => `/playground/beginner/${product.key}-${id}.jpg`;
