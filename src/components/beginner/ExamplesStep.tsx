import React, { useState } from "react";
import { Check, HelpCircle, ListChecks, Images, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Box } from "@/components/playground/LabelledThumbnail";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, CloseUp, Remember, roomFor, TryIt, WithPhotos } from "./lessonKit";
import { pictureOf, type Product } from "./products";
import type { SampleStory } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 3: why a computer needs photos at all, and what a dataset is */

/** The student tells the machine what each picture shows, one after the other */
const TellTheMachine: React.FC<{ product: Product }> = ({ product }) => {
  const kinds = [{ id: "good", name: `Good ${product.one}` }, ...product.defects];
  // Not in the order of the buttons
  const order = [kinds[0], kinds[1], kinds[3], kinds[2]];
  const [told, setTold] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const now = order[told.length];
  return (
    <Board className="grid gap-5 md:grid-cols-[minmax(0,18rem)_1fr] md:items-center">
      {now ? (
        <img src={pictureOf(product, now.id)} alt={`Picture ${told.length + 1} of ${order.length}`} className="aspect-square w-full rounded-xl border border-pg-line object-cover" />
      ) : (
        <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-pg-accent bg-pg-accent/10 p-6 text-center">
          <Images className="h-10 w-10 text-pg-accent" aria-hidden="true" />
          <p className="text-lg font-semibold">Your first dataset: four images, and what each one shows</p>
        </div>
      )}
      <div className="space-y-4">
        {now ? (
          <>
            <TryIt>You are the teacher. Tell the machine what this image shows.</TryIt>
            <div className="flex flex-wrap gap-2">
              {kinds.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    if (k.id !== now.id) return setWrong(k.name);
                    setWrong(null);
                    setTold((prev) => [...prev, k.id]);
                  }}
                  className="min-h-10 rounded-lg border border-pg-line px-3.5 py-2 text-sm font-medium transition-colors hover:border-pg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent md:text-base"
                >
                  {k.name}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="md:text-lg">
            That&apos;s all teaching is. The machine now has one example of each. One is not enough, though: it needs many more before it can recognise a new {product.one} by itself.
          </p>
        )}
        <p role="status" className="min-h-6 text-sm text-pg-muted">
          {wrong
            ? `Look again. If you say “${wrong.toLowerCase()}” here, the machine believes you and learns it wrong.`
            : told.length > 0 && now
              ? "Noted. Here is the next one."
              : ""}
        </p>
        <ul className="grid grid-cols-4 gap-2" aria-label="What the machine has been told">
          {order.map((k, i) => (
            <li key={k.id} className="text-center">
              {i < told.length ? (
                <img src={pictureOf(product, k.id)} alt="" className="aspect-square w-full rounded-lg border border-pg-accent object-cover" />
              ) : (
                <span className="block aspect-square w-full rounded-lg border border-dashed border-pg-line" />
              )}
              <span className="mt-1 block text-xs text-pg-muted">{i < told.length ? k.name : ""}</span>
            </li>
          ))}
        </ul>
      </div>
    </Board>
  );
};

const SHOWN = 6;

/** The defect with the most photos, and those photos */
const oneDefect = (photos: LessonPhotos) => {
  const defects = photos.kinds.filter((k) => !k.good);
  const of = (c: number) => photos.examples.filter((e) => e.box.c === c);
  const kind = [...(defects.length ? defects : photos.kinds)].sort((a, b) => of(b.c).length - of(a.c).length)[0];
  return { name: kind.name, examples: of(kind.c).slice(0, SHOWN) };
};

