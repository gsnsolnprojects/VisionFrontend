import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Crosshair, Maximize, Tag, X } from "lucide-react";
import type { Box } from "@/components/playground/LabelledThumbnail";
import { cn } from "@/lib/utils";
import type { LessonPhotos } from "./lessonPhotos";
import { Board, CloseUp, Pills, Remember, TryIt, WithPhotos } from "./lessonKit";
import { pictureOf, type Product } from "./products";
import { niceName } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 5: what a label is, and a good box beside the ways a box goes wrong, on a real photo */

type BoxId = "good" | "loose" | "tight" | "moved" | "name" | "none";

const CASES: { id: BoxId; label: string; good?: boolean; title: string; text: string }[] = [
  { id: "good", label: "Good box", good: true, title: "Just right", text: "It covers the whole defect with only a little room around it, and the name is right." },
  { id: "loose", label: "Too loose", title: "Too much around it", text: "Most of this box is background. The model learns that the background is part of the defect." },
  { id: "tight", label: "Too tight", title: "Part of it is cut off", text: "The box leaves some of it out, so the model learns only half of what to look for." },
  { id: "moved", label: "Off to the side", title: "In the wrong place", text: "The box has slipped. The model learns to point beside the defect instead of at it." },
  { id: "name", label: "Wrong name", title: "Right place, wrong name", text: "The box is perfect, but the name isn't. The model starts to mix up the two kinds." },
  { id: "none", label: "Forgotten", title: "No box at all", text: "A defect without a box tells the model: this is fine. It learns to ignore defects like it." },
];

export const boxFor = (id: BoxId, b: Box): Box | null => {
  const around = (sx: number, sy: number, dx = 0, dy = 0): Box => ({ ...b, x: b.x + (b.w * (1 - sx)) / 2 + dx * b.w, y: b.y + (b.h * (1 - sy)) / 2 + dy * b.h, w: b.w * sx, h: b.h * sy });
  switch (id) {
    case "loose":
      return around(2.1, 2.1);
    case "tight":
      return around(0.55, 0.6);
    case "moved":
      return around(1, 1, 0.55, 0.45);
    case "none":
      return null;
    default:
      return b;
  }
};

/** How much two boxes cover each other, 0-1 */
const overlap = (a: Box, b: Box) => {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return (w * h) / (a.w * a.h + b.w * b.h - w * h);
};

