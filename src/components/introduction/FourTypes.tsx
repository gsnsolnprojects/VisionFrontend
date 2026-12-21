import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { APPLE_HEAT, ApplePhoto } from "./ApplePhoto";
import { MODEL_TYPES, type ModelType, type ModelTypeId } from "./modelTypes";
import { StatusTag } from "./StatusTag";

/** The four main types of AI model side by side. Tapping one checks the same apple with it and shows how it works. */

const HowItWorks: React.FC<{ type: ModelType }> = ({ type }) => (
  <div className="rounded-2xl border border-ring bg-card p-4 sm:p-6">
    <div className="grid items-start gap-5 md:grid-cols-[1fr_1.35fr] md:gap-7">
      <ApplePhoto type={type.id} checked className="rounded-xl border" />
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-foreground md:text-xl">How {type.name.toLowerCase()} works</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          It answers the question: <span className="font-semibold text-foreground">{type.question}</span>
        </p>
        <ol className="mt-4 space-y-3">
          {[
            ["You give it", type.give],
            ["It learns", type.learns],
            ["It answers", type.answer],
          ].map(([title, text], i) => (
            <li key={title} className="flex gap-3 text-sm">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pg-ink text-xs font-bold text-pg-accent" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold text-foreground">{title}</span>
                <span className="block text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ol>
        <dl className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">Good for</dt>
            <dd className="text-foreground">{type.goodFor}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted-foreground">Model names you&apos;ll hear</dt>
            <dd className="text-foreground">{type.models}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
);

export const FourTypes: React.FC = () => {
  const [open, setOpen] = useState<ModelTypeId | null>(null);
  const [seen, setSeen] = useState<Set<ModelTypeId>>(new Set());
  const panel = useRef<HTMLLIElement>(null);

  // Ready before it is asked for, so the answer appears as soon as the scan ends
  useEffect(() => {
    new Image().src = APPLE_HEAT;
  }, []);

  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const toggle = (id: ModelTypeId) => {
    setOpen(id === open ? null : id);
    setSeen((prev) => new Set(prev).add(id));
  };

  // The path through the types: the one to start with, then the rest
  const path = [...MODEL_TYPES].sort((a, b) => Number(b.status === "start") - Number(a.status === "start"));

  return (
    <div>
      {/* The open panel follows its card on a phone, and goes below the cards when they sit side by side */}
      <ul className="grid grid-flow-row-dense gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODEL_TYPES.map((type, i) => {
          const on = type.id === open;
          const checked = seen.has(type.id);
          return (
            <React.Fragment key={type.id}>
              <li>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => toggle(type.id)}
                  className={cn(
                    "flex h-full w-full overflow-hidden rounded-xl border bg-card text-left transition-colors hover:border-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-col",
                    on && "border-ring ring-1 ring-ring"
                  )}
                >
                  <span className="flex w-[38%] shrink-0 items-center bg-white sm:w-full">
                    <ApplePhoto type={type.id} checked={seen.has(type.id)} className="w-full" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
                    <span className="font-semibold leading-snug text-foreground">
                      {i + 1}. {type.name}
                    </span>
                    <span className="mt-1 flex-1 text-sm text-muted-foreground">{type.does}</span>
                    <span className="mt-2.5 flex text-sm font-semibold text-foreground">
                      {checked ? (
                        <span className="inline-flex items-center gap-1">
                          How it works
                          <ChevronDown className={cn("h-4 w-4 transition-transform", on && "rotate-180")} aria-hidden="true" />
                        </span>
                      ) : (
                        <span className="flex items-start gap-1.5 motion-safe:animate-pulse">
                          <ScanSearch className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          Tap to check this apple
                        </span>
                      )}
                    </span>
                    <span className="mt-2.5 flex">
                      <StatusTag status={type.status} />
                    </span>
                  </span>
                </button>
              </li>
              {on && (
                <li ref={panel} className="scroll-mb-4 scroll-mt-24 sm:col-span-full lg:order-last">
                  <HowItWorks type={type} />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground" role="status">
        {seen.size === 0
          ? "Each type checks the same apple. Tap all four to see how their answers differ."
          : seen.size === MODEL_TYPES.length
            ? "Same apple, four different answers. Next, see if you can pick the right one for a job."
            : `${seen.size} of ${MODEL_TYPES.length} types opened`}
      </p>

      <section className="mt-5 rounded-2xl border border-pg-line bg-pg-ink p-5 text-pg-text" aria-labelledby="types-path">
        <h2 id="types-path" className="font-semibold">
          You&apos;ll explore these types here in the Playground
        </h2>
        <ol className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {path.map(({ id, name, status, Icon }, i) => (
            <li key={id} className="flex items-center gap-2 text-sm">
              {i > 0 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-pg-muted sm:block" aria-hidden="true" />}
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border border-pg-line px-3 py-2 font-medium",
                  status === "start" && "border-pg-accent bg-pg-accent text-pg-ink"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {name}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-pg-muted">
          You&apos;ll start with object detection, the type you&apos;ll use to build your first AI model.
          {path.some((t) => t.status === "soon") && " The other types are coming soon."}
        </p>
      </section>
    </div>
  );
};
