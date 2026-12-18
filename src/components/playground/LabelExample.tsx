import React, { useEffect, useRef, useState } from "react";
import { Eye, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * The eye on a label in Learn to label: shows what that defect looks like, only when asked. Click
 * keeps it open; with a mouse, resting on the eye gives a quick look.
 */

/**
 * Close-ups of the circuit board defects, each with the same spot on a good board. The defect is in
 * the middle. They come from photos that are never practice photos, so they give no answers away.
 */
const CLOSE_UPS: Record<string, string> = {
  missinghole: "missing-hole",
  mousebite: "mouse-bite",
  opencircuit: "open-circuit",
  short: "short",
  spur: "spur",
  spuriouscopper: "spurious-copper",
};

/** A class's close-ups, by its name in lower case with letters only; null when there are none */
export function closeUpsOf(name: string): { defect: string; good: string } | null {
  const file = CLOSE_UPS[name.toLowerCase().replace(/[^a-z]/g, "")];
  return file ? { defect: `/playground/examples/${file}-defect.jpg`, good: `/playground/examples/${file}-good.jpg` } : null;
}

/** Ring around the defect; x, y and r in 0-1 units of a square picture */
export const DefectRing: React.FC<{ x?: number; y?: number; r?: number }> = ({ x = 0.5, y = 0.5, r = 0.23 }) => (
  <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
    <circle cx={x * 100} cy={y * 100} r={r * 100} fill="none" stroke="#000" strokeOpacity={0.55} strokeWidth={4} />
    <circle cx={x * 100} cy={y * 100} r={r * 100} fill="none" stroke="#fff" strokeWidth={2} />
  </svg>
);

const OPEN_DELAY_MS = 150;
const CLOSE_DELAY_MS = 200;

/** The example on screen: only one shows at a time */
let shown: { close: () => void; pinned: boolean } | null = null;

export const LabelExample: React.FC<{
  name: string;
  hint?: string;
  color: string;
  /** Square pictures; made only once the example is opened */
  defect: () => React.ReactNode;
  good?: () => React.ReactNode;
  /** The eye was clicked */
  onUsed?: () => void;
  className?: string;
}> = ({ name, hint, color, defect, good, onUsed, className }) => {
  const [open, setOpen] = useState(false);
  /** pinned: clicked open, so it stays when the mouse leaves */
  const self = useRef({ close: () => setOpen(false), pinned: false });
  const timer = useRef<number>();
  useEffect(() => {
    const me = self.current;
    return () => {
      window.clearTimeout(timer.current);
      if (shown === me) shown = null;
    };
  }, []);

  const show = (pinned: boolean) => {
    if (shown && shown !== self.current) shown.close();
    self.current.pinned = pinned;
    shown = self.current;
    setOpen(true);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    if (shown === self.current) shown = null;
    setOpen(false);
  };
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (open) return;
    timer.current = window.setTimeout(() => {
      // A quick look never replaces an example the student clicked open
      if (!shown?.pinned) show(false);
    }, OPEN_DELAY_MS);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (!self.current.pinned) timer.current = window.setTimeout(close, CLOSE_DELAY_MS);
  };
  // Beside the labels when they sit to the right of the photo, under the eye on small screens
  const side = window.matchMedia("(min-width: 1024px)").matches ? "left" : "bottom";

  return (
    <Popover open={open} onOpenChange={(next) => !next && close()}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`See what ${name} looks like`}
          onPointerEnter={enter}
          onPointerLeave={leave}
          onClick={(e) => {
            // Opened and closed here: a click during a quick look keeps it open
            e.preventDefault();
            window.clearTimeout(timer.current);
            if (open && self.current.pinned) return close();
            show(true);
            onUsed?.();
          }}
          className={cn(
            "rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            open && "bg-secondary text-foreground",
            className
          )}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={side === "left" ? "start" : "end"}
        sideOffset={10}
        collisionPadding={12}
        aria-label={`What ${name} looks like`}
        // While it fades out it must not catch the mouse meant for another eye
        className="w-[min(24rem,calc(100vw-1.5rem))] rounded-xl p-4 data-[state=closed]:pointer-events-none"
        onPointerEnter={() => open && window.clearTimeout(timer.current)}
        onPointerLeave={leave}
        // A quick look leaves the keyboard focus where it was
        onOpenAutoFocus={(e) => !self.current.pinned && e.preventDefault()}
        onCloseAutoFocus={(e) => !self.current.pinned && e.preventDefault()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: color }} />
              {name}
            </p>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
          </div>
          <button
            type="button"
            aria-label="Close example"
            onClick={close}
            className="-mr-1 -mt-1 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className={cn("mt-3 grid gap-3", good && "grid-cols-2")}>
          <figure>
            <div className="relative aspect-square overflow-hidden rounded-lg border bg-secondary">{defect()}</div>
            <figcaption className="mt-1.5 text-center text-xs font-medium text-destructive">Defect</figcaption>
          </figure>
          {good && (
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-lg border bg-secondary">{good()}</div>
              <figcaption className="mt-1.5 text-center text-xs font-medium text-success">Good</figcaption>
            </figure>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
