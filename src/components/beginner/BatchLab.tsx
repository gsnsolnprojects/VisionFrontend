import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { Replayable } from "@/components/playground/DatasetTourVisuals";
import { useStages } from "@/components/playground/tourVisualHelpers";
import { cn } from "@/lib/utils";
import { Slide } from "./lessonKit";
import { TONES } from "./zoneTones";

const SIZES = [1, 2, 4, 8, 16, 32];
/** How full the computer's memory gets with each size: an example */
const MEMORY = [6, 10, 18, 34, 62, 100];
const TRAY = 32;

const ZONES = [
  { to: 2, name: "Too small", tone: TONES.few, say: "Each correction follows only a photo or two, so the model jumps about instead of learning steadily." },
  { to: 16, name: "Just right", tone: TONES.right, say: "Enough photos for a steady correction, and they fit in the computer's memory." },
  { to: 32, name: "Too big", tone: TONES.many, say: "The corrections are steady, but there are few of them, and all these photos may not fit in the computer's memory at once." },
];

/** The first groups going into the model, out of a tray of 32 photos */
const Groups: React.FC<{ batch: number }> = ({ batch }) => {
  const still = !!useReducedMotion();
  const rounds = Math.min(4, TRAY / batch);
  // How many groups have gone in
  const done = useStages(Array.from({ length: rounds }, (_, k) => 0.8 + k * 1.3), still);
  return (
    <div className="overflow-hidden rounded-lg border border-pg-line bg-black/30 p-3 pt-11">
      <div className="flex items-center gap-4">
        <div className="grid flex-1 grid-cols-8 gap-1 sm:gap-1.5" aria-hidden="true">
          {Array.from({ length: TRAY }, (_, i) => {
            const group = Math.floor(i / batch);
            const gone = group < done;
            return (
              <motion.span
                key={i}
                className={cn("h-6 rounded border sm:h-8", group === done && done < rounds ? "border-pg-accent bg-pg-accent/50" : "border-white/15 bg-white/10")}
                initial={false}
                animate={gone ? { x: 90, opacity: 0 } : { x: 0, opacity: 1 }}
                transition={{ duration: still ? 0 : 0.5 }}
              />
            );
          })}
        </div>
        <div className="relative flex h-24 w-20 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-pg-accent bg-pg-ink sm:w-24" aria-hidden="true">
          <GraduationCap className="h-6 w-6 text-pg-accent" />
          <span className="text-xs font-semibold text-pg-text">Model</span>
          <AnimatePresence>
            {done > 0 && (
              <motion.span
                key={done}
                className="absolute -bottom-2.5 whitespace-nowrap rounded-full bg-pg-accent px-2 py-0.5 text-[11px] font-bold text-pg-ink"
                initial={{ scale: still ? 1 : 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: still ? 0 : 0.25 }}
              >
                adjusts ✓
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-5 text-sm text-pg-muted">
        <strong className="tabular-nums text-pg-text">{done * batch}</strong> {done * batch === 1 ? "photo" : "photos"} seen, corrected itself{" "}
        <strong className="tabular-nums text-pg-text">{done}</strong> {done === 1 ? "time" : "times"}
      </p>
    </div>
  );
};

/** One slider sets how many photos go into the model together */
export const BatchLab: React.FC<{ photos: number }> = ({ photos }) => {
  const [i, setI] = useState(3);
  const batch = SIZES[i];
  const zone = ZONES.find((z) => batch <= z.to)!;
  const corrections = Math.ceil(photos / batch);
  return (
    <div className="grid gap-5 md:grid-cols-2 md:items-center">
      <div className="space-y-4">
        <Replayable label={`Photos going into the model ${batch} at a time. It corrects itself after each group.`}>
          {() => <Groups key={batch} batch={batch} />}
        </Replayable>
        <div>
          <p className="flex justify-between gap-3 text-sm">
            <span className="text-pg-muted">Computer memory needed</span>
            <span className="font-semibold">{MEMORY[i] === 100 ? "Full" : `${MEMORY[i]}%`}</span>
          </p>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div className={cn("h-full rounded-full transition-all duration-300 motion-reduce:transition-none", zone.tone.bar)} style={{ width: `${MEMORY[i]}%` }} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Slide label="Photos in a batch" min={0} max={SIZES.length - 1} value={i} shown={String(batch)} onChange={setI} />
        <div className="grid grid-cols-3 gap-1" aria-hidden="true">
          {ZONES.map((z) => (
            <span key={z.name} className={cn("rounded-md py-1 text-center text-xs font-semibold transition-colors sm:text-sm", z === zone ? z.tone.tab : "bg-white/5 text-pg-muted")}>
              {z.name}
            </span>
          ))}
        </div>
        <p className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
          <span className="block text-sm text-pg-muted">{batch === 1 ? `${photos} photos, one at a time:` : `${photos} photos in groups of ${batch}:`}</span>
          <span className="block">
            the model corrects itself <strong className="text-xl tabular-nums text-pg-accent">{corrections.toLocaleString("en-IN")} {corrections === 1 ? "time" : "times"}</strong> in one epoch
          </span>
        </p>
        <p role="status" className="min-h-[5rem] text-sm sm:min-h-[4rem]">
          <strong>{zone.name}.</strong> {zone.say}
        </p>
        <p className="text-xs text-pg-muted">This is an example. How much fits depends on the computer.</p>
      </div>
    </div>
  );
};
