import React, { useState } from "react";
import { ArrowRight, BarChart3, BrainCircuit, Check, Images, RotateCcw, SlidersHorizontal, UserRound, Cpu, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Board } from "./lessonKit";
import { JOURNEY } from "./steps";
import { Talk, type Scene, type TellingProps } from "./Talk";
import type { SampleStory } from "./stories";

/** Lesson 2: the whole of machine vision training in one picture, before any part of it is explained */

const WAYS = [
  { person: "You show them good ones and bad ones", machine: "We show it photos of good ones and bad ones" },
  { person: "You say what is wrong with each bad one", machine: "We mark what is wrong in each photo" },
  { person: "They practise, and you correct them", machine: "It practises, and corrects itself" },
  { person: "You test them before they work alone", machine: "We test it before it works alone" },
];

const SameWay: React.FC = () => (
  <Board>
    <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:gap-x-5">
      <p className="flex items-center gap-2 pb-1 font-semibold">
        <UserRound className="h-5 w-5 shrink-0 text-pg-accent" aria-hidden="true" /> A new worker
      </p>
      <p className="flex items-center gap-2 pb-1 font-semibold">
        <Cpu className="h-5 w-5 shrink-0 text-pg-accent" aria-hidden="true" /> A machine
      </p>
      {WAYS.map((w, i) => (
        <React.Fragment key={w.person}>
          <p className="rounded-xl border border-pg-line bg-pg-ink2 p-3 text-sm md:p-4 md:text-base">
            <span className="mr-1.5 font-semibold text-pg-accent">{i + 1}.</span>
            {w.person}
          </p>
          <p className="rounded-xl border border-pg-accent/50 bg-pg-accent/10 p-3 text-sm md:p-4 md:text-base">
            <span className="mr-1.5 font-semibold text-pg-accent">{i + 1}.</span>
            {w.machine}
          </p>
        </React.Fragment>
      ))}
    </div>
  </Board>
);

const NEEDS = (story: SampleStory): { Icon: LucideIcon; name: string; like: string; text: string }[] => [
  { Icon: Images, name: "Images", like: "The textbook", text: `Many photos of ${story.parts}, good and bad. This is what the machine learns from.` },
  { Icon: BrainCircuit, name: "A pre-trained model", like: "The student", text: "The brain we teach. It has already learned to see from a huge number of everyday photos, and we download it from the internet." },
  { Icon: SlidersHorizontal, name: "Parameters", like: "The study plan", text: "The settings we choose for the training, like how many times it goes through the photos." },
  { Icon: BarChart3, name: "Metrics", like: "The marks", text: "Scores that tell us how well it learned: how many defects it finds, and how often it is wrong." },
];

