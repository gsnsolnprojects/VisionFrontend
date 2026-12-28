import React from "react";
import { Lightbulb } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Concept } from "./concepts";

/** Moderate: a button for each idea in this step, which opens its explanation */
export const ConceptButtons: React.FC<{ concepts: Concept[] }> = ({ concepts }) => (
  <div className="flex flex-wrap items-center gap-2" role="group" aria-label="What the words in this step mean">
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
      <Lightbulb className="h-4 w-4" aria-hidden="true" /> What does it mean?
    </span>
    {concepts.map(({ name, text }) => (
      <Popover key={name}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-ring focus:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-ring data-[state=open]:bg-secondary"
          >
            {name}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-72">
          <p className="text-sm font-semibold text-foreground">{name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{text}</p>
        </PopoverContent>
      </Popover>
    ))}
  </div>
);
