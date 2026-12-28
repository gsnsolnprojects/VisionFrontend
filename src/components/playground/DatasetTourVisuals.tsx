import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Lock, LockOpen, RotateCcw, Star } from "lucide-react";
import { apiRequest } from "@/lib/api/config";
import type { Box } from "@/components/playground/LabelledThumbnail";
import {
  INK,
  LIME,
  MUTED,
  biggest,
  cropAround,
  usePhoto,
  useStages,
  type TourExample,
} from "./tourVisualHelpers";
import { cn } from "@/lib/utils";

/**
 * Short animations for Beginner's lesson on the photos: they're split into three groups, and what each
 * group is for (the model learning from training photos, checking itself on validation photos, and
 * taking its final exam on the held-out test photos).
 * Each plays once and can be replayed; with reduced motion the finished picture shows straight away.
 */

/** Holds an animation, with a Replay button that plays it again from the start */
export const Replayable: React.FC<{ label: string; children: (run: number) => React.ReactNode }> = ({ label, children }) => {
  const [run, setRun] = useState(0);
  return (
    <figure className="relative" aria-label={label}>
      <React.Fragment key={run}>{children(run)}</React.Fragment>
      <button
        type="button"
        onClick={() => setRun((r) => r + 1)}
        className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-pg-text transition-colors hover:bg-black/80"
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" /> Replay
      </button>
    </figure>
  );
};

/** A dark 4:3 frame, so the popup keeps its size while the photo loads */
export const PhotoFrame: React.FC<{ children?: React.ReactNode; failed?: boolean }> = ({ children, failed }) => (
  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-pg-line bg-black/40">
    {children ?? (
      <div className={cn("flex h-full items-center justify-center text-xs text-pg-muted", !failed && "animate-pulse")}>
        {failed ? "Photo couldn't load" : ""}
      </div>
    )}
  </div>
);

/** A pile of photos flies into three groups, and the test group is locked away */
export const SplitAnimation: React.FC<{ train: number; val: number; test: number }> = ({ train, val, test }) => {
  const reduced = useReducedMotion();
  const total = train + val + test;
  if (!total) return null;

  // About 15 cards, in the dataset's real proportions, at least one per group that has photos
  const share = (n: number) => (n ? Math.max(1, Math.round((15 * n) / total)) : 0);
  const groups = [
    { name: "Training", count: train, cards: share(train), color: MUTED },
    { name: "Validation", count: val, cards: share(val), color: "var(--pg-second-c)" },
    { name: "Test", count: test, cards: share(test), color: LIME },
  ];

  // Cards dealt in turn, like a shuffled pile, each to its place in its group's box
  const BIN_W = 120;
  const GAP = 20;
  const BIN_Y = 92;
  const CARD_W = 22;
  const CARD_H = 16;
  const placed = groups.map(() => 0);
  const cards: { g: number; x: number; y: number; px: number; py: number }[] = [];
  const left = groups.map((g) => g.cards);
  let i = 0;
  while (left.some((n) => n > 0)) {
    const g = [0, 0, 1, 0, 2][i % 5] ?? 0;
    const pick = left[g] > 0 ? g : left.findIndex((n) => n > 0);
    const slot = placed[pick]++;
    left[pick]--;
    cards.push({
      g: pick,
      x: pick * (BIN_W + GAP) + 8 + (slot % 4) * 27,
      y: BIN_Y + 30 + Math.floor(slot / 4) * 20,
      px: 189 + ((i * 7) % 9) - 4,
      py: 30 + ((i * 5) % 7) - 3,
    });
    i++;
  }
  const deal = (n: number) => (reduced ? 0 : 0.5 + n * 0.14);
  const settled = reduced ? 0 : deal(cards.length) + 0.5;

  return (
    <Replayable label="The photos being split into training, validation and test groups">
      {() => (
        <div className="overflow-hidden rounded-lg border border-pg-line bg-black/30 p-2">
          <svg viewBox="0 0 400 200" className="h-auto w-full" aria-hidden>
            <text x={200} y={12} textAnchor="middle" fontSize={11} fill={MUTED}>
              All {total} photos
            </text>
            {groups.map((g, gi) => {
              const x = gi * (BIN_W + GAP);
              const isTest = g.name === "Test";
              return (
                <g key={g.name}>
                  <motion.rect
                    x={x}
                    y={BIN_Y}
                    width={BIN_W}
                    height={104}
                    rx={10}
                    fill="rgba(255,255,255,0.04)"
                    initial={{ stroke: "rgba(255,255,255,0.2)" }}
                    animate={{ stroke: isTest ? LIME : "rgba(255,255,255,0.2)" }}
                    transition={{ delay: isTest ? settled : 0, duration: reduced ? 0 : 0.4 }}
                    strokeWidth={1.5}
                  />
                  <text x={x + 10} y={BIN_Y + 18} fontSize={12} fontWeight={700} fill={INK}>
                    {g.name}
                  </text>
                  <motion.text
                    x={x + BIN_W - 10}
                    y={BIN_Y + 18}
                    textAnchor="end"
                    fontSize={12}
                    fontWeight={700}
                    fill={g.color}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: settled, duration: reduced ? 0 : 0.3 }}
                  >
                    {g.count}
                  </motion.text>
                </g>
              );
            })}
            {cards.map((c, n) => (
              <motion.rect
                key={n}
                width={CARD_W}
                height={CARD_H}
                rx={3}
                fill={groups[c.g].color}
                stroke="var(--pg-ink-c)"
                strokeWidth={1}
                initial={{ x: reduced ? c.x : c.px, y: reduced ? c.y : c.py }}
                animate={{ x: c.x, y: c.y }}
                transition={{ delay: deal(n), duration: reduced ? 0 : 0.5, ease: "easeOut" }}
              />
            ))}
            {/* The test group is kept away until the final exam */}
            <motion.g
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: settled + (reduced ? 0 : 0.3), duration: reduced ? 0 : 0.4 }}
            >
              <rect x={2 * (BIN_W + GAP) + 6} y={BIN_Y + 26} width={BIN_W - 12} height={72} rx={8} fill="rgb(var(--pg-ink)/0.82)" />
              <foreignObject x={2 * (BIN_W + GAP)} y={BIN_Y + 34} width={BIN_W} height={60}>
                <div className="flex h-full flex-col items-center justify-center gap-1 text-center text-[11px] font-semibold leading-tight text-pg-accent">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Locked until
                  <br />
                  the final exam
                </div>
              </foreignObject>
            </motion.g>
          </svg>
        </div>
      )}
    </Replayable>
  );
};

