/**
 * Photos for the landing page's industry tabs, in the same order as INDUSTRIES in LandingV2.
 * Each shows one defect; `box` marks it, in pixels of the original 1672 x 941 picture.
 * The pictures are AI-made, so the section labels them as illustrative.
 */

const W = 1672;
const H = 941;

const PHOTOS: { src: string; alt: string; box: [x: number, y: number, w: number, h: number] }[] = [
  { src: "/landing/automotive.webp", alt: "Three steel flange nuts, the middle one with a scratch and a dent", box: [735, 388, 230, 140] },
  { src: "/landing/electronics.webp", alt: "Circuit board with one missing component and two bare solder pads", box: [762, 430, 176, 112] },
  { src: "/landing/pharma.webp", alt: "Five medicine bottles, the middle one with a crooked, peeling label", box: [704, 396, 278, 264] },
  { src: "/landing/food.webp", alt: "Five drink cans on a conveyor, the middle one dented", box: [800, 332, 184, 200] },
  { src: "/landing/plastics.webp", alt: "Four plastic gears, one with missing teeth", box: [922, 268, 236, 90] },
  { src: "/landing/textiles.webp", alt: "Patterned woven fabric with broken, pulled threads", box: [690, 380, 246, 136] },
];

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** All photos stay mounted so switching tabs shows the next one at once. */
export const IndustryPhoto = ({ index }: { index: number }) => {
  const [x, y, w, h] = (PHOTOS[index] ?? PHOTOS[0]).box;
  return (
    <div className="industry-photo">
      {PHOTOS.map((p, i) => (
        <img
          key={p.src}
          src={p.src}
          alt={i === index ? p.alt : ""}
          aria-hidden={i !== index}
          className={i === index ? "active" : ""}
          width={W}
          height={H}
          loading="lazy"
          decoding="async"
        />
      ))}
      <div className="roi" aria-hidden="true" style={{ left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) }}>
        <span>EXAMPLE DEFECT</span>
      </div>
      <span className="art-label">ILLUSTRATIVE IMAGE</span>
    </div>
  );
};
