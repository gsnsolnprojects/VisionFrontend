import { cn } from "@/lib/utils";

/**
 * Photos of products with one defect, for the landing page, the sign-in page and the Playground.
 * `box` marks the defect, in pixels of the original 1672 x 941 picture. The pictures are AI-made,
 * so the public landing page labels them as illustrative.
 */

const W = 1672;
const H = 941;

interface Photo {
  alt: string;
  defect: string;
  box: [x: number, y: number, w: number, h: number];
  /** The defect's name goes under the box when there is no room above it */
  nameBelow?: boolean;
}

/** By file name in public/landing */
const PHOTOS = {
  automotive: { alt: "Three steel flange nuts, the middle one with a scratch and a dent", defect: "SCRATCH & DENT", box: [735, 388, 230, 140] },
  electronics: { alt: "Circuit board with one missing component and two bare solder pads", defect: "MISSING COMPONENT", box: [762, 430, 176, 112] },
  pharma: { alt: "Five medicine bottles, the middle one with a crooked, peeling label", defect: "PEELING LABEL", box: [704, 396, 278, 264] },
  food: { alt: "Five drink cans on a conveyor, the middle one dented", defect: "DENT", box: [800, 332, 184, 200] },
  plastics: { alt: "Four plastic gears, one with missing teeth", defect: "MISSING TEETH", box: [922, 268, 236, 90] },
  textiles: { alt: "Patterned woven fabric with broken, pulled threads", defect: "BROKEN THREADS", box: [690, 380, 246, 136] },
  gears: { alt: "Inspection camera above a conveyor with four steel gears, one with broken teeth", defect: "BROKEN TEETH", box: [1006, 623, 151, 98], nameBelow: true },
  nails: { alt: "Five steel nails, the middle one with a bent head", defect: "BENT HEAD", box: [732, 78, 212, 122], nameBelow: true },
  "blister-pack": { alt: "Blister pack of ten tablets with one empty pocket", defect: "EMPTY POCKET", box: [398, 146, 298, 302], nameBelow: true },
  "bottle-caps": { alt: "Four water bottles, one with a crooked cap that isn't closed", defect: "CROOKED CAP", box: [494, 262, 284, 186], nameBelow: true },
} satisfies Record<string, Photo>;

export type DefectPhotoName = keyof typeof PHOTOS;

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** One photo at its full width, with the box and the defect's name on it */
export const DefectPhoto = ({ name }: { name: DefectPhotoName }) => {
  const { alt, defect, box, nameBelow }: Photo = PHOTOS[name];
  const [x, y, w, h] = box;
  return (
    <div className="relative">
      <img src={`/landing/${name}.webp`} alt={alt} width={W} height={H} loading="lazy" decoding="async" className="block h-auto w-full" />
      <div
        aria-hidden="true"
        className="absolute border-2 border-pg-accent"
        style={{ left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) }}
      >
        <span
          className={cn(
            "absolute -left-0.5 whitespace-nowrap bg-pg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold leading-normal text-pg-ink",
            nameBelow ? "top-full" : "bottom-full"
          )}
        >
          {defect}
        </span>
      </div>
    </div>
  );
};

/** Several photos taking turns. All stay mounted, so the next one shows at once. */
export const DefectPhotoStack = ({ names, index }: { names: DefectPhotoName[]; index: number }) => (
  <div className="grid">
    {names.map((name, i) => (
      <div
        key={name}
        aria-hidden={i !== index}
        className={cn("col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none", i !== index && "opacity-0")}
      >
        <DefectPhoto name={name} />
      </div>
    ))}
  </div>
);
