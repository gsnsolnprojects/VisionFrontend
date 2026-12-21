import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";

/** Six manufacturing industries. Tapping a card shows what the camera finds there. */

/** A tagged area, in percent of the photo */
interface Mark {
  left: number;
  top: number;
  width: number;
  height: number;
  label: string;
  /** The tag goes under the box, where tags above would run into each other */
  below?: boolean;
}

const PLACES: { name: string; image: string; alt: string; finds: string; marks: Mark[] }[] = [
  {
    name: "Food and drinks",
    image: "/playground/intro/place-factory.jpg",
    alt: "A clear plastic bottle standing on a dark table",
    finds: "Finds the bottle that has no cap.",
    marks: [
      { left: 43.4, top: 11.3, width: 16.7, height: 19.4, label: "No cap" },
    ],
  },
  {
    name: "Pharma",
    image: "/playground/intro/place-medicine.jpg",
    alt: "A green tablet strip with ten pockets",
    finds: "Finds the empty pockets in a tablet strip.",
    marks: [
      { left: 71.7, top: 30.7, width: 11.9, height: 19.1, label: "Empty" },
      { left: 70.6, top: 56.4, width: 12.2, height: 17.3, label: "Empty" },
    ],
  },
  {
    name: "Electronics",
    image: "/playground/intro/place-electronics.jpg",
    alt: "A close view of the copper lines on a green circuit board",
    finds: "Finds a broken line on a circuit board.",
    marks: [
      { left: 45.5, top: 41.2, width: 9.0, height: 17.5, label: "Broken line" },
    ],
  },
  {
    name: "Automotive",
    image: "/playground/intro/place-automotive.jpg",
    alt: "A metal gear with one tooth lying apart from it",
    finds: "Finds the gear with a broken tooth.",
    marks: [
      { left: 40.0, top: 36.1, width: 28.0, height: 27.7, label: "Broken tooth" },
    ],
  },
  {
    name: "Metal and steel",
    image: "/playground/intro/place-steel.jpg",
    alt: "A steel nail with a crushed head",
    finds: "Finds the nail with a damaged head.",
    marks: [
      { left: 57.8, top: 5.0, width: 14.6, height: 23.8, label: "Bad head", below: true },
    ],
  },
  {
    name: "Textiles and leather",
    image: "/playground/intro/place-leather.jpg",
    alt: "Brown leather with a cut in it",
    finds: "Finds a cut in the leather.",
    marks: [
      { left: 34.2, top: 27.2, width: 31.6, height: 45.6, label: "Cut" },
    ],
  },
];

/** Fixed yellow with a dark edge, so the tags show on every photo and in every colour theme */
const MarkBox: React.FC<{ mark: Mark; delay: number }> = ({ mark, delay }) => {
  const still = useReducedMotion();
  return (
    <motion.span
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.2 }}
      className="absolute rounded-sm border-2 border-[#ffd60a] shadow-[0_0_0_1px_#141414]"
      style={{ left: `${mark.left}%`, top: `${mark.top}%`, width: `${mark.width}%`, height: `${mark.height}%` }}
    >
      <span
        className={cn(
          "absolute whitespace-nowrap bg-[#ffd60a] px-1 text-[11px] font-bold leading-4 text-[#141414]",
          // Above the box, unless it would leave the photo
          mark.below && mark.top + mark.height < 90 ? "top-full" : mark.top > 9 ? "bottom-full" : "-top-0.5",
          mark.left + mark.width > 97 && mark.left > 50 ? "-right-0.5" : "-left-0.5"
        )}
      >
        {mark.label}
      </span>
    </motion.span>
  );
};

const PhotoWithMarks: React.FC<{ place: (typeof PLACES)[number]; on: boolean; className?: string }> = ({ place, on, className }) => (
  <span className={cn("relative block aspect-[16/10] w-full overflow-hidden bg-pg-ink", className)}>
    <img src={place.image} alt={place.alt} width={960} height={600} className="h-full w-full object-cover" />
    {on && (
      <span className="absolute inset-0" aria-hidden="true">
        {place.marks.map((mark, i) => (
          <MarkBox key={`${mark.left}-${mark.top}`} mark={mark} delay={i * 0.08} />
        ))}
      </span>
    )}
  </span>
);

/** One industry's photo with its tags, as a small picture */
export const PlacePhoto: React.FC<{ name: string; className?: string }> = ({ name, className }) => (
  <PhotoWithMarks place={PLACES.find((p) => p.name === name) ?? PLACES[0]} on className={className} />
);

export const WhereUsed: React.FC = () => {
  const [seen, setSeen] = useState<Set<string>>(new Set());
  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PLACES.map((place) => {
          const on = seen.has(place.name);
          return (
            <li key={place.name}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSeen((prev) => new Set(prev).add(place.name))}
                className={cn(
                  "flex h-full w-full flex-col overflow-hidden rounded-xl border bg-card text-left transition-colors hover:border-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on && "border-ring"
                )}
              >
                <PhotoWithMarks place={place} on={on} />
                <span className="block p-4">
                  <span className="block font-semibold text-foreground">{place.name}</span>
                  <span className="mt-1 flex min-h-10 items-start gap-1.5 text-sm text-muted-foreground">
                    {on ? (
                      place.finds
                    ) : (
                      <span className="flex items-start gap-1.5 font-semibold text-foreground motion-safe:animate-pulse">
                        <ScanSearch className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        Tap to see what the camera finds
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground" role="status">
        {seen.size === PLACES.length
          ? "Different industries, same idea: a camera takes a photo, and AI answers a question about it."
          : `${seen.size} of ${PLACES.length} opened`}
      </p>
    </div>
  );
};
