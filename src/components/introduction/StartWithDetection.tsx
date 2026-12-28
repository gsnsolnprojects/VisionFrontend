import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { MODEL_TYPES } from "./modelTypes";
import { DetectedPack } from "./PackPhoto";
import { StatusTag } from "./StatusTag";

/** Why object detection comes first, and the way ahead */

const REASONS = [
  { title: "It tells you what and where", text: "That's enough to catch many kinds of defects." },
  { title: "Boxes are quick to draw", text: "Much quicker than tracing the exact shape of every defect." },
  { title: "It's the base for the rest", text: "Photos, labels, training, testing: what you learn here helps with every type of vision AI." },
];

const PATH: { title: string; text: string; state: "done" | "next" | "later" }[] = [
  { title: "Introduction", text: "You know what vision AI can do.", state: "done" },
  { title: "Beginner", text: "Every step of AI inspection, explained on real photos.", state: "next" },
  { title: "Moderate", text: "Practise on GSN's photos: label them and train a real model.", state: "later" },
  { title: "Advanced", text: "Your own project, with your own photos.", state: "later" },
];

export const StartWithDetection: React.FC = () => {
  const soon = MODEL_TYPES.filter((t) => t.status === "soon");
  return (
    <div className="space-y-6">
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
        <DetectedPack />
        <ul className="space-y-4">
          {REASONS.map(({ title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pg-ink text-pg-accent">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-foreground">{title}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <section aria-labelledby="path-heading">
        <h2 id="path-heading" className="text-sm font-semibold text-foreground">
          Your path
        </h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PATH.map(({ title, text, state }) => (
            <li key={title} className={cn("rounded-xl border p-4", state === "next" ? "border-ring bg-secondary/60" : "bg-card")}>
              <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                {title}
                {state === "done" && <Check className="h-4 w-4 text-success" aria-label="Done" />}
                {state === "next" && (
                  <span className="rounded-full bg-pg-ink px-2 py-0.5 text-[11px] font-semibold text-pg-accent">Next</span>
                )}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {soon.length > 0 && (
        <section aria-labelledby="more-heading">
          <h2 id="more-heading" className="text-sm font-semibold text-foreground">
            More types are coming to the Playground
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {soon.map(({ id, name, Icon, status }) => (
              <li key={id} className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-medium text-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
                {name} <StatusTag status={status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
