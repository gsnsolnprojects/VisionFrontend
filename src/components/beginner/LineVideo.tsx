import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Camera, Cpu, Hand, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const FOLDER = "/playground/beginner/";

/** Names on the video itself, each pointing at its machine. Places are in % of the picture. */
type Label = { Icon: typeof Camera; text: string; at: React.CSSProperties; arrow: string };
/** The camera above the belt, for products that lie flat */
const FROM_ABOVE: Label[] = [
  { Icon: Camera, text: "The eye", at: { left: "45%", top: "16%", transform: "translateY(-50%)" }, arrow: "-left-1 top-1/2 -translate-y-1/2" },
  { Icon: Cpu, text: "The brain", at: { left: "16%", bottom: "min(87%, calc(100% - 23px))", transform: "translateX(-50%)" }, arrow: "-bottom-1 left-1/2 -translate-x-1/2" },
  { Icon: Hand, text: "The hand", at: { right: "28%", top: "91%", transform: "translateY(-50%)" }, arrow: "-right-1 top-1/2 -translate-y-1/2" },
];
const LABELS: Record<string, Label[]> = {
  "line-pcb": FROM_ABOVE,
  "line-blister": FROM_ABOVE,
  "line-nails": FROM_ABOVE,
  "line-caps": [
    { Icon: Camera, text: "The eye", at: { right: "48.5%", top: "86%", transform: "translateY(-50%)" }, arrow: "-right-1 top-1/2 -translate-y-1/2" },
    { Icon: Cpu, text: "The brain", at: { left: "19%", bottom: "min(87%, calc(100% - 23px))", transform: "translateX(-50%)" }, arrow: "-bottom-1 left-1/2 -translate-x-1/2" },
    { Icon: Hand, text: "The hand", at: { left: "84%", top: "77%", transform: "translateX(-50%)" }, arrow: "-top-1 left-1/2 -translate-x-1/2" },
  ],
};

/** A silent, repeating video of a factory line. It can be paused, and waits for a tap if motion is reduced. */
export const LineVideo: React.FC<{ name: string; alt: string; speed?: number; children?: React.ReactNode }> = ({ name, alt, speed = 1, children }) => {
  const still = !!useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (video.current) video.current.playbackRate = speed;
  }, [speed]);
  useEffect(() => {
    if (!still) video.current?.play().catch(() => undefined);
  }, [still, name]);

  const labels = LABELS[name];

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-pg-line bg-pg-ink">
      <video
        ref={video}
        src={`${FOLDER}${name}.mp4`}
        poster={`${FOLDER}${name}.jpg`}
        width={1280}
        height={600}
        muted
        loop
        playsInline
        preload="auto"
        role="img"
        aria-label={alt}
        className="block h-auto w-full"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => (e.currentTarget.playbackRate = speed)}
      />
      {labels?.map(({ Icon, text, at, arrow }) => (
        <span
          key={text}
          aria-hidden="true"
          style={at}
          className="pointer-events-none absolute flex items-center gap-1 whitespace-nowrap rounded-md bg-pg-accent px-1.5 py-0.5 text-[10px] font-semibold text-pg-ink shadow-md sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm md:text-base"
        >
          <span className={cn("absolute h-2 w-2 rotate-45 bg-pg-accent sm:h-2.5 sm:w-2.5", arrow)} />
          <Icon className="relative h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5" />
          <span className="relative">{text}</span>
        </span>
      ))}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause the video" : "Play the video"}
        className={cn("absolute bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent", labels ? "left-3" : "right-3")}
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
      </button>
      {children}
    </div>
  );
};
