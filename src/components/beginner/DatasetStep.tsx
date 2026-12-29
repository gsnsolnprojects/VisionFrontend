import React, { useEffect, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SplitAnimation, TestReveal, TrainingPasses, ValidationChart } from "@/components/playground/DatasetTourVisuals";
import { BOX_COLORS, LabelledThumbnail, type Box } from "@/components/playground/LabelledThumbnail";
import { apiRequest } from "@/lib/api/config";
import { photoName } from "@/lib/photoName";
import { cn } from "@/lib/utils";
import type { LessonPhotos, SampleFile } from "./lessonPhotos";
import { Board, CloseUp, Pills, Remember, roomFor, TryIt, WithPhotos } from "./lessonKit";
import { niceName } from "./stories";
import { Talk, type Scene, type TellingProps } from "./Talk";

/** Lesson 4: what makes a good photo, the real dataset, and why it's split into three groups */

const PAGE_SIZE = 8;

type RuleId = "sharp" | "light" | "whole" | "same" | "varied";
const RULES: { id: RuleId; label: string; good: string; poor: string; why: string }[] = [
  { id: "sharp", label: "Sharp", good: "In focus", poor: "Blurred", why: "The model learns from edges and small details. Blur wipes them out, so keep the camera steady and in focus." },
  { id: "light", label: "Well lit", good: "Enough light", poor: "Too dark", why: "What you can't see, the model can't learn. Light the part evenly, without deep shadows or glare." },
  { id: "whole", label: "All in view", good: "The whole defect", poor: "Cut off", why: "If half of the defect is outside the picture, the model learns only half of what it looks like." },
  { id: "same", label: "Like the factory", good: "As the line's camera sees it", poor: "Under another lamp", why: "Take the photos with the camera, distance and light the line will use. A photo from a phone under a yellow lamp shows a different world." },
  { id: "varied", label: "Varied", good: "Different parts and places", poor: "The same shot again", why: "Four different photos teach four things. The same shot four times teaches one." },
];
const POOR: Partial<Record<RuleId, React.CSSProperties>> = {
  sharp: { filter: "blur(14px)" },
  light: { filter: "brightness(0.12)" },
  same: { filter: "sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(0.85)" },
};

/** What makes a photo good, one point at a time: a good and a poor one side by side, and why */
const GoodAndPoor: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const [id, setId] = useState<RuleId>("sharp");
  const [seen, setSeen] = useState<RuleId[]>(["sharp"]);
  const now = RULES.find((r) => r.id === id)!;
  const at = (i: number) => photos.examples[i % photos.examples.length];
  const one = at(RULES.indexOf(now));
  const shot = (example: { fileId: string; box: Box }, alt: string, poor?: boolean) => (
    <CloseUp
      datasetId={photos.datasetId}
      fileId={example.fileId}
      box={example.box}
      times={roomFor(example.box)}
      cutOff={poor && id === "whole"}
      imageStyle={poor ? POOR[id] : undefined}
      alt={alt}
    />
  );
  return (
    <Board className="space-y-4">
      <TryIt>Open all five, and compare the two photos.</TryIt>
      <Pills<RuleId>
        label="What makes a good photo"
        options={RULES.map((r) => ({ id: r.id, label: r.label, seen: seen.includes(r.id) }))}
        value={id}
        onChange={(next) => {
          setId(next);
          setSeen((prev) => (prev.includes(next) ? prev : [...prev, next]));
        }}
      />
      <div className="grid grid-cols-2 gap-3">
        {[false, true].map((poor) => (
          <figure key={String(poor)} className={cn("overflow-hidden rounded-xl border-2", poor ? "border-[#ef4444]" : "border-[#22c55e]")}>
            {id === "varied" ? (
              <div className="grid grid-cols-2 gap-0.5">
                {[0, 1, 2, 3].map((i) => (
                  <React.Fragment key={i}>{shot(at(poor ? 0 : i), poor ? now.poor : now.good)}</React.Fragment>
                ))}
              </div>
            ) : (
              shot(one, poor ? now.poor : now.good, poor)
            )}
            <figcaption className="flex items-center gap-2 bg-pg-ink2 px-3 py-2 text-sm font-semibold">
              {poor ? <X className="h-4 w-4 shrink-0 text-[#ef4444]" aria-label="Poor" /> : <Check className="h-4 w-4 shrink-0 text-[#22c55e]" aria-label="Good" />}
              {poor ? now.poor : now.good}
            </figcaption>
          </figure>
        ))}
      </div>
      <p role="status" className="min-h-[4.5rem] text-sm sm:min-h-12 md:text-base">
        {now.why}
      </p>
    </Board>
  );
};