const FourThings: React.FC<{ story: SampleStory }> = ({ story }) => {
  const [open, setOpen] = useState(0);
  const needs = NEEDS(story);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {needs.map(({ Icon, name, like, text }, i) => {
        const shown = i <= open;
        return (
          <li key={name}>
            <button
              type="button"
              disabled={i > open + 1}
              aria-expanded={shown}
              onClick={() => setOpen((o) => Math.max(o, i))}
              className={cn(
                "flex h-full w-full flex-col rounded-2xl border bg-card p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                shown ? "border-ring" : i === open + 1 ? "border-dashed border-ring hover:bg-secondary/50" : "border-dashed opacity-60"
              )}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pg-ink text-pg-accent">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="mt-3 font-semibold text-foreground">
                {i + 1}. {name}
              </span>
              {shown ? (
                <>
                  <span className="text-sm font-medium text-muted-foreground">{like}</span>
                  <span className="mt-1.5 text-sm text-muted-foreground">{text}</span>
                </>
              ) : (
                <span className="text-sm text-muted-foreground">{i === open + 1 ? "Tap to open" : " "}</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const KNOWS = ["Edges and lines", "Colours and light", "Round, flat, shiny", "Everyday things"];

const HeadStart: React.FC<{ story: SampleStory }> = ({ story }) => (
  <Board className="grid gap-4 md:grid-cols-2">
    {[
      { title: "A model that starts from nothing", known: false, end: "Has to learn everything. That takes a huge number of photos and a very long time." },
      { title: "A pre-trained model", known: true, end: `Only has to learn about ${story.parts}. A few hundred good photos can already be enough.` },
    ].map((m) => (
      <div key={m.title} className={cn("rounded-xl border p-4", m.known ? "border-pg-accent bg-pg-accent/10" : "border-pg-line bg-pg-ink2")}>
        <p className="font-semibold md:text-lg">{m.title}</p>
        <ul className="mt-3 space-y-2">
          {[...KNOWS, `Good and bad ${story.parts}`].map((k, i) => {
            const has = m.known && i < KNOWS.length;
            return (
              <li key={k} className={cn("flex items-center gap-2.5 text-sm md:text-base", !has && "text-pg-muted")}>
                <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", has ? "border-pg-accent bg-pg-accent text-pg-ink" : "border-dashed border-pg-muted")}>
                  {has && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
                {k}
                <span className="ml-auto text-xs">{has ? "Knows it" : "Must learn"}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 border-t border-pg-line pt-3 text-sm md:text-base">{m.end}</p>
      </div>
    ))}
  </Board>
);

const Journey: React.FC = () => (
  <Board className="space-y-4">
    <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
      {JOURNEY.map(({ Icon, name, text }, i) => (
        <React.Fragment key={name}>
          {i > 0 && (
            <li aria-hidden="true" className="flex items-center justify-center text-pg-accent">
              <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" />
            </li>
          )}
          <li className={cn("flex flex-1 items-center gap-3 rounded-xl border p-3.5 lg:flex-col lg:items-start", i === 0 ? "border-pg-accent bg-pg-accent/10" : "border-pg-line bg-pg-ink2")}>
            <Icon className="h-6 w-6 shrink-0 text-pg-accent" aria-hidden="true" />
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="block text-sm text-pg-muted">{text}</span>
              {i === 0 && <span className="mt-1.5 inline-block rounded-full bg-pg-accent px-2 py-0.5 text-xs font-semibold text-pg-ink">Next lesson</span>}
            </span>
          </li>
        </React.Fragment>
      ))}
    </ol>
    <p className="flex items-start gap-2.5 text-sm text-pg-muted md:text-base">
      <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-pg-accent" aria-hidden="true" />
      Not good enough yet? Then we go back, add better images or change the parameters, and train again. Everyone does this, the experts too.
    </p>
  </Board>
);

export const MachineStep: React.FC<TellingProps & { story: SampleStory }> = ({ story, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "How would you teach a new worker?",
      more: ["supervised-learning"],
      say: [
        `Imagine someone starts at the factory today and has never checked ${story.parts} before. What would you do? You'd show them, correct them and test them.`,
        "Teaching a machine works almost the same way. When a machine learns to understand what a camera sees, we call it machine vision.",
      ],
      show: <SameWay />,
      next: "What do we need for that?",
    },
    {
      title: "Four things we need",
      more: ["dataset", "neural-networks", "training-settings", "precision-recall"],
      say: ["To teach the machine we need four things. The names may sound new, but you know every one of them from school. Open them one by one."],
      show: <FourThings story={story} />,
      next: "Why does the model come pre-trained?",
    },
    {
      title: "Why start with a pre-trained model?",
      more: ["pre-trained-models"],
      say: [
        "Think of a student who can already read. You don't have to teach them the alphabet again. You can go straight to your subject.",
        `A pre-trained model is like that. It can already see. We only teach it our subject, which is ${story.parts}.`,
      ],
      show: <HeadStart story={story} />,
      next: "Show me the whole journey",
    },
    {
      title: "The whole journey",
      more: ["training", "inspection-line"],
      say: ["So this is how a machine is taught, from the first photo to the factory line. Each of the next lessons explains one part of this picture.", "It all begins with images, so that's where we go next."],
      show: <Journey />,
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