/** The model's guess box moves closer to the label with every pass, until it fits */
export const TrainingPasses: React.FC<{ example: TourExample }> = ({ example }) => {
  const reduced = !!useReducedMotion();
  const { photo, failed } = usePhoto(example.datasetId, example.fileId, true);
  const box = biggest(example.boxes);
  return (
    <Replayable label="A model getting closer to the label with every pass over the training photos">
      {() => <TrainingPassesRun photo={photo} failed={failed} box={box} reduced={reduced} />}
    </Replayable>
  );
};

const TrainingPassesRun: React.FC<{ photo: { src: string; w: number; h: number } | null; failed: boolean; box?: Box; reduced: boolean }> = ({
  photo,
  failed,
  box,
  reduced,
}) => {
  // 0: the label (the answer); 1 to 3: the model's guess after each pass; 4: it fits
  const stage = useStages(photo ? [0.6, 1.8, 3, 4.1] : [], reduced || !photo);
  const done = stage >= 4;
  const pass = Math.min(Math.max(stage, 1), 3);

  if (!photo || !box) {
    return <PhotoFrame failed={failed} />;
  }
  const { w: W, h: H } = photo;
  const view = cropAround(W, H, box, 4);
  const real = { x: box.x * W, y: box.y * H, w: box.w * W, h: box.h * H };
  // Each pass, the guess is a bit nearer and a better size
  const guesses = [
    { dx: 0.9, dy: -0.7, s: 1.7 },
    { dx: 0.9, dy: -0.7, s: 1.7 },
    { dx: 0.35, dy: -0.25, s: 1.25 },
    { dx: 0, dy: 0, s: 1 },
  ];
  const g = guesses[Math.min(stage, 3)];
  const gw = real.w * g.s;
  const gh = real.h * g.s;
  const gx = real.x + real.w / 2 + g.dx * real.w - gw / 2;
  const gy = real.y + real.h / 2 + g.dy * real.h - gh / 2;
  const line = view.w / 90;
  const font = view.w / 18;

  return (
    <div className="space-y-2">
      <PhotoFrame>
        <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
          <image href={photo.src} width={W} height={H} />
          {/* The label: the answer the model is aiming for */}
          <rect x={real.x} y={real.y} width={real.w} height={real.h} fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={line} strokeDasharray={`${line * 3} ${line * 2}`} />
          <text x={real.x} y={real.y + real.h + font * 1.1} fontSize={font * 0.8} fontWeight={700} fill="#fff">
            label
          </text>
          {/* The model's guess */}
          <motion.rect
            fill={done ? "rgba(16,185,129,0.18)" : "none"}
            stroke={done ? "#10b981" : "#f59e0b"}
            strokeWidth={line * 1.4}
            initial={false}
            animate={{ x: gx, y: gy, width: gw, height: gh, opacity: stage >= 1 ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.7, ease: "easeInOut" }}
          />
        </svg>
        <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-[11px] font-semibold text-pg-text">
          {done ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#10b981]" aria-hidden="true" /> It fits the label
            </>
          ) : stage === 0 ? (
            "The label: the right answer"
          ) : (
            <>
              <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" /> Model&apos;s guess · pass {pass}
            </>
          )}
        </div>
      </PhotoFrame>
      <div className="flex items-center justify-center gap-1.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors",
              stage >= n ? "bg-pg-accent text-pg-ink" : "bg-white/10 text-pg-muted"
            )}
          >
            Pass {n}
          </span>
        ))}
      </div>
    </div>
  );
};