/** Good and poor photos made from the sample's own: pick the ones worth keeping */
const KeepOrDrop: React.FC<{ photos: LessonPhotos }> = ({ photos }) => {
  const [kept, setKept] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const pick = (i: number) => photos.examples[i % photos.examples.length];
  const tiles: { example: { fileId: string; box: Box }; style?: React.CSSProperties; cutOff?: boolean; good: boolean; why: string }[] = [
    { example: pick(0), good: true, why: "Sharp, and the part is easy to see." },
    { example: pick(1), style: { filter: "blur(14px)" }, good: false, why: "Blurred: the defect can't be made out." },
    { example: pick(2), style: { filter: "brightness(0.8)" }, good: true, why: "A little darker, but still clear. Small changes in light are useful." },
    { example: pick(3), style: { filter: "brightness(0.07)" }, good: false, why: "Too dark: there's nothing to learn from." },
    { example: pick(4), cutOff: true, good: false, why: "The part is cut off, so half of the story is missing." },
    { example: pick(5), good: true, why: "Another part, in another position. Variety helps." },
  ];
  const right = tiles.filter((t, i) => kept.includes(i) === t.good).length;
  return (
    <Board className="space-y-4">
      <TryIt>Tap the photos you would keep for training.</TryIt>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {tiles.map((t, i) => {
          const isKept = kept.includes(i);
          const correct = isKept === t.good;
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={isKept}
                disabled={checked}
                aria-label={`Photo ${i + 1}: ${isKept ? "kept" : "not kept"}`}
                onClick={() => setKept((prev) => (isKept ? prev.filter((k) => k !== i) : [...prev, i]))}
                className={cn(
                  "relative block w-full overflow-hidden rounded-xl border-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent",
                  checked ? (correct ? "border-[#22c55e]" : "border-[#ef4444]") : isKept ? "border-pg-accent" : "border-pg-line hover:border-pg-muted"
                )}
              >
                <CloseUp datasetId={photos.datasetId} fileId={t.example.fileId} box={t.example.box} times={roomFor(t.example.box)} cutOff={t.cutOff} alt={`Photo ${i + 1}`} imageStyle={t.style} />
                {(isKept || checked) && (
                  <span className={cn("absolute right-2 top-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold", t.good || !checked ? "bg-pg-accent text-pg-ink" : "bg-black/75 text-white")}>
                    {checked ? (t.good ? <Check className="h-3 w-3" aria-hidden="true" /> : <X className="h-3 w-3" aria-hidden="true" />) : <Check className="h-3 w-3" aria-hidden="true" />}
                    {checked ? (t.good ? "Keep" : "Drop") : "Keep"}
                  </span>
                )}
              </button>
              {checked && <p className="mt-1.5 text-xs text-pg-muted sm:text-sm">{t.why}</p>}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3" role="status">
        {checked ? (
          <>
            <p className="font-semibold">
              {right === tiles.length ? "All six right. You have a good eye." : `${right} of ${tiles.length} right. The notes under each photo say why.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setKept([]);
                setChecked(false);
              }}
              className="rounded-lg border border-pg-line px-3 py-1.5 text-sm hover:border-pg-accent"
            >
              Try again
            </button>
          </>
        ) : (
          <Button disabled={!kept.length} onClick={() => setChecked(true)} className="bg-pg-accent text-pg-ink hover:bg-pg-accent/90">
            Check my choice
          </Button>
        )}
      </div>
    </Board>
  );
};

const splitLabel = (folder: string | null) => (folder === "test" ? "Test" : folder === "val" ? "Validation" : folder === "train" ? "Training" : "Photo");

/** The whole sample, a page at a time, with GSN's labels */
const Browser: React.FC<{ sampleId: string; files: SampleFile[] }> = ({ sampleId, files }) => {
  const [page, setPage] = useState(1);
  const [classNames, setClassNames] = useState<string[]>([]);
  const [boxes, setBoxes] = useState<Record<string, Box[]>>({});
  const totalPages = Math.max(1, Math.ceil(files.length / PAGE_SIZE));
  const visible = useMemo(() => files.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [files, page]);

  useEffect(() => {
    const missing = visible.filter((f) => !(f.id in boxes)).map((f) => f.id);
    if (!missing.length) return;
    let cancelled = false;
    apiRequest<{ classes: { index: number; name: string }[]; labels: Record<string, Box[]> }>(
      `/dataset/${encodeURIComponent(sampleId)}/file-labels?ids=${missing.map(encodeURIComponent).join(",")}`
    )
      .then((json) => {
        if (cancelled) return;
        // By index: a class hidden in the Playground (e.g. "product") leaves a gap
        const names: string[] = [];
        for (const c of json.classes) names[c.index] = c.name;
        setClassNames(names);
        setBoxes((prev) => ({ ...prev, ...Object.fromEntries(missing.map((id) => [id, json.labels[id] ?? []])) }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [sampleId, visible, boxes]);

  return (
    <div className="space-y-3">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        What the boxes mark:
        {classNames.map((name, i) => (
          <span key={name} className="inline-flex items-center gap-1.5 text-foreground">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: BOX_COLORS[i % BOX_COLORS.length] }} />
            {niceName(name)}
          </span>
        ))}
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {visible.map((f, i) => (
          <article key={f.id} className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-pg-ink" title={photoName(f.originalName, (page - 1) * PAGE_SIZE + i + 1)}>
            <LabelledThumbnail datasetId={sampleId} file={f} boxes={boxes[f.id]} classNames={classNames} />
            <span
              className={cn(
                "absolute left-2 top-2 rounded px-1.5 py-0.5 text-[11px] font-semibold",
                f.folder === "test" ? "bg-pg-accent text-pg-ink" : "bg-black/70 text-white"
              )}
            >
              {splitLabel(f.folder)}
            </span>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm sm:gap-3">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span className="whitespace-nowrap text-muted-foreground">
          Page {page} of {totalPages}
        </span>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          More photos
        </Button>
      </div>
    </div>
  );
};

type Group = "train" | "val" | "test";
const GROUPS: { id: Group; label: string; like: string; text: string }[] = [
  { id: "train", label: "Training", like: "The textbook", text: "The model learns from these. It looks at each one many times, and its guess gets closer to the label every time." },
  { id: "val", label: "Validation", like: "Practice tests", text: "After every pass, the model tries these to see how it's doing. It never learns from them. The best version is kept." },
  { id: "test", label: "Test", like: "The final exam", text: "Locked away until training is over. The model has never seen them, so this score is honest." },
];

const ThreeGroups: React.FC<{ sampleId: string; files: SampleFile[]; photos: LessonPhotos }> = ({ sampleId, files, photos }) => {
  const [group, setGroup] = useState<Group>("train");
  const count = (folder: string) => files.filter((f) => f.folder === folder).length;
  const now = GROUPS.find((g) => g.id === group)!;
  const example = photos.examples[0];
  return (
    <Board className="grid gap-6 lg:grid-cols-2 lg:items-center">
      <div>
        <SplitAnimation train={count("train")} val={count("val")} test={count("test")} />
      </div>
      <div className="space-y-3">
        <TryIt>Open each group to see its job.</TryIt>
        <Pills<Group> label="Groups of photos" options={GROUPS.map((g) => ({ id: g.id, label: `${g.label} · ${count(g.id)}` }))} value={group} onChange={setGroup} />
        <p className="text-sm md:text-base">
          <span className="font-semibold text-pg-accent">{now.like}.</span> {now.text}
        </p>
        <div className="max-w-md">
          {group === "train" && example && <TrainingPasses example={{ datasetId: photos.datasetId, fileId: example.fileId, boxes: [example.box], classNames: photos.classNames }} />}
          {group === "val" && <ValidationChart />}
          {group === "test" && <TestReveal datasetId={sampleId} testFileIds={files.filter((f) => f.folder === "test").map((f) => f.id)} />}
        </div>
      </div>
    </Board>
  );
};

export const DatasetStep: React.FC<TellingProps & { sampleId: string; files: SampleFile[]; photos: LessonPhotos | null }> = ({ sampleId, files, photos, ...telling }) => {
  const scenes: Scene[] = [
    {
      title: "A good teacher uses a good book",
      more: ["dataset", "good-photos"],
      say: [
        "Imagine learning from a book with blurred pages and missing halves. You wouldn't get far, and neither does a machine. It learns only from what it can see in the photo.",
        "So every photo should show the defect clearly, the way the camera on the line will show it. Five things make the difference.",
      ],
      show: <WithPhotos photos={photos}>{(p) => <GoodAndPoor photos={p} />}</WithPhotos>,
      next: "Let me choose some myself",
    },
    {
      title: "Now you choose",
      more: ["good-photos"],
      say: ["Six photos have just come in from the factory. Which ones go into the dataset? Use the five things you just saw."],
      show: <WithPhotos photos={photos}>{(p) => <KeepOrDrop photos={p} />}</WithPhotos>,
      next: "What does a real dataset look like?",
    },
    {
      title: `A real one: ${files.length.toLocaleString("en-IN")} photos`,
      say: ["GSN made this dataset to teach a machine this very job. The coloured boxes are the notes that tell the machine what is in each photo. In the next lesson you'll see how they are made."],
      show: <Browser sampleId={sampleId} files={files} />,
      next: "Why do they say Training or Test?",
    },
    {
      title: "Keep some photos secret",
      more: ["data-split"],
      say: [
        "A teacher never puts the exam questions in the homework. Otherwise a student could simply memorise the answers.",
        "We do the same. The dataset is split into three groups, and the last one stays hidden until the very end.",
      ],
      show: (
        <div className="space-y-4">
          <WithPhotos photos={photos}>{(p) => <ThreeGroups sampleId={sampleId} files={files} photos={p} />}</WithPhotos>
          <Remember>clear and varied photos matter more than anything else, and the test photos stay hidden until the end.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