/** The same defect over and over, one photo at a time, until it's clear that no single rule fits */
const NeverTheSame: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const { name, examples } = oneDefect(photos);
  const [open, setOpen] = useState(1);
  const all = open >= examples.length;
  return (
    <Board className="space-y-4">
      <TryIt>
        Look at the first photo and think of a rule that describes {name.toLowerCase() === "defect" ? "this defect" : `“${name.toLowerCase()}”`}. Then open the next ones.
      </TryIt>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {examples.map((e, i) => (
          <li key={e.fileId} className="overflow-hidden rounded-xl border border-pg-line">
            {i < open ? (
              <CloseUp datasetId={photos.datasetId} fileId={e.fileId} box={e.box} times={roomFor(e.box)} alt={`${name}, photo ${i + 1}`}>
                {({ W, H, line }) => <rect x={e.box.x * W} y={e.box.y * H} width={e.box.w * W} height={e.box.h * H} fill="none" stroke="#ef4444" strokeWidth={line * 1.2} />}
              </CloseUp>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-pg-ink2 text-pg-muted">
                <HelpCircle className="h-7 w-7" aria-label={`Photo ${i + 1}, not opened yet`} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        {!all && (
          <Button onClick={() => setOpen((n) => n + 1)} className="bg-pg-accent text-pg-ink hover:bg-pg-accent/90">
            Open the next photo
          </Button>
        )}
        <p role="status" className="text-sm md:text-base">
          {all
            ? "The same defect every time, and no two look the same. The place, size, angle and light keep changing, so one rule can't cover them all."
            : open === 1
              ? "One photo. A rule seems easy."
              : `${open} photos. Does your rule still fit every one?`}
        </p>
      </div>
    </Board>
  );
};

const TWO_WAYS = [
  { Icon: ListChecks, title: "Tell it a rule", text: "Works for simple things, like “the box must weigh 500 grams”. It fails when every defect looks different.", good: false },
  { Icon: Images, title: "Show it examples", text: "Give it many photos and say which ones have the defect. It works out for itself what they have in common.", good: true },
];

const TwoWays: React.FC = () => (
  <ul className="grid gap-4 sm:grid-cols-2">
    {TWO_WAYS.map(({ Icon, title, text, good }) => (
      <li key={title} className={cn("rounded-xl border bg-card p-4", good && "border-success bg-success/5")}>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 flex items-center gap-1.5 font-semibold text-foreground">
          {title}
          {good && <Check className="h-4 w-4 text-success" aria-label="This is how a model learns" />}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ul>
);

type Example = { fileId: string; box: Box };

/** The student fills a dataset, and sees which photos from the line it now covers */
const BuildDataset: React.FC<{ photos: LessonPhotos; story: SampleStory }> = ({ photos, story }) => {
  const [added, setAdded] = useState<string[]>([]);
  const { examples } = oneDefect(photos);
  const good = photos.kinds.find((k) => k.good);
  const at = (i: number) => examples[i % examples.length];
  const groups: { id: string; add: string; meets: string; example?: Example; dark?: boolean }[] = [
    { id: "defect", add: "A few photos of the defect", meets: "A defect much like the ones in your photos", example: at(0) },
    { id: "varied", add: "The defect in other places and sizes", meets: "A defect in another place or size", example: at(1) },
    { id: "light", add: "Photos in other light", meets: "A defect when the light is weaker", example: at(2), dark: true },
    { id: "good", add: `Photos of a good ${story.part}`, meets: `A good ${story.part}, which must not raise an alarm`, example: good },
  ];
  const covered = groups.filter((g) => added.includes(g.id)).length;
  return (
    <Board className="space-y-5">
      <TryIt>Fill your dataset, and see what the model is ready to meet on the line.</TryIt>
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold">Your dataset</p>
          <ul className="mt-2 space-y-2">
            {groups.map((g) => {
              const on = added.includes(g.id);
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setAdded((prev) => (on ? prev.filter((x) => x !== g.id) : [...prev, g.id]))}
                    className={cn(
                      "flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent",
                      on ? "border-pg-accent bg-pg-accent/10" : "border-pg-line hover:border-pg-accent"
                    )}
                  >
                    <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border", on ? "border-pg-accent bg-pg-accent text-pg-ink" : "border-pg-line text-pg-muted")}>
                      {on ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    </span>
                    {g.add}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">What the line sends</p>
          <ul className="mt-2 space-y-2">
            {groups.map((g) => {
              const on = added.includes(g.id);
              return (
                <li key={g.id} className="flex min-h-14 items-center gap-3 rounded-xl border border-pg-line bg-pg-ink2 p-1.5 pr-3 text-sm">
                  <span className="w-14 shrink-0 overflow-hidden rounded-lg">
                    {g.example ? (
                      <CloseUp datasetId={photos.datasetId} fileId={g.example.fileId} box={g.example.box} times={roomFor(g.example.box)} alt="" imageStyle={g.dark ? { filter: "brightness(0.45)" } : undefined} />
                    ) : (
                      <span className="flex aspect-[4/3] items-center justify-center bg-white/5 text-[#22c55e]">
                        <Check className="h-5 w-5" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="flex-1">
                    {g.meets}
                    <span className={cn("block text-xs font-semibold", on ? "text-[#4ade80]" : "text-[#fca5a5]")}>{on ? "It has seen photos like this" : "It has never seen this"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p role="status" className="text-sm md:text-base">
        {covered === 0
          ? "An empty dataset. The model knows nothing yet."
          : covered < groups.length
            ? `Ready for ${covered} of ${groups.length}. The model can only guess about the rest.`
            : "Now it has seen something like everything the line sends. That's what a good dataset is for."}
      </p>
    </Board>
  );
};

/** One photo, the same one again and again, and six different ones */
const HowMany: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const { name, examples } = oneDefect(photos);
  const sets = [
    { title: "One photo", text: "Teaches almost nothing.", shown: [0] },
    { title: "The same photo, six times", text: "Still teaches only one thing.", shown: [0, 0, 0, 0, 0, 0] },
    { title: "Six different photos", text: "Teach six things. This is what we want.", shown: [0, 1, 2, 3, 4, 5], good: true },
  ];
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {sets.map((set) => (
        <li key={set.title} className={cn("overflow-hidden rounded-xl border-2 bg-card", set.good ? "border-success" : "border-border")}>
          <div className="grid grid-cols-3 gap-0.5 bg-pg-ink">
            {Array.from({ length: 6 }, (_, i) => {
              const e = set.shown[i] === undefined ? null : examples[set.shown[i] % examples.length];
              return e ? <CloseUp key={i} datasetId={photos.datasetId} fileId={e.fileId} box={e.box} times={roomFor(e.box)} alt={name} /> : <span key={i} className="block aspect-[4/3]" />;
            })}
          </div>
          <div className="p-3.5">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              {set.title}
              {set.good && <Check className="h-4 w-4 text-success" aria-hidden="true" />}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">{set.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export const ExamplesStep: React.FC<TellingProps & { photos: LessonPhotos | null; story: SampleStory; product: Product | null; total: number }> = ({ photos, story, product, total, ...telling }) => {
  const scenes: Scene[] = [
    ...(product
      ? ([
          {
            title: "Teaching means showing",
            more: ["supervised-learning"],
            say: [
              `Our machine has never seen a ${product.one}. So we take an image, show it to the machine and tell it what is in it: this one is good, this one has a defect.`,
              "Try it. Four images are waiting, and the machine believes everything you say.",
            ],
            show: <TellTheMachine product={product} />,
            next: "Couldn't we just write it a rule?",
          },
        ] as Scene[])
      : []),
    {
      title: "Couldn't we just write a rule?",
      more: ["digital-images"],
      say: [
        "It's a fair question. A rule is quicker to write than hundreds of images are to collect.",
        "So let's try. You see a defect at once, but a computer sees only a grid of coloured dots. Your rule has to work for every photo below.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <NeverTheSame photos={p} />}</WithPhotos>,
      next: "So what works better?",
    },
    {
      title: "Examples work better than rules",
      more: ["supervised-learning", "neural-networks"],
      say: [
        "Nobody teaches a child what a dog is by listing rules. The child sees many dogs, and soon knows one it has never met.",
        "A machine learns the same way. The part of it that learns is called the model, and the learning is called training.",
      ],
      show: <TwoWays />,
      next: "Which images should we show it?",
    },
    {
      title: "All the images together: the dataset",
      more: ["dataset"],
      say: [
        "We collect the images in one set, with a note on each one that says what is in it. That set is called a dataset. It holds good parts and parts with defects.",
        "The model knows only what is in there. Anything you leave out is new to it. Fill one yourself and see.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <BuildDataset photos={p} story={story} />}</WithPhotos>,
      next: "How many images do we need?",
    },
    {
      title: "How many is enough?",
      more: ["dataset"],
      say: [
        `There is no fixed number. What counts is that they are different, and harder defects need more of them. The dataset you'll look at next has ${total.toLocaleString("en-IN")} images.`,
      ],
      show: (
        <div className="space-y-4">
          <WithPhotos photos={photos}>{(p) => <HowMany photos={p} />}</WithPhotos>
          <Remember>a model learns from examples, not rules. The images you give it decide what it can find.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
