import React, { useState } from "react";
import { PackageX, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Board, Remember, Slide, TryIt } from "./lessonKit";
import { Talk, type Scene, type TellingProps } from "./Talk";

/**
 * Lesson 10: the confidence setting on real findings. GSN's circuit board model marked these twelve spots
 * on boards it didn't learn from; the ones that aren't real are harmless parts of the board's design.
 */
const SPOTS: { name: string; sure: number; real: boolean; box: [number, number, number, number] }[] = [
  { name: "spurious copper", sure: 82, real: true, box: [34.4, 41.8, 31.2, 16.3] },
  { name: "open circuit", sure: 21, real: true, box: [44.0, 41.3, 12.0, 17.3] },
  { name: "spur", sure: 12, real: false, box: [41.9, 34.4, 16.2, 31.2] },
  { name: "open circuit", sure: 8, real: true, box: [43.8, 40.9, 12.3, 18.1] },
  { name: "spur", sure: 60, real: true, box: [38.2, 34.4, 23.5, 31.2] },
  { name: "missing hole", sure: 11, real: false, box: [41.6, 39.4, 16.9, 21.1] },
  { name: "short", sure: 30, real: true, box: [38.2, 38.1, 23.6, 23.9] },
  { name: "missing hole", sure: 86, real: true, box: [38.2, 34.4, 23.7, 31.2] },
  { name: "spur", sure: 14, real: true, box: [41.2, 35.6, 17.7, 28.8] },
  { name: "missing hole", sure: 11, real: false, box: [42.8, 39.8, 14.4, 20.4] },
  { name: "open circuit", sure: 44, real: true, box: [43.6, 40.9, 12.9, 18.2] },
  { name: "mouse bite", sure: 72, real: true, box: [45.0, 34.4, 10.1, 31.2] },
];
const REAL = SPOTS.filter((s) => s.real).length;

