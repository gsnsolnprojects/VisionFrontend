import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KnowMore } from "@/components/learning/KnowMore";
import type { TopicId } from "@/components/learning/topics";
import { cn } from "@/lib/utils";

/** One idea of a lesson: what the teacher says, and what they show while saying it */
export interface Scene {
  title: string;
  /** The concepts on this slide that have a page in the Learning centre */
  more?: TopicId[];
  /** Said in order, a short paragraph each */
  say: React.ReactNode[];
  show: React.ReactNode;
  /** The words on the button that leads on, often the question the next scene answers */
  next?: string;
}

/** What the page gives every lesson */
export interface TellingProps {
  /** Answered before, so every scene is open */
  seenAll: boolean;
  onLast: (last: boolean) => void;
  /** The lesson's question */
  children: React.ReactNode;
}

/**
 * A lesson told like a teacher would: one idea at a time, each with one big picture. `children` (the
 * lesson's question) comes with the last scene, and `onLast` says whether that is the one on screen.
 * The scene is kept in the address (?part=3), so a student who leaves to read more comes back to it.
 */
export const Talk: React.FC<TellingProps & { scenes: Scene[] }> = ({ scenes, seenAll, onLast, children }) => {
  const still = !!useReducedMotion();
  const [params, setParams] = useSearchParams();
  const [at, setAt] = useState(() => {
    const part = Number(params.get("part"));
    return Number.isInteger(part) ? Math.min(Math.max(part, 1), scenes.length) - 1 : 0;
  });
  const [reached, setReached] = useState(seenAll ? scenes.length - 1 : at);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const scene = scenes[at];
  const last = at === scenes.length - 1;

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }, [at, still]);

  useEffect(() => {
    onLast(last);
    return () => onLast(false);
  }, [last, onLast]);

  const go = (i: number) => {
    moved.current = true;
    setAt(i);
    setReached((r) => Math.max(r, i));
    setParams(
      (prev) => {
        prev.set("part", String(i + 1));
        return prev;
      },
      { replace: true }
    );
  };

  return (
    <>
      <div ref={top} className="scroll-mt-24 space-y-5">
        <div className="flex items-center gap-1.5" role="group" aria-label="Parts of this lesson">
          {scenes.map((s, i) => (
            <button
              key={s.title}
              type="button"
              disabled={i > reached}
              onClick={() => go(i)}
              aria-current={i === at ? "step" : undefined}
              aria-label={`Part ${i + 1} of ${scenes.length}: ${s.title}`}
              className="group flex h-6 flex-1 items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className={cn("h-1.5 w-full rounded-full transition-colors", i === at ? "bg-foreground" : i <= reached ? "bg-ring/60 group-hover:bg-ring" : "bg-border")} />
            </button>
          ))}
        </div>
        <motion.div key={at} initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-5">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h3 ref={heading} tabIndex={-1} className="text-xl font-semibold text-foreground outline-none md:text-2xl">
                {scene.title}
              </h3>
              {scene.more && <KnowMore topics={scene.more} />}
            </div>
            <div className="mt-2 space-y-2 leading-relaxed text-muted-foreground md:text-lg md:leading-relaxed">
              {scene.say.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
          {scene.show}
        </motion.div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" className={cn("gap-1.5", at === 0 && "invisible")} onClick={() => go(at - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous
          </Button>
          {!last && (
            <Button size="lg" className="h-auto min-h-11 gap-2 whitespace-normal bg-pg-accent py-2.5 text-pg-ink hover:bg-pg-accent/90" onClick={() => go(at + 1)}>
              {scene.next ?? "Go on"} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {last && children}
    </>
  );
};
