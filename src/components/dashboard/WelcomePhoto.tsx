/** The welcome's picture: an inspection camera over a line of gears, the broken one labelled */
export const WelcomePhoto = () => (
  <div className="relative hidden overflow-hidden rounded-xl border border-pg-line sm:block">
    <img
      src="/landing/gears.webp"
      alt="Inspection camera above a conveyor with four steel gears; the one with broken teeth is labelled"
      width={1200}
      height={675}
      className="block h-auto w-full"
    />
    {/* In % of the photo, so the box stays on the broken teeth at every size */}
    <div aria-hidden className="absolute border-2 border-pg-accent" style={{ left: "60.2%", top: "66.2%", width: "9%", height: "10.4%" }}>
      <span className="absolute -left-0.5 top-full bg-pg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-pg-ink">LABELLED</span>
    </div>
    {/* Scanner line sweeping over the picture, like an inspection camera */}
    <div aria-hidden className="scan-line pointer-events-none absolute inset-x-0" />
  </div>
);