/** A photo as the camera gives it, and the same photo with its label */
const BeforeAfter: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const example = photos.examples[0];
  const name = niceName(photos.classNames[example.box.c]);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[false, true].map((labelled) => (
        <figure key={String(labelled)} className="overflow-hidden rounded-xl border bg-card">
          <CloseUp datasetId={photos.datasetId} fileId={example.fileId} box={example.box} times={3} alt={labelled ? `The photo with its label: ${name}` : "The photo without a label"}>
            {({ W, H, view, line }) => {
              if (!labelled) return null;
              const font = view.w / 22;
              const [x, y] = [example.box.x * W, example.box.y * H];
              return (
                <>
                  <rect x={x} y={y} width={example.box.w * W} height={example.box.h * H} fill="rgba(34,197,94,0.14)" stroke="#22c55e" strokeWidth={line * 1.4} />
                  <g transform={`translate(${x} ${Math.max(y - font * 1.5, view.y)})`}>
                    <rect width={name.length * font * 0.56 + font * 0.8} height={font * 1.5} fill="#22c55e" />
                    <text x={font * 0.4} y={font * 1.08} fontSize={font} fontWeight={700} fill="#fff">
                      {name}
                    </text>
                  </g>
                </>
              );
            }}
          </CloseUp>
          <figcaption className="p-3.5">
            <p className="font-semibold text-foreground">{labelled ? "What you add" : "What the camera gives"}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {labelled ? "The box says where to look. The name says what it is." : "To the machine this is only coloured dots. Nothing says that something is wrong, or where."}
            </p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
};

const BoxLab: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const still = !!useReducedMotion();
  const [id, setId] = useState<BoxId>("good");
  const [seen, setSeen] = useState<BoxId[]>(["good"]);
  const example = photos.examples[0];
  const right = niceName(photos.classNames[example.box.c]);
  const other = photos.kinds.find((k) => k.c !== example.box.c)?.name ?? "scratch";
  const now = CASES.find((c) => c.id === id)!;
  const box = boxFor(id, example.box);
  const cover = box ? overlap(box, example.box) : 0;
  const color = now.good ? "#22c55e" : "#ef4444";
  return (
    <Board className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-center">
      <div className="overflow-hidden rounded-xl border border-pg-line">
        <CloseUp datasetId={photos.datasetId} fileId={example.fileId} box={example.box} times={3} alt={`${right}: ${now.label}`}>
          {({ W, H, view, line }) => {
            if (!box) return null;
            const font = view.w / 22;
            const name = id === "name" ? other : right;
            const at = { x: box.x * W, y: box.y * H, width: box.w * W, height: box.h * H };
            const tagY = Math.max(at.y - font * 1.5, view.y);
            return (
              <>
                <motion.rect
                  initial={false}
                  animate={at}
                  transition={{ duration: still ? 0 : 0.45, ease: "easeInOut" }}
                  fill={now.good ? "rgba(34,197,94,0.14)" : "rgba(239,68,68,0.12)"}
                  stroke={color}
                  strokeWidth={line * 1.4}
                />
                <motion.g initial={false} animate={{ x: at.x, y: tagY }} transition={{ duration: still ? 0 : 0.45, ease: "easeInOut" }}>
                  <rect width={name.length * font * 0.56 + font * 0.8} height={font * 1.5} fill={color} />
                  <text x={font * 0.4} y={font * 1.08} fontSize={font} fontWeight={700} fill="#fff">
                    {name}
                  </text>
                </motion.g>
              </>
            );
          }}
        </CloseUp>
      </div>
      <div className="space-y-4">
        <TryIt>Compare the good box with five that teach the wrong thing.</TryIt>
        <Pills
          label="Kinds of box"
          options={CASES.map((c) => ({ id: c.id, label: c.label, seen: seen.includes(c.id) }))}
          value={id}
          onChange={(next) => {
            setId(next);
            setSeen((prev) => (prev.includes(next) ? prev : [...prev, next]));
          }}
        />
        <div role="status" className="min-h-[6.5rem]">
          <p className="flex items-center gap-2 text-lg font-semibold">
            <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-white", now.good ? "bg-[#22c55e]" : "bg-[#ef4444]")}>
              {now.good ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
            </span>
            {now.title}
          </p>
          <p className="mt-1 text-sm text-pg-muted md:text-base">{now.text}</p>
        </div>
        <div>
          <p className="flex justify-between text-sm text-pg-muted">
            <span>How well it fits</span>
            <span className="font-semibold tabular-nums text-pg-text">{Math.round(cover * 100)}%</span>
          </p>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${cover * 100}%`, background: cover > 0.8 ? "#22c55e" : "#f59e0b" }} />
          </div>
        </div>
      </div>
    </Board>
  );
};

const RULES = [
  { Icon: Maximize, title: "Cover all of it", text: "The whole defect goes inside the box, edge to edge." },
  { Icon: Crosshair, title: "Keep it close", text: "Leave only a little background around it." },
  { Icon: Tag, title: "Name it right", text: "Use the same name for the same kind of defect, every time." },
  { Icon: Check, title: "Mark every one", text: "If a photo has three defects, it gets three boxes." },
];

const Habits: React.FC = () => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {RULES.map(({ Icon, title, text }) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </li>
    ))}
  </ul>
);

/** A good part and a bad one, and what each teaches */
const GoodToo: React.FC<{ product: Product }> = ({ product }) => (
  <ul className="grid max-w-3xl grid-cols-2 gap-3 sm:gap-4">
    {[
      { id: "good", good: true, title: "“This is normal”", text: "It learns what to leave alone." },
      { id: product.defects[0].id, good: false, title: "“This is a defect”", text: "It learns what to look for." },
    ].map((c) => (
      <li key={c.id} className={cn("overflow-hidden rounded-2xl border-2 bg-card", c.good ? "border-success" : "border-destructive/60")}>
        <img src={pictureOf(product, c.id)} alt={c.good ? product.good.alt : product.defects[0].name} className="aspect-square w-full object-cover" />
        <div className="p-3.5">
          <p className="font-semibold text-foreground">{c.title}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{c.text}</p>
        </div>
      </li>
    ))}
  </ul>
);

export const LabellingStep: React.FC<TellingProps & { photos: LessonPhotos | null; product: Product | null }> = ({ photos, product, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "Point at it and name it",
      more: ["labelling"],
      say: [
        "How do you teach a small child the word “cat”? You point at the cat and say “cat”. Pointing shows where, the word says what.",
        "With a machine we do the same on the photo. We draw a box around the defect and give it a name. That is called a label, and making them is called labelling.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <BeforeAfter photos={p} />}</WithPhotos>,
      next: "Is there a right way to draw the box?",
    },
    {
      title: "Four habits of a good labeller",
      more: ["labelling"],
      say: ["The machine copies you exactly, mistakes included. If you point carelessly, it learns carelessly. These four habits keep the mistakes out."],
      show: <Habits />,
      next: "What if I get it wrong?",
    },
    {
      title: "One good box, five poor ones",
      more: ["labelling", "iou"],
      say: ["Here is a real photo. Start with the good box, then open the others and see what each of them would teach the machine."],
      show: <WithPhotos photos={photos}>{(p) => <BoxLab photos={p} />}</WithPhotos>,
      next: "What about photos with no defect?",
    },
    {
      title: "Show it what good looks like, too",
      more: ["labelling", "errors"],
      say: [
        "A student who has only ever seen mistakes starts to see mistakes everywhere. A machine does too, and raises false alarms on good parts.",
        "So good parts belong in the lesson as well. In Moderate, when you label photos yourself, you can mark a photo without a defect as good.",
      ],
      show: (
        <div className="space-y-4">
          {product && <GoodToo product={product} />}
          <Remember>the machine can only be as good as the boxes you draw.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};

/** For the quick question: three boxes on another photo, one of them right */
export const WhichBox: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const example = photos.examples[1] ?? photos.examples[0];
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {(["loose", "good", "moved"] as const).map((id, i) => {
        const box = boxFor(id, example.box)!;
        return (
          <figure key={id} className="overflow-hidden rounded-xl border bg-card">
            <CloseUp datasetId={photos.datasetId} fileId={example.fileId} box={example.box} times={3} alt={`Box ${"ABC"[i]}`}>
              {({ W, H, line }) => <rect x={box.x * W} y={box.y * H} width={box.w * W} height={box.h * H} fill="none" stroke="#f59e0b" strokeWidth={line * 1.8} />}
            </CloseUp>
            <figcaption className="py-1.5 text-center text-sm font-semibold text-foreground">{"ABC"[i]}</figcaption>
          </figure>
        );
      })}
    </div>
  );
};
