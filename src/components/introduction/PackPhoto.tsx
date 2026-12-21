import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const PACK = { image: "/playground/intro/pack.jpg", width: 1000, height: 690 };

// The same in every colour theme: the photo is blue, so a theme's own accent may not show on it
const MARK = "#ffd60a";
const MARK_EDGE = "#141414";

/** The three empty pockets on the photo */
const BOXES = [
  { x: 438, y: 456, w: 148, h: 180 },
  { x: 604, y: 454, w: 152, h: 180 },
  { x: 760, y: 456, w: 156, h: 186 },
];

const ALT = "A blister pack with fifteen pockets, with a box around each of the three empty ones";

const BoxMark: React.FC<(typeof BOXES)[number]> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={MARK_EDGE} strokeWidth="11" />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={MARK} strokeWidth="6" />
    <rect x={x - 3} y={y - 38} width="108" height="38" fill={MARK} />
    <text x={x + 8} y={y - 10} fontSize="28" fontWeight="700" fill={MARK_EDGE}>
      Empty
    </text>
  </g>
);

/** The photo being checked: a scanning line passes over it, and boxes appear on the empty pockets */
export const ScannedPack: React.FC = () => {
  const still = useReducedMotion();
  const loop = { duration: 6, repeat: Infinity, ease: "linear" as const };
  return (
    <div className="relative overflow-hidden rounded-2xl border border-pg-line" style={{ aspectRatio: `${PACK.width} / ${PACK.height}` }}>
      <img src={PACK.image} alt={ALT} className="absolute inset-0 h-full w-full object-cover" />
      <svg viewBox={`0 0 ${PACK.width} ${PACK.height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <motion.g
          initial={still ? false : { opacity: 0 }}
          animate={still ? { opacity: 1 } : { opacity: [0, 0, 1, 1, 0] }}
          transition={still ? undefined : { ...loop, times: [0, 0.42, 0.47, 0.95, 1] }}
        >
          {BOXES.map((b) => (
            <BoxMark key={b.x} {...b} />
          ))}
        </motion.g>
      </svg>
      {!still && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 h-1 bg-pg-scan shadow-[0_0_16px_4px_rgb(var(--pg-scan)/0.6)]"
          initial={{ top: "0%", opacity: 0 }}
          animate={{ top: ["0%", "100%", "100%"], opacity: [1, 1, 0, 0] }}
          transition={{ top: { ...loop, times: [0, 0.45, 1] }, opacity: { ...loop, times: [0, 0.44, 0.46, 1] } }}
        />
      )}
    </div>
  );
};

/** The same photo with its boxes, standing still */
export const DetectedPack: React.FC = () => (
  <div className="relative overflow-hidden rounded-2xl border bg-pg-ink" style={{ aspectRatio: `${PACK.width} / ${PACK.height}` }}>
    <img src={PACK.image} alt={ALT} className="absolute inset-0 h-full w-full object-cover" />
    <svg viewBox={`0 0 ${PACK.width} ${PACK.height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
      {BOXES.map((b) => (
        <BoxMark key={b.x} {...b} />
      ))}
    </svg>
  </div>
);