const Spots: React.FC = () => {
  const [need, setNeed] = useState(50);
  const shown = SPOTS.filter((s) => s.sure >= need);
  const found = shown.filter((s) => s.real).length;
  const alarms = shown.length - found;
  const missed = REAL - found;
  const verdict =
    shown.length === 0
      ? "Nothing is shown at all. The model is never this sure, so every defect goes past you."
      : alarms === 0 && missed <= 1
      ? "No false alarms, and only one defect missed. For these boards this is a good setting, but it still isn't perfect."
      : missed === 0
        ? "Every defect is found. The price is three false alarms, so someone has to look at good boards too."
        : missed >= 5
          ? "You only hear about the clearest ones. Most defects go straight past you."
          : alarms > 0
            ? "It speaks up easily: more defects found, but harmless spots are marked too."
            : "No false alarms. But the harder defects are staying silent.";
  return (
    <Board className="space-y-5">
      <TryIt>Move the slider and watch which findings stay.</TryIt>
      <Slide label="Show a finding when the model is at least this sure" min={5} max={95} value={need} shown={`${need}%`} ends={["Speaks up easily", "Only when very sure"]} onChange={setNeed} />
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          { value: found, text: "defects found", color: "text-[#4ade80]" },
          { value: missed, text: "defects missed", color: "text-[#fca5a5]" },
          { value: alarms, text: "false alarms", color: "text-[#fbbf24]" },
        ].map(({ value, text, color }) => (
          <div key={text} className="flex flex-col-reverse rounded-xl border border-pg-line bg-pg-ink2 p-2.5">
            <dt className="text-xs text-pg-muted">{text}</dt>
            <dd className={cn("text-2xl font-bold tabular-nums", color)}>{value}</dd>
          </div>
        ))}
      </dl>
      <p role="status" className="min-h-[3rem] text-sm md:text-base">
        {verdict}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SPOTS.map((s, i) => {
          const on = s.sure >= need;
          const color = s.real ? "#22c55e" : "#f59e0b";
          return (
            <li key={i} className={cn("overflow-hidden rounded-xl border transition-colors", on ? "border-pg-line" : s.real ? "border-dashed border-[#ef4444]" : "border-pg-line/50")}>
              <div className="relative">
                <img
                  src={`/playground/beginner/spot-${i + 1}.jpg`}
                  alt={`${s.real ? "A real defect" : "A harmless spot"} marked as ${s.name}, ${s.sure}% sure`}
                  width={400}
                  height={300}
                  className={cn("block aspect-[4/3] w-full object-cover transition-opacity motion-reduce:transition-none", !on && "opacity-35")}
                />
                {on && <span aria-hidden="true" className="absolute border-2" style={{ left: `${s.box[0]}%`, top: `${s.box[1]}%`, width: `${s.box[2]}%`, height: `${s.box[3]}%`, borderColor: color }} />}
              </div>
              <div className="flex items-center justify-between gap-2 bg-pg-ink2 px-2.5 py-1.5 text-xs">
                <span className="font-semibold" style={{ color: on ? (s.real ? "#4ade80" : "#fbbf24") : s.real ? "#fca5a5" : "var(--pg-muted-c)" }}>
                  {on ? (s.real ? "Found" : "False alarm") : s.real ? "Missed" : "Stays quiet"}
                </span>
                <span className="whitespace-nowrap tabular-nums text-pg-text">
                  {s.sure}%<span className="hidden sm:inline"> sure</span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-pg-muted">
        Real findings of GSN&apos;s circuit board model, chosen to show easy and hard cases. The three false alarms are a normal part of these boards.
      </p>
    </Board>
  );
};

/** Three of the spots: very sure, half sure, and hardly sure at all */
const SURE = [
  { i: 7, says: "“That's a missing hole. No doubt.”" },
  { i: 10, says: "“I think this track is broken.”" },
  { i: 2, says: "“Maybe there's something here?”" },
];

const HowSure: React.FC = () => (
  <ul className="grid gap-4 sm:grid-cols-3">
    {SURE.map(({ i, says }) => {
      const s = SPOTS[i];
      return (
        <li key={i} className="overflow-hidden rounded-xl border bg-card">
          <div className="relative">
            <img src={`/playground/beginner/spot-${i + 1}.jpg`} alt={`A spot on a circuit board, marked as ${s.name}`} width={400} height={300} className="block aspect-[4/3] w-full object-cover" />
            <span aria-hidden="true" className="absolute border-2 border-[#f59e0b]" style={{ left: `${s.box[0]}%`, top: `${s.box[1]}%`, width: `${s.box[2]}%`, height: `${s.box[3]}%` }} />
          </div>
          <div className="p-4">
            <p className="flex items-baseline justify-between gap-2 text-foreground">
              <span className="text-sm">Confidence</span>
              <span className="text-2xl font-bold tabular-nums">{s.sure}%</span>
            </p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-foreground" style={{ width: `${s.sure}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{says}</p>
          </div>
        </li>
      );
    })}
  </ul>
);

const WhichMistake: React.FC = () => (
  <ul className="grid gap-3 md:grid-cols-2">
    {[
      { Icon: PackageX, title: "A bad part gets out", text: "For medicines, brakes or food, a missed defect can hurt someone. Set the limit low, and let people check a few extra alarms.", set: "Lower the limit" },
      { Icon: Trash2, title: "Good parts get thrown away", text: "When a missed scratch does no harm but every rejected part costs money, set the limit higher.", set: "Raise the limit" },
    ].map(({ Icon, title, text, set }) => (
      <li key={title} className="rounded-xl border bg-card p-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-pg-ink text-pg-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
        <p className="mt-2 inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground">{set}</p>
      </li>
    ))}
  </ul>
);

export const ConfidenceStep: React.FC<TellingProps> = (telling) => {
  const scenes: Scene[] = [
    {
      title: "Every answer comes with a number",
      more: ["confidence"],
      say: [
        "Ask a friend a question, and you hear how sure they are: “definitely”, “I think so”, “maybe”. A model tells you with a number, called its confidence.",
        "These are real answers from GSN's circuit board model. Would you stop the line for all three?",
      ],
      show: <HowSure />,
      next: "Which ones should I believe?",
    },
    {
      title: "You set the limit",
      more: ["confidence"],
      say: ["You decide how sure the model has to be. Anything below your limit is ignored. It sounds simple, but see what happens when you move it."],
      show: <Spots />,
      next: "So where should I put it?",
    },
    {
      title: "Which mistake costs you more?",
      more: ["confidence", "errors"],
      say: ["No setting is perfect, so choose the mistake you can live with. Vision-M starts at 25%, and you can change it when you test your model."],
      show: (
        <div className="space-y-4">
          <WhichMistake />
          <Remember>a low limit finds more but raises more false alarms. A high limit is quieter but misses more.</Remember>
        </div>
      ),
    },
  ];
  return <Talk scenes={scenes} {...telling} />;
};
