import React from "react";
import { ArrowDown, ArrowRight, Calculator, RotateCcw, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Block } from "./types";
import { Visual } from "./visuals";

/** How the pieces of a study page look */

/** Text with **bold** words */
export const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-foreground">{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>))}
  </>
);

const body = "leading-relaxed text-muted-foreground md:text-[17px] md:leading-8";

export const StudyBlock: React.FC<{ block: Block }> = ({ block }) => {
  switch (block.kind) {
    case "text":
      return (
        <p className={body}>
          <Rich text={block.text} />
        </p>
      );
    case "list": {
      const Tag = block.numbered ? "ol" : "ul";
      return (
        <Tag className={cn(body, "space-y-2 pl-6 marker:font-semibold marker:text-foreground", block.numbered ? "list-decimal" : "list-disc")}>
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <Rich text={item} />
            </li>
          ))}
        </Tag>
      );
    }
    case "terms":
      return (
        <dl className="divide-y rounded-xl border bg-background/40">
          {block.items.map(([term, meaning]) => (
            <div key={term} className="gap-4 p-4 sm:grid sm:grid-cols-[13rem_1fr]">
              <dt className="font-semibold text-foreground">{term}</dt>
              <dd className="mt-0.5 text-muted-foreground sm:mt-0">
                <Rich text={meaning} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case "formula":
      return (
        <figure className="rounded-xl border border-ring/40 bg-secondary/50 px-4 py-5 text-center text-foreground" aria-label="Formula">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-base font-medium md:text-lg">
            <span className="font-semibold">{block.name}</span>
            <span>=</span>
            {block.bottom ? (
              <span className="inline-flex flex-col items-center">
                <span className="border-b-2 border-foreground px-3 pb-1">{block.top}</span>
                <span className="sr-only"> divided by </span>
                <span className="px-3 pt-1">{block.bottom}</span>
              </span>
            ) : (
              <span>{block.plain}</span>
            )}
          </div>
          {block.where && (
            <figcaption className="mt-3 space-y-0.5 text-sm text-muted-foreground">
              {block.where.map(([symbol, meaning]) => (
                <p key={meaning}>
                  {symbol && <span className="font-semibold text-foreground">{symbol}: </span>}
                  {meaning}
                </p>
              ))}
            </figcaption>
          )}
        </figure>
      );
    case "example":
      return (
        <section className="rounded-xl border bg-background/40 p-4 md:p-5" aria-label={`Example: ${block.title}`}>
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Calculator className="h-4 w-4" aria-hidden="true" /> Worked example
          </p>
          <p className="mt-1 font-semibold text-foreground">{block.title}</p>
          <ol className="mt-3 space-y-2">
            {block.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-muted-foreground">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold text-foreground" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="min-w-0 tabular-nums">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 border-t pt-3 font-semibold text-foreground">{block.answer}</p>
        </section>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border" tabIndex={0} role="region" aria-label={block.head.filter(Boolean).join(", ")}>
          <table className={cn("w-full text-left text-sm md:text-base", block.head.length > 3 && "min-w-[36rem]")}>
            <thead className="bg-secondary/60 text-foreground">
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="px-3 py-2.5 md:px-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y text-muted-foreground">
              {block.rows.map((row) => (
                <tr key={row.join("|")}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-3 py-2.5 md:px-4 align-top font-medium text-foreground">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="px-3 py-2.5 md:px-4 align-top">
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "flow":
      return (
        <div>
          <ol className="flex flex-col gap-1.5 md:flex-row md:items-stretch">
            {block.steps.map(([name, text], i) => (
              <React.Fragment key={name}>
                {i > 0 && (
                  <li aria-hidden="true" className="flex items-center justify-center text-muted-foreground">
                    <ArrowDown className="h-4 w-4 md:hidden" />
                    <ArrowRight className="hidden h-4 w-4 md:block" />
                  </li>
                )}
                <li className="min-w-0 flex-1 rounded-xl border bg-background/40 p-3">
                  <span className="block font-semibold text-foreground">{name}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                </li>
              </React.Fragment>
            ))}
          </ol>
          {block.loop && (
            <p className="mt-2 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {block.loop}
            </p>
          )}
        </div>
      );
    case "visual":
      return <Visual id={block.id} />;
    case "vision":
      return (
        <p className="flex items-start gap-3 rounded-xl bg-pg-ink p-4 text-pg-text">
          <ScanSearch className="mt-0.5 h-5 w-5 shrink-0 text-pg-accent" aria-hidden="true" />
          <span>
            <span className="font-semibold text-pg-accent">In Vision-M: </span>
            {block.text.split("**").join("")}
          </span>
        </p>
      );
  }
};
