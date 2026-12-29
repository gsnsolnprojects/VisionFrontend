import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, FlipHorizontal2, Plus, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Box } from "@/components/playground/LabelledThumbnail";
import { usePhoto } from "@/components/playground/tourVisualHelpers";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, CloseUp, Remember, Slide, TryIt, viewAround, WithPhotos } from "./lessonKit";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 6: augmentation. The student changes a real photo and its label moves with it. */

interface Look {
  flip: boolean;
  turn: number;
  light: number;
}
const PLAIN: Look = { flip: false, turn: 0, light: 100 };
const same = (a: Look, b: Look) => a.flip === b.flip && ((a.turn - b.turn) % 360 === 0) && Math.abs(a.light - b.light) < 10;
const MAX_COPIES = 5;

/** The photo and its box, turned and flipped together */
const Changed: React.FC<{ src: string; W: number; H: number; box: Box; look: Look; small?: boolean; still: boolean }> = ({ src, W, H, box, look, small, still }) => {
  const view = viewAround(W, H, box, 2.6);
  const side = view.h;
  const cx = Math.min(Math.max((box.x + box.w / 2) * W, side / 2), W - side / 2);
  const cy = view.y + view.h / 2;
  const line = side / (small ? 26 : 60);
  return (
    <div className="aspect-square overflow-hidden bg-black">
      <motion.div
        className="h-full w-full"
        initial={false}
        animate={{ rotate: look.turn, scaleX: look.flip ? -1 : 1 }}
        transition={{ duration: still ? 0 : 0.45, ease: "easeInOut" }}
      >
        <svg viewBox={`${cx - side / 2} ${cy - side / 2} ${side} ${side}`} className="h-full w-full" aria-hidden="true">
          <image href={src} width={W} height={H} style={{ filter: `brightness(${look.light / 100})` }} />
          <rect x={box.x * W} y={box.y * H} width={box.w * W} height={box.h * H} fill="none" stroke="#22c55e" strokeWidth={line} />
        </svg>
      </motion.div>
    </div>
  );
};

