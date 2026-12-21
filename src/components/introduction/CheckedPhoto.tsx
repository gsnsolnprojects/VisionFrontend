import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** A 4:3 photo that starts plain. Once checked, a line scans over it and the AI's answer appears. */

const WIDTH = 1000;
const HEIGHT = 750;

// The same in every colour theme, and on every photo: a theme's own accent may not show on some of them
const MARK = "#22d3ee";
const EDGE = "#141414";
const BAD = "#dc2626";

/** Seconds the scanning line takes to cross the photo, before the answer appears */
const SCAN = 0.8;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The marks, drawn on a 1000 x 750 photo */
export const Marks: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
    {children}
  </svg>
);

/** One answer for the whole photo */
export const WholePhotoMark: React.FC<{ label: string }> = ({ label }) => {
  const width = 70 + label.length * 54;
  return (
    <>
      <rect x="12" y="12" width={WIDTH - 24} height={HEIGHT - 24} fill="none" stroke={BAD} strokeWidth="24" />
      <rect x="24" y="24" width={width} height="118" fill={BAD} />
      <text x={24 + width / 2} y="112" textAnchor="middle" fontSize="80" fontWeight="700" fill="#fff">
        {label}
      </text>
    </>
  );
};

export const BoxMark: React.FC<{ box: Box; label: string }> = ({ box: { x, y, w, h }, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={EDGE} strokeWidth="18" />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={MARK} strokeWidth="10" />
    {label && (
      <>
        <rect x={x - 5} y={y - 70} width={40 + label.length * 26.5} height="70" fill={MARK} />
        <text x={x + 12} y={y - 18} fontSize="50" fontWeight="700" fill={EDGE}>
          {label}
        </text>
      </>
    )}
  </g>
);

export const ShapeMark: React.FC<{ points: string }> = ({ points }) => (
  <g strokeLinejoin="round">
    <polygon points={points} fill="none" stroke={EDGE} strokeWidth="18" />
    <polygon points={points} fill={MARK} fillOpacity="0.6" stroke={MARK} strokeWidth="9" />
  </g>
);

/** Marks kept as a picture of their own: a heat map, or many small shapes */
export const ImageMark: React.FC<{ image: string }> = ({ image }) => (
  <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
);

interface Props {
  image: string;
  alt: string;
  checked: boolean;
  /** The answer, as marks over the photo */
  children: React.ReactNode;
  className?: string;
}

export const CheckedPhoto: React.FC<Props> = ({ image, alt, checked, children, className }) => {
  const still = useReducedMotion();
  return (
    <span className={cn("relative block aspect-[4/3] overflow-hidden bg-white", className)}>
      <img src={image} alt={alt} width={WIDTH} height={HEIGHT} className="h-full w-full object-cover" />
      {checked && (
        <motion.span
          className="absolute inset-0"
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: SCAN, duration: 0.25 }}
        >
          {children}
        </motion.span>
      )}
      {checked && !still && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 h-1 bg-[#22d3ee] shadow-[0_0_14px_4px_rgb(34_211_238/0.7)]"
          initial={{ top: "0%", opacity: 1 }}
          animate={{ top: "100%", opacity: [1, 1, 0] }}
          transition={{ top: { duration: SCAN, ease: "linear" }, opacity: { duration: SCAN, times: [0, 0.95, 1] } }}
        />
      )}
    </span>
  );
};
