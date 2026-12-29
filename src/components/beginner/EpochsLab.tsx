import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Slide } from "./lessonKit";

const MAX = 200;
/** Made-up scores that behave like real ones: how many photos in 100 the model gets right after this many epochs */
const learned = (e: number) => 1 - Math.exp(-e / 22);
const studied = (e: number) => 96 * learned(e);
const fresh = (e: number) => 88 * learned(e) - 0.0025 * Math.max(0, e - 100) ** 2;

const ZONES = [
  { to: 40, name: "Too few", tone: "bg-warning/25 text-warning", back: "bg-warning/10", say: "It hasn't studied enough yet, so it gets many photos wrong, old and new." },
  { to: 120, name: "Just right", tone: "bg-success/30 text-green-300", back: "bg-success/10", say: "It has learned what a defect looks like, so it does well on new photos too." },
  { to: MAX, name: "Too many", tone: "bg-red-500/30 text-red-300", back: "bg-red-500/10", say: "It knows its own photos by heart, but it gets more of the new ones wrong. That is overfitting." },
];
const from = (i: number) => (i ? ZONES[i - 1].to : 0);
const width = (i: number) => `${((ZONES[i].to - from(i)) / MAX) * 100}%`;

const LINES = [
  { name: "on photos it studied", detail: "Training photos", score: studied, color: "var(--pg-accent-c)", dash: undefined },
  { name: "on new photos", detail: "Validation photos", score: fresh, color: "var(--pg-second-c)", dash: "6 4" },
];
const path = (score: (e: number) => number, to: number) =>
  Array.from({ length: to / 5 + 1 }, (_, i) => `${i ? "L" : "M"}${i * 5},${100 - score(i * 5)}`).join(" ");

/** One slider moves along the graph, from too few epochs to too many */
export const EpochsLab: React.FC<{ photos: number }> = ({ photos }) => {
  const [epochs, setEpochs] = useState(10);
  const zone = ZONES.findIndex((z) => epochs <= z.to);
  return (
    <div className="grid gap-5 md:grid-cols-2 md:items-center">
      <div aria-hidden="true">
        <div className="flex gap-px">
          {ZONES.map((z, i) => (
            <span
              key={z.name}
              style={{ width: width(i) }}
              className={cn("whitespace-nowrap rounded-t-md py-1 text-center text-[11px] font-semibold transition-colors sm:text-sm", i === zone ? z.tone : "bg-white/5 text-pg-muted")}
            >
              {z.name}
            </span>
          ))}
        </div>
        <div className="relative h-44 border-b border-l border-white/25 sm:h-56">
          <div className="absolute inset-0 flex gap-px">
            {ZONES.map((z, i) => (
              <span key={z.name} style={{ width: width(i) }} className={i === zone ? z.back : undefined} />
            ))}
          </div>
          <svg viewBox={`0 0 ${MAX} 100`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {LINES.map((l) => (
              <g key={l.name} fill="none" stroke={l.color} strokeWidth={3} strokeLinejoin="round" strokeDasharray={l.dash}>
                <path d={path(l.score, MAX)} opacity={0.25} vectorEffect="non-scaling-stroke" />
                <path d={path(l.score, epochs)} vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </svg>
          <span className="absolute inset-y-0 w-px bg-white/70" style={{ left: `${(epochs / MAX) * 100}%` }} />
          {LINES.map((l) => (
            <span
              key={l.name}
              className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-pg-ink"
              style={{ left: `${(epochs / MAX) * 100}%`, top: `${100 - l.score(epochs)}%`, background: l.color }}
            />
          ))}
        </div>
        <div className="relative h-5 text-[11px] text-pg-muted sm:text-xs">
          {[0, 40, 120, MAX].map((n) => (
            <span key={n} className={cn("absolute top-1 whitespace-nowrap", n === MAX ? "-translate-x-full" : n && "-translate-x-1/2")} style={{ left: `${(n / MAX) * 100}%` }}>
              {n === MAX ? `${n} epochs` : n}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Slide label="Epochs" min={5} max={MAX} step={5} value={epochs} shown={String(epochs)} onChange={setEpochs} />
        <p className="text-sm text-pg-muted">
          Each of the {photos} training photos is studied <strong className="text-pg-text">{epochs} times</strong>.
        </p>
        <ul className="grid grid-cols-2 gap-3">
          {LINES.map((l) => (
            <li key={l.name} className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
              <span className="block text-2xl font-bold tabular-nums" style={{ color: l.color }}>
                {Math.round(l.score(epochs))}% <span className="text-base font-semibold">right</span>
              </span>
              <span className="block text-sm">{l.name}</span>
              <span className="block text-xs text-pg-muted">{l.detail}</span>
              <svg viewBox="0 0 40 4" className="mt-2 h-1 w-10" aria-hidden="true">
                <line x1="0" x2="40" y1="2" y2="2" stroke={l.color} strokeWidth="3" strokeDasharray={l.dash} />
              </svg>
            </li>
          ))}
        </ul>
        <p role="status" className="min-h-[4.5rem] text-sm sm:min-h-[3.5rem]">
          <strong>{ZONES[zone].name}.</strong> {ZONES[zone].say}
        </p>
        <p className="text-xs text-pg-muted">This is an example. The right number is different for every set of photos.</p>
      </div>
    </div>
  );
};