/** An example of how a model's validation score moves pass by pass (not a real result) */
const VALIDATION_EXAMPLE = [48, 66, 79, 86, 82];

/** The score on photos it doesn't learn from, after each pass; the best version is kept */
export const ValidationChart: React.FC = () => {
  const reduced = !!useReducedMotion();
  return (
    <Replayable label="An example of a model's validation score after each pass, with the best version kept">
      {() => <ValidationChartRun reduced={reduced} />}
    </Replayable>
  );
};

const ValidationChartRun: React.FC<{ reduced: boolean }> = ({ reduced }) => {
  const n = VALIDATION_EXAMPLE.length;
  // One bar per stage, then the best one is marked
  const stage = useStages([...VALIDATION_EXAMPLE.map((_, i) => 0.5 + i * 0.6), 0.5 + n * 0.6 + 0.3], reduced);
  const best = VALIDATION_EXAMPLE.indexOf(Math.max(...VALIDATION_EXAMPLE));
  const marked = stage > n;
  const BAR = 44;
  const GAP = 26;
  const BASE = 150;
  const left = (400 - (n * BAR + (n - 1) * GAP)) / 2;

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-lg border border-pg-line bg-black/30 p-2">
        <span className="absolute left-2 top-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pg-muted">
          Example
        </span>
        <svg viewBox="0 0 400 190" className="h-auto w-full" aria-hidden>
          <text x={200} y={16} textAnchor="middle" fontSize={11} fill={MUTED}>
            Score on validation photos
          </text>
          <line x1={left - 10} x2={400 - left + 10} y1={BASE} y2={BASE} stroke="rgba(255,255,255,0.2)" />
          {VALIDATION_EXAMPLE.map((v, i) => {
            const x = left + i * (BAR + GAP);
            const h = (v / 100) * 120;
            const shown = stage > i;
            const isBest = marked && i === best;
            return (
              <g key={i}>
                <motion.rect
                  x={x}
                  width={BAR}
                  rx={4}
                  fill={isBest ? LIME : i > best && marked ? "rgb(var(--pg-muted)/0.35)" : "var(--pg-second-c)"}
                  initial={{ y: BASE, height: 0 }}
                  animate={{ y: shown ? BASE - h : BASE, height: shown ? h : 0 }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
                />
                <motion.text
                  x={x + BAR / 2}
                  y={BASE - h - 6}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  fill={isBest ? LIME : INK}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: shown ? 1 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.3 }}
                >
                  {v}%
                </motion.text>
                <text x={x + BAR / 2} y={BASE + 16} textAnchor="middle" fontSize={11} fill={MUTED}>
                  Pass {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <motion.div
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs"
        initial={{ opacity: reduced ? 1 : 0 }}
        animate={{ opacity: marked ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.4 }}
      >
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-pg-ink" style={{ background: LIME }}>
          <Star className="h-3 w-3" aria-hidden="true" /> Pass {best + 1}: best version kept
        </span>
        <span className="text-pg-muted">Pass {best + 2} dropped: it began memorising</span>
      </motion.div>
    </div>
  );
};

/** The test group unlocks once training is over, and the model meets a photo it has never seen */
export const TestReveal: React.FC<{ datasetId: string; testFileIds: string[] }> = ({ datasetId, testFileIds }) => {
  const reduced = !!useReducedMotion();
  const [found, setFound] = useState<{ fileId: string; box: Box } | null | undefined>(undefined);
  const idsKey = testFileIds.slice(0, 20).join(",");

  // A test photo with a defect marked on it
  useEffect(() => {
    const ids = idsKey ? idsKey.split(",") : [];
    if (!ids.length) {
      setFound(null);
      return;
    }
    let cancelled = false;
    apiRequest<{ labels: Record<string, Box[]> }>(
      `/dataset/${encodeURIComponent(datasetId)}/file-labels?ids=${ids.map(encodeURIComponent).join(",")}`
    )
      .then((json) => {
        if (cancelled) return;
        const id = ids.find((i) => json.labels[i]?.length);
        setFound(id ? { fileId: id, box: biggest(json.labels[id]) } : null);
      })
      .catch(() => !cancelled && setFound(null));
    return () => {
      cancelled = true;
    };
  }, [datasetId, idsKey]);

  return (
    <Replayable label="The locked test photos opening after training, and the model finding a defect on a photo it has never seen">
      {() => <TestRevealRun datasetId={datasetId} found={found} reduced={reduced} />}
    </Replayable>
  );
};

const TestRevealRun: React.FC<{ datasetId: string; found: { fileId: string; box: Box } | null | undefined; reduced: boolean }> = ({
  datasetId,
  found,
  reduced,
}) => {
  const { photo, failed } = usePhoto(datasetId, found?.fileId ?? "", true);
  const ready = !!photo && !!found;
  // 1: unlocked; 2: the new photo; 3: the model's box; 4: found
  const stage = useStages(ready ? [0.9, 1.9, 2.8, 3.8] : [], reduced || !ready);

  let content: React.ReactNode = null;
  if (ready && found) {
    const { w: W, h: H } = photo;
    const b = found.box;
    const view = cropAround(W, H, b, 4);
    content = (
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: stage >= 2 ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.5 }}>
        <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
          <image href={photo.src} width={W} height={H} />
          <motion.rect
            x={b.x * W}
            y={b.y * H}
            width={b.w * W}
            height={b.h * H}
            fill="none"
            stroke={LIME}
            strokeWidth={view.w / 70}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: stage >= 3 ? 1 : 0, opacity: stage >= 3 ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.8, ease: "easeInOut" }}
          />
        </svg>
        <span className="absolute left-2 top-2 rounded bg-pg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-pg-ink">
          Never seen before
        </span>
        <motion.span
          className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-[11px] font-semibold text-pg-text"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: stage >= 4 ? 1 : 0, y: stage >= 4 ? 0 : 6 }}
          transition={{ duration: reduced ? 0 : 0.35 }}
        >
          <Check className="h-3.5 w-3.5 text-[#10b981]" aria-hidden="true" /> Found it: this counts towards the honest score
        </motion.span>
      </motion.div>
    );
  }

  return (
    <PhotoFrame failed={found === null || failed}>
      {found === null || failed ? undefined : (
        <>
          {content}
          {/* The locked test group, opening once training is over */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-pg-ink text-center"
            initial={{ opacity: 1 }}
            animate={{ opacity: stage >= 2 ? 0 : 1 }}
            transition={{ duration: reduced ? 0 : 0.5 }}
          >
            <motion.div
              className="flex h-14 w-14 items-center justify-center rounded-2xl border-2"
              animate={{ borderColor: stage >= 1 ? LIME : "rgba(255,255,255,0.25)", scale: stage === 1 ? 1.1 : 1 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
            >
              {stage >= 1 ? <LockOpen className="h-6 w-6 text-pg-accent" aria-hidden="true" /> : <Lock className="h-6 w-6 text-pg-muted" aria-hidden="true" />}
            </motion.div>
            <p className="text-sm font-semibold text-pg-text">{stage >= 1 ? "Training is over" : "Test photos · locked"}</p>
            <p className="text-xs text-pg-muted">{stage >= 1 ? "Time for the final exam" : ready ? "Kept away while the model learns" : ""}</p>
          </motion.div>
        </>
      )}
    </PhotoFrame>
  );
};
