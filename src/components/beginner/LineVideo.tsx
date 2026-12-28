import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";

const FOLDER = "/playground/beginner/";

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
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause the video" : "Play the video"}
        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-pg-accent"
      >
        {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
      </button>
      {children}
    </div>
  );
};
