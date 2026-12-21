import React from "react";

/** How many of a GSN sample's photos to label: fewer photos are quicker to label, copies make up the rest */
const COUNTS = [50, 80, 100, 150];

/** The counts a sample can offer: only what it has, and all of its photos when that is a different number */
export const photoCountsFor = (available: number): number[] => {
  const counts = COUNTS.filter((n) => n < available);
  return available > 0 && (counts.length === 0 || available <= COUNTS[COUNTS.length - 1]) ? [...counts, available] : counts;
};

export const PhotoCountSelect: React.FC<{
  available: number;
  value: number;
  onChange: (count: number) => void;
  disabled?: boolean;
}> = ({ available, value, onChange, disabled }) => (
  <select
    value={value}
    onChange={(e) => onChange(Number(e.target.value))}
    disabled={disabled}
    className="h-9 rounded-md border bg-card px-3 text-sm text-foreground"
    aria-label="How many photos to label"
  >
    {photoCountsFor(available).map((n) => (
      <option key={n} value={n}>
        {n === available ? `All ${n} photos` : `${n} photos`}
      </option>
    ))}
  </select>
);
