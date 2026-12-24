import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { VM2_CSS } from "@/components/landing/vm2Styles";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { usePageMeta } from "@/components/blog/PublicPageLayout";

/**
 * Hidden video pages for the Vision-M Station brochure (links + QR codes in the printed PDF).
 * Not in the menu or the sitemap, and marked noindex, so only people with the link reach them.
 * Videos live in public/videos/.
 */
interface StationVideo {
  slug: string;
  eyebrow: string;
  title: string;
  text: string;
  file: string;
}

const VIDEOS: StationVideo[] = [
  {
    slug: "biscuit",
    eyebrow: "Food · biscuit line",
    title: "Broken biscuit, caught and rejected",
    text: "A broken biscuit is flagged as it passes the camera and blown off the line into the reject bin, before dispatch.",
    file: "biscuit-inspection",
  },
  {
    slug: "gear",
    eyebrow: "Automotive · gear line",
    title: "Broken gear tooth, caught and rejected",
    text: "A gear with a broken tooth is flagged and pushed into the reject bin, before dispatch.",
    file: "gear-inspection",
  },
  {
    slug: "bottle-cap",
    eyebrow: "Bottling line",
    title: "Missing cap, caught and rejected",
    text: "A bottle with no cap is flagged at the camera and pushed off into the reject bin, before dispatch.",
    file: "bottle-cap-inspection",
  },
  {
    slug: "nail",
    eyebrow: "Metal parts · nail line",
    title: "Faulty nails, caught and rejected",
    text: "Nails with a small head, a short length or no point are flagged by two cameras and blown into the reject bin, before dispatch.",
    file: "nail-inspection",
  },
  {
    slug: "pcb",
    eyebrow: "Electronics · circuit board line",
    title: "Missing component, caught and rejected",
    text: "A circuit board with a missing component is flagged as it passes the camera and pushed into the reject tray, before dispatch.",
    file: "pcb-inspection",
  },
  {
    slug: "label",
    eyebrow: "Packaging · label printing line",
    title: "Misprinted label, caught and rejected",
    text: "Labels with smudged print, a missing date or shifted colours are flagged by the camera and dropped into the reject bin, before dispatch.",
    file: "label-inspection",
  },
];

const PHONE = "+91 77388 63939";
const WHATSAPP = `https://wa.me/917304611352?text=${encodeURIComponent("Hi, I'd like a live demo of Vision-M Station.")}`;

const WATCH_CSS = `
.vm2 .watch { max-width: 980px; margin: 0 auto; padding: 40px 24px 72px; }
.vm2 .watch h1 { font-size: clamp(26px, 4vw, 40px); line-height: 1.15; margin: 8px 0 0; }
.vm2 .watch .eyebrow-w { font: 12px monospace; text-transform: uppercase; letter-spacing: .12em; color: var(--muted); }
.vm2 .watch video { width: 100%; aspect-ratio: 16 / 9; background: #111; border-radius: 6px; margin-top: 22px; display: block; }
.vm2 .watch .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }
.vm2 .watch .more { margin-top: 48px; border-top: 1px solid var(--line); padding-top: 24px; }
.vm2 .watch .more-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; margin-top: 14px; }
.vm2 .watch .more-grid a { display: block; border: 1px solid var(--line); border-radius: 5px; overflow: hidden; background: white; }
.vm2 .watch .more-grid img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; }
.vm2 .watch .more-grid span { display: block; padding: 10px 12px; font-size: 13px; font-weight: 600; }
.vm2 .watch .note { font-size: 12px; }
.vm2 .watch-head { border-bottom: 1px solid var(--line); }
.vm2 .watch-head .wrap { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; max-width: 980px; margin: 0 auto; }
`;

const WatchPage = () => {
  const { slug } = useParams();
  const video = VIDEOS.find((v) => v.slug === slug);

  usePageMeta({
    title: video ? `${video.title} | Vision-M Station` : "Vision-M Station",
    description: video?.text ?? "Vision-M Station: AI visual inspection for production lines.",
    path: `/watch/${slug ?? ""}`,
    image: video ? `/videos/${video.file}-poster.jpg` : undefined,
  });

  // Keep these pages out of search results; light theme like the other public pages
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    const root = document.documentElement;
    const hadDark = root.classList.contains("dark");
    root.classList.remove("dark");
    return () => {
      meta.remove();
      if (hadDark) root.classList.add("dark");
    };
  }, []);

  const others = VIDEOS.filter((v) => v.slug !== slug);

  return (
    <div className="vm2">
      <style>{VM2_CSS + WATCH_CSS}</style>
      <div className="watch-head">
        <div className="wrap">
          <Link className="brand" to="/">
            Vision-M<span></span>
          </Link>
          <span className="tiny">Vision-M Station · by GSN Solutions</span>
        </div>
      </div>

      <main className="watch">
        {video ? (
          <>
            <div className="eyebrow-w">{video.eyebrow}</div>
            <h1>{video.title}</h1>
            <video
              key={video.file}
              src={`/videos/${video.file}.mp4`}
              poster={`/videos/${video.file}-poster.jpg`}
              controls
              autoPlay
              muted
              playsInline
              preload="metadata"
            />
            <p>{video.text}</p>
            <p className="tiny note">3D animation for illustration.</p>
          </>
        ) : (
          <>
            <h1>Video not found</h1>
            <p>This link doesn't match a video. Here are the Vision-M Station videos:</p>
          </>
        )}

        <div className="actions">
          <a className="btn lime" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
            Book a live demo on WhatsApp
          </a>
          <a className="btn light" href={`tel:${PHONE.replace(/\s/g, "")}`}>
            Call {PHONE}
          </a>
          <Link className="btn light" to="/">
            Visit Vision-M
          </Link>
        </div>

        <section className="more">
          <div className="eyebrow-w">More Vision-M Station videos</div>
          <div className="more-grid">
            {others.map((v) => (
              <Link key={v.slug} to={`/watch/${v.slug}`}>
                <img src={`/videos/${v.file}-poster.jpg`} alt={v.title} loading="lazy" />
                <span>{v.title}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <WhatsAppButton />
    </div>
  );
};

export default WatchPage;
