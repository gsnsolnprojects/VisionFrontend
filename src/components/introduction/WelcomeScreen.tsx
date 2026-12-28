import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MODEL_TYPES } from "./modelTypes";
import { ScannedPack } from "./PackPhoto";
import { PlacePhoto } from "./WhereUsed";

/** The first screen: what this is about, what the student will do here, and where it leads */

const picture = "h-28 w-full overflow-hidden bg-pg-ink3";

const STEPS: { title: string; text: string; picture: React.ReactNode }[] = [
  {
    title: "Try",
    text: "Check products yourself, like a factory inspector.",
    picture: <img src="/playground/intro/line-bad-1.jpg" alt="" className="h-full w-full object-cover" />,
  },
  {
    title: "See",
    text: "Find out where cameras with AI are used.",
    picture: <PlacePhoto name="Electronics" className="aspect-auto h-full" />,
  },
  {
    title: "Meet",
    text: "Get to know the four main types of AI model, and how each one works.",
    picture: (
      <span className="grid h-full grid-cols-4 items-center justify-items-center px-3">
        {MODEL_TYPES.map(({ id, Icon }) => (
          <span key={id} className="flex h-10 w-10 items-center justify-center rounded-lg bg-pg-accent text-pg-ink">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        ))}
      </span>
    ),
  },
  {
    title: "Choose",
    text: "Pick the right type of AI for a real job.",
    picture: <img src="/playground/quiz-pcb-short.jpg" alt="" className="h-full w-full object-cover" />,
  },
];

export const WelcomeScreen: React.FC<{ onNext: () => void; headingRef: React.Ref<HTMLHeadingElement> }> = ({ onNext, headingRef }) => {
  const still = useReducedMotion();
  return (
    <section className="overflow-hidden rounded-2xl border border-pg-line bg-pg-ink text-pg-text" aria-labelledby="intro-welcome">
      <div className="grid items-center gap-6 p-6 md:p-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div>
          <h1
            id="intro-welcome"
            ref={headingRef}
            tabIndex={-1}
            className="text-3xl font-bold leading-[1.1] tracking-tight outline-none sm:text-4xl"
          >
            See how AI learns to <span className="text-pg-accent">spot defects</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-pg-muted md:text-base">
            Medicine strips, bottles, circuit boards: they all have to be checked before they reach you. Today, many factories use
            cameras and AI to do it. Here, you&apos;ll learn how that works, and then build your own AI model.
          </p>
          <Button className="mt-6 gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90" onClick={onNext}>
            Let&apos;s begin <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <figure className="mx-auto w-full max-w-sm lg:max-w-none">
          <ScannedPack />
          <figcaption className="mt-2 text-xs text-pg-muted">AI checking a medicine strip for missing tablets</figcaption>
        </figure>
      </div>

      <div className="border-t border-pg-line p-6 md:px-8">
        <h2 className="font-semibold">What you&apos;ll do in this introduction</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              initial={still ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.3 }}
              className="overflow-hidden rounded-xl border border-pg-line"
            >
              <div className={picture} aria-hidden="true">
                {step.picture}
              </div>
              <div className="p-4">
                <p className="font-semibold">
                  <span className="text-pg-accent">{i + 1}.</span> {step.title}
                </p>
                <p className="mt-1 text-sm text-pg-muted">{step.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-pg-muted">
          <span className="font-semibold text-pg-text">After this:</span> Beginner explains every step, Moderate lets you practise
          on real photos, and in Advanced you build your own AI model.
        </p>
      </div>
    </section>
  );
};