const CopyMaker: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const still = !!useReducedMotion();
  const example = photos.examples[0];
  const { photo, failed } = usePhoto(photos.datasetId, example.fileId, true);
  const [look, setLook] = useState<Look>(PLAIN);
  const [copies, setCopies] = useState<Look[]>([]);
  if (!photo) return <Board className={cn("h-72", !failed && "animate-pulse")}>{failed ? "Photo couldn't load" : null}</Board>;

  const made = same(look, PLAIN) || copies.some((c) => same(c, look));
  const full = copies.length >= MAX_COPIES;
  const button = "inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent";
  return (
    <Board className="space-y-5">
      <TryIt>Change the photo, then keep the copy. Watch the green box follow the defect.</TryIt>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:items-center">
        <div className="overflow-hidden rounded-xl border border-pg-line">
          <Changed src={photo.src} W={photo.w} H={photo.h} box={example.box} look={look} still={still} />
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={look.flip} onClick={() => setLook((l) => ({ ...l, flip: !l.flip }))} className={cn(button, look.flip ? "border-pg-accent bg-pg-accent text-pg-ink" : "border-pg-line hover:border-pg-accent")}>
              <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" /> Flip
            </button>
            <button type="button" onClick={() => setLook((l) => ({ ...l, turn: l.turn + 90 }))} className={cn(button, "border-pg-line hover:border-pg-accent")}>
              <RotateCw className="h-4 w-4" aria-hidden="true" /> Turn
            </button>
          </div>
          <Slide label="Light" min={50} max={150} step={5} value={look.light} shown={look.light === 100 ? "As it was" : look.light < 100 ? "Darker" : "Brighter"} onChange={(light) => setLook((l) => ({ ...l, light }))} />
          <Button
            disabled={made || full}
            className="gap-1.5 bg-pg-accent text-pg-ink hover:bg-pg-accent/90"
            onClick={() => {
              setCopies((prev) => [...prev, look]);
              setLook(PLAIN);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Keep this copy
          </Button>
          <p className="text-sm text-pg-muted">{full ? "That's plenty for one photo." : made ? "Change something first, so the copy is a new one." : "This one is new. Keep it."}</p>
        </div>
      </div>
      <div className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
        <p className="text-sm font-semibold" role="status">
          1 labelled photo → <span className="text-pg-accent">{copies.length + 1}</span> to learn from
        </p>
        <ul className="mt-2 grid grid-cols-6 gap-2">
          {[PLAIN, ...copies].map((c, i) => (
            <li key={i}>
              <div className={cn("overflow-hidden rounded-md border", i === 0 ? "border-pg-accent" : "border-pg-line")}>
                <Changed src={photo.src} W={photo.w} H={photo.h} box={example.box} look={c} small still />
              </div>
              <p className="mt-0.5 text-center text-[11px] text-pg-muted">{i === 0 ? "Yours" : `Copy ${i}`}</p>
            </li>
          ))}
          {Array.from({ length: MAX_COPIES - copies.length }, (_, i) => (
            <li key={`empty-${i}`} aria-hidden="true">
              <div className="aspect-square rounded-md border border-dashed border-pg-line" />
            </li>
          ))}
        </ul>
      </div>
    </Board>
  );
};

const HelpsOrNot: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const [a, b] = [photos.examples[1] ?? photos.examples[0], photos.examples[2] ?? photos.examples[0]];
  const cards: { good: boolean; example: { fileId: string; box: Box }; filter?: string; title: string; text: string }[] = [
    { good: true, example: a, filter: "brightness(1.1)", title: "This could happen", text: "The light on a real line changes a little, so a slightly brighter copy prepares the model for it." },
    { good: false, example: b, filter: "brightness(0.05)", title: "This hides the defect", text: "It's so dark that nothing is left to see, but the label still says there is a defect. That only confuses the model." },
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {cards.map((c) => (
        <li key={c.title} className="overflow-hidden rounded-xl border bg-card sm:flex">
          <div className="sm:w-2/5">
            <CloseUp datasetId={photos.datasetId} fileId={c.example.fileId} box={c.example.box} times={2.6} alt={c.title} imageStyle={{ filter: c.filter }} className="sm:h-full" />
          </div>
          <div className="flex-1 p-4">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              {c.good ? <Check className="h-5 w-5 text-success" aria-label="Helps" /> : <X className="h-5 w-5 text-destructive" aria-label="Doesn't help" />}
              {c.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

const CopyOrNew: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const at = (i: number) => photos.examples[i % photos.examples.length];
  const rows = [
    { title: "Your photo and its copy", text: "The same part, seen a little differently. A useful extra.", shots: [{ e: at(0) }, { e: at(0), filter: "brightness(1.35)" }] },
    { title: "Your photo and a new one", text: "Another part, another place. This teaches more.", shots: [{ e: at(0) }, { e: at(3) }], best: true },
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {rows.map((row) => (
        <li key={row.title} className={cn("overflow-hidden rounded-xl border-2 bg-card", row.best ? "border-success" : "border-border")}>
          <div className="grid grid-cols-2 gap-0.5 bg-pg-ink">
            {row.shots.map(({ e, filter }, i) => (
              <CloseUp key={i} datasetId={photos.datasetId} fileId={e.fileId} box={e.box} times={2.6} alt={i ? row.title : "Your photo"} imageStyle={filter ? { filter } : undefined} />
            ))}
          </div>
          <div className="p-4">
            <p className="font-semibold text-foreground">{row.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{row.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export const VariationsStep: React.FC<TellingProps & { photos: LessonPhotos | null }> = ({ photos, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "One photo can teach more than once",
      more: ["augmentation"],
      say: [
        "Good machines make few bad parts, so photos of defects are rare. What can we do with only a few?",
        "Turn your book upside down: it's still the same book. A defect is also still a defect when it's flipped, turned or in weaker light. So we make changed copies, and the machine learns from all of them. This is called data augmentation.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <CopyMaker photos={p} />}</WithPhotos>,
      next: "Can I change it any way I like?",
    },
    {
      title: "Not every change helps",
      more: ["augmentation"],
      say: ["Before you keep a copy, ask yourself one thing: could the camera on my line ever take this photo?"],
      show: <WithPhotos photos={photos}>{(p) => <HelpsOrNot photos={p} />}</WithPhotos>,
      next: "Then why take new photos at all?",
    },
    {
      title: "Copies help, new photos help more",
      more: ["augmentation", "dataset"],
      say: [
        "Reading the same page twice helps a little. Reading a new page helps more. So take more real photos when you can, and make the copies after that.",
        "In Moderate, Vision-M makes the copies for you and moves the labels to match.",
      ],
      show: (
        <div className="space-y-4">
          <WithPhotos photos={photos}>{(p) => <CopyOrNew photos={p} />}</WithPhotos>
          <Remember>good copies look like photos you could really have taken, and the label moves with the defect.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
