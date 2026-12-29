import React, { useRef, useState } from "react";
import { AlertTriangle, Camera, Check, Cpu, Hand, Play, Turtle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, Slide, WithPhotos } from "./lessonKit";
import { LineVideo } from "./LineVideo";
import { Kinds } from "./ProblemStep";
import { pictureOf, type Product } from "./products";
import { capital, type SampleStory } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 1: the story of a factory, from its problem to a machine that can see */

const Numbers: React.FC<{ product: Product }> = ({ product }) => {
  const { min, max, step, start } = product.perMinute;
  const [perMinute, setPerMinute] = useState(start);
  const n = (v: number) => Math.round(v).toLocaleString("en-IN");
  const perDay = perMinute * 60 * 24;
  return (
    <Board className="space-y-5">
      <Slide label={`${capital(product.many)} made every minute`} min={min} max={max} step={step} value={perMinute} shown={n(perMinute)} onChange={setPerMinute} />
      <dl className="grid gap-3 text-center sm:grid-cols-3">
        {[
          { value: n(perDay), text: `${product.many} in a day` },
          { value: `1 in ${n(product.oneIn)}`, text: "comes out wrong, let's say" },
          { value: n(perDay / product.oneIn), text: `bad ${product.many}, every single day`, bad: true },
        ].map(({ value, text, bad }) => (
          <div key={text} className={cn("flex flex-col-reverse justify-end rounded-xl border p-4", bad ? "border-[#ef4444] bg-[#ef4444]/10" : "border-pg-line bg-pg-ink2")}>
            <dt className="mt-1 text-sm text-pg-muted">{text}</dt>
            <dd className={cn("text-2xl font-bold tabular-nums sm:text-3xl", bad ? "text-[#fca5a5]" : "text-pg-accent")}>{value}</dd>
          </div>
        ))}
      </dl>
    </Board>
  );
};

