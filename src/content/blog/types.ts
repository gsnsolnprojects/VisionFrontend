/**
 * Blog post format. Each post lives in its own file under ./posts and is listed in ./posts/index.ts.
 * Keep these files free of "@/" imports: vite.config.ts reads them to build sitemap.xml.
 *
 * Text in `p`, `list`, `callout` and `table` blocks may use **bold** for emphasis and
 * [text](/blogs/slug) to link to another page of this site.
 */

export type BlogAudience = "students" | "engineers" | "professionals" | "corporate";

/** Which drawing the cover shows (see src/components/blog/BlogCover.tsx) */
export type BlogCoverArt = "eye" | "labels" | "models" | "dataset" | "inspector" | "metrics" | "costs" | "pilot" | "projects" | "augment" | "versus";

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean; /** First number of an ordered list (default 1) */ start?: number }
  | { type: "callout"; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  /** Picture or diagram inside the post, served from /public/blog/inline. width and height are its real size in pixels. */
  | { type: "image"; src: string; width: number; height: number; alt: string; caption?: string }
  /** Block diagram: boxes joined by arrows */
  | { type: "flow"; steps: { title: string; text: string }[] };

export interface BlogPost {
  /** Address of the post: /blogs/<slug> */
  slug: string;
  title: string;
  /** Shown on search results (about 150 characters) */
  description: string;
  /** One or two lines shown on the cards */
  excerpt: string;
  audience: BlogAudience;
  /** YYYY-MM-DD */
  date: string;
  readMinutes: number;
  cover: BlogCoverArt;
  /** Cover photo served from /public, e.g. "/blog/computer-vision.webp". Shown instead of the drawing. */
  image?: string;
  /** Describes the cover photo for screen readers and search engines */
  imageAlt?: string;
  /** "station": end with the Vision-M Station call to action instead of the one for the audience */
  cta?: "station";
  body: BlogBlock[];
  faqs: { q: string; a: string }[];
}
