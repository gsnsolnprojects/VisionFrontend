import React from "react";

/** Colours, words and small pieces the study diagrams share */

export const ACCENT = "var(--pg-accent-c)";
export const SECOND = "var(--pg-second-c)";
export const MUTED = "var(--pg-muted-c)";
export const GOOD = "#22c55e";
export const BAD = "#f87171";
export const pct = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)}%`);
export const count = (n: number) => n.toLocaleString("en-IN");

export const Two: React.FC<{ children: React.ReactNode }> = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 sm:items-center md:grid-cols-[1.25fr_1fr]">{children}</div>;
export const Say: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p role="status" className="text-sm md:text-base">
    {children}
  </p>
);
export const Small: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs text-pg-muted">{children}</p>;
export const Figure: React.FC<{ value: string; label: string; note?: string }> = ({ value, label, note }) => (
  <div className="rounded-xl border border-pg-line bg-pg-ink2 p-3">
    <p className="text-2xl font-bold tabular-nums text-pg-accent">{value}</p>
    <p className="text-sm">{label}</p>
    {note && <p className="text-xs text-pg-muted">{note}</p>}
  </div>
);

export const PHOTO = "/playground/exam/nails-2.jpg";