const WhatGoesWrong: React.FC<{ product: Product }> = ({ product }) => {
  const [open, setOpen] = useState<string[]>([]);
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <li className="overflow-hidden rounded-2xl border-2 border-success bg-card">
        <img src={pictureOf(product, "good")} alt={product.good.alt} className="aspect-square w-full object-cover" />
        <div className="p-3.5">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <Check className="h-4 w-4 text-success" aria-hidden="true" /> A good {product.one}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{product.good.text}</p>
        </div>
      </li>
      {product.defects.map((b) => {
        const shown = open.includes(b.id);
        return (
          <li key={b.id}>
            <button
              type="button"
              aria-expanded={shown}
              onClick={() => setOpen((prev) => (shown ? prev : [...prev, b.id]))}
              className={cn(
                "flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 bg-card text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                shown ? "border-destructive/60" : "hover:border-ring"
              )}
            >
              <img src={pictureOf(product, b.id)} alt={shown ? b.name : `A ${product.one} with something wrong`} className="aspect-square w-full object-cover" />
              <span className="block p-3.5">
                {shown ? (
                  <>
                    <span className="flex items-center gap-1.5 font-semibold text-foreground">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" /> {b.name}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{b.how}</span>
                    <span className="mt-1.5 block text-sm text-foreground">{b.then}</span>
                  </>
                ) : (
                  <span className="font-semibold text-foreground">
                    What&apos;s wrong here? <span className="block text-sm font-normal text-muted-foreground">Look, then tap</span>
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const BAD_ONES = 3;

/** Twelve parts go past at factory speed. The student counts the bad ones, then sees them slowly. */
const SpotThem: React.FC<{ product: Product }> = ({ product }) => {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"ready" | "running" | "asked" | "answered">("ready");
  const [guess, setGuess] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const run = (speed: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.playbackRate = speed;
    v.play().catch(() => undefined);
  };
  if (failed) return <Board className="text-sm text-pg-muted">The video couldn&apos;t be loaded. Check your internet and open this page again, or go on without it.</Board>;
  return (
    <Board className="space-y-4">
      <div className="relative overflow-hidden rounded-xl">
        <video
          ref={video}
          src={`/playground/beginner/${product.key}-spot.mp4`}
          width={1280}
          height={600}
          muted
          playsInline
          preload="auto"
          role="img"
          aria-label={`Twelve ${product.many} passing on a belt`}
          className="block h-auto w-full"
          onError={() => setFailed(true)}
          onEnded={() => setState((s) => (s === "running" ? "asked" : s))}
        />
        {(state === "ready" || state === "asked") && <div className="absolute inset-0 bg-pg-ink/80" aria-hidden="true" />}
        {state === "ready" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Button
              size="lg"
              className="gap-2 bg-pg-accent text-pg-ink hover:bg-pg-accent/90"
              onClick={() => {
                setState("running");
                run(4);
              }}
            >
              <Play className="h-5 w-5" aria-hidden="true" /> Start the line
            </Button>
          </div>
        )}
      </div>
      <div role="status" className="min-h-[6rem]">
        {state === "ready" && <p className="md:text-lg">You are the inspector now. Twelve {product.many} will pass. Count the bad ones. You only get one look.</p>}
        {state === "running" && <p className="md:text-lg">Watch closely…</p>}
        {state === "asked" && (
          <>
            <p className="font-semibold md:text-lg">How many bad {product.many} did you see?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setGuess(n);
                    setState("answered");
                    run(1);
                  }}
                  className="h-11 w-11 rounded-lg border border-pg-line text-base font-semibold hover:border-pg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        )}
        {state === "answered" && (
          <>
            <p className="font-semibold md:text-lg">
              {guess === BAD_ONES ? "Three, exactly right. Good eyes!" : `You said ${guess}. There were three.`} Here they are again, slowly.
            </p>
            <p className="mt-1 text-sm text-pg-muted md:text-base">
              That was twelve {product.many}, and you were wide awake. Now do it for eight hours, on several lines, without blinking. Nobody can, however hard they try.
            </p>
            <button type="button" onClick={() => run(1)} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-pg-line px-3 py-1.5 text-sm hover:border-pg-accent">
              <Turtle className="h-4 w-4" aria-hidden="true" /> Show me slowly again
            </button>
          </>
        )}
      </div>
    </Board>
  );
};

const PARTS = [
  { Icon: Camera, name: "The eye", text: (one: string) => `A camera takes a photo of every ${one}.` },
  { Icon: Cpu, name: "The brain", text: () => "A computer looks at the photo and decides: good or bad." },
  { Icon: Hand, name: "The hand", text: (one: string) => `An arm pushes the bad ${one} off the line.` },
];

const VisionLine: React.FC<{ product: Product }> = ({ product }) => (
  <div className="space-y-3">
    <LineVideo name={`line-${product.line}`} alt={product.caught.alt} speed={0.8} />
    <ul className="grid gap-3 sm:grid-cols-3">
      {PARTS.map(({ Icon, name, text }) => (
        <li key={name} className="flex gap-3 rounded-xl border bg-card p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-semibold text-foreground">{name}</span>
            <span className="block text-sm text-muted-foreground">{text(product.one)}</span>
          </span>
        </li>
      ))}
    </ul>
  </div>
);

/** Two of GSN's own photos: the same bottle on the same dark chair */
const REAL = [
  { photo: "real-cap", good: true, alt: "A real bottle with its cap on", text: "Cap on: let it pass" },
  { photo: "real-nocap", good: false, alt: "The same bottle without its cap", text: "No cap: take it out" },
];

const TwoBottles: React.FC = () => (
  <ul className="grid max-w-3xl grid-cols-2 gap-3 sm:gap-4">
    {REAL.map((r) => (
      <li key={r.photo} className={cn("overflow-hidden rounded-2xl border-2 bg-card", r.good ? "border-success" : "border-destructive/60")}>
        <img src={`/playground/beginner/${r.photo}.jpg`} alt={r.alt} className="aspect-square w-full object-cover" />
        <p className="flex items-center gap-2 p-3.5 font-semibold text-foreground">
          {r.good ? <Check className="h-5 w-5 text-success" aria-hidden="true" /> : <AlertTriangle className="h-5 w-5 text-destructive" aria-hidden="true" />}
          {r.text}
        </p>
      </li>
    ))}
  </ul>
);

/** The sample's real photos: what the student works with from here on */
const OurJob: React.FC<{ product: Product; photos: LessonPhotos | null; story: SampleStory }> = ({ product, photos, story }) =>
  product.key === "bottle" ? <TwoBottles /> : <WithPhotos photos={photos}>{(p) => <Kinds photos={p} story={story} />}</WithPhotos>;

export const ProductProblem: React.FC<TellingProps & { product: Product; photos: LessonPhotos | null; story: SampleStory }> = ({ product, photos, story, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: product.welcome.title,
      say: product.welcome.say,
      show: <LineVideo name={`${product.key}-floor`} alt={product.welcome.alt} speed={1.2} />,
      next: "Do the machines ever get it wrong?",
    },
    {
      title: "Even good machines make mistakes",
      more: ["machine-vision"],
      say: [
        "They do. Not often, but no machine is perfect every single time.",
        `Let's say only one ${product.one} in ${product.oneIn === 1000 ? "a thousand" : "two hundred"} goes wrong. That sounds like very little. Now look at what it means when you make this many.`,
      ],
      show: <Numbers product={product} />,
      next: `What can go wrong with a ${product.one}?`,
    },
    {
      title: "Meet the defects",
      more: ["machine-vision"],
      say: [`Here is one good ${product.one} and three bad ones. We call a fault like this a defect. Look at each ${product.one} first and find the defect yourself, then tap it.`],
      show: <WhatGoesWrong product={product} />,
      next: "Can't someone just stand there and check?",
    },
    {
      title: "Could you catch them all?",
      say: ["That's how it was done for a long time: a person sat beside the line and watched. Let's see how that feels."],
      show: <SpotThem product={product} />,
      next: "Then how do factories do it?",
    },
    {
      title: "A machine that can see",
      more: ["machine-vision", "inspection-line"],
      say: [
        "They give the job to a machine that never blinks. It's called an automated vision system, and it has three parts: an eye, a brain and a hand.",
        `${product.caught.say} The camera sees it, the computer decides, and the arm takes it out. On a real line, all of that takes less than a second.`,
      ],
      show: <VisionLine product={product} />,
      next: `But how does it know what a bad ${product.one} is?`,
    },
    {
      title: "Somebody has to teach it",
      more: ["supervised-learning"],
      say: [`A new computer has no idea what a ${product.one} is. Someone has to teach it, and by the end of this journey that someone is you.`, product.ours],
      show: <OurJob product={product} photos={photos} story={story} />,
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
