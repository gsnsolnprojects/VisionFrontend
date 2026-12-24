import { createServer, defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { BLOG_POSTS, BLOG_REDIRECTS } from "./src/content/blog/posts";

const SITE = "https://visionm.gsnsoln.in";

/** Writes sitemap.xml (public pages + every blog post) into the build output */
const sitemap = () => ({
  name: "vm-sitemap",
  apply: "build" as const,
  generateBundle(this: { emitFile: (f: { type: "asset"; fileName: string; source: string }) => void }) {
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: "/", lastmod: today },
      { loc: "/showcase", lastmod: today },
      { loc: "/blogs", lastmod: BLOG_POSTS[0]?.date ?? today },
      ...BLOG_POSTS.map((p) => ({ loc: `/blogs/${p.slug}`, lastmod: p.date })),
    ];
    const body = urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n");
    this.emitFile({
      type: "asset",
      fileName: "sitemap.xml",
      source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`,
    });
  },
});

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Writes blogs/<slug>.html for every post: the same app page, but with the post's own title, description
 * and picture, and the full article as plain HTML (src/blogStatic.tsx). WhatsApp, LinkedIn, search engines and
 * AI tools read these without running the app.
 * Hosting (Amplify) needs a rewrite above the catch-all one: /blogs/<slug> -> /blogs/<slug>.html (200).
 */
const blogPreviewPages = () => {
  let outDir = "dist";
  return {
    name: "vm-blog-preview-pages",
    apply: "build" as const,
    configResolved(config: { root: string; build: { outDir: string } }) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const vite = await createServer({
        configFile: false,
        root: __dirname,
        appType: "custom",
        logLevel: "error",
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true, include: [] },
        esbuild: { jsx: "automatic", jsxDev: false },
        resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
      });
      try {
        const page = await vite.ssrLoadModule("/src/blogStatic.tsx");
        writePages(page.renderBlogPost);
      } finally {
        await vite.close();
      }
    },
  };

  function writePages(renderBlogPost: (slug: string) => { html: string; jsonLd: string }) {
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      const ROOT = '<div id="root"></div>';
      if (!template.includes("</head>") || !template.includes(ROOT)) throw new Error("index.html has no </head> or empty #root");
      const base = template
        .replace(/<title>[\s\S]*?<\/title>\s*/, "")
        .replace(/<meta\s+(?:name="description"|property="og:[^"]*")[^>]*>\s*/g, "");
      const pages = [
        ...BLOG_POSTS.map((post) => ({ file: post.slug, post })),
        // Old addresses still work and preview as the post that replaced them
        ...Object.entries(BLOG_REDIRECTS).map(([old, slug]) => ({ file: old, post: BLOG_POSTS.find((p) => p.slug === slug) })),
      ];
      fs.mkdirSync(path.join(outDir, "blogs"), { recursive: true });
      for (const { file, post } of pages) {
        if (!post) continue;
        // JPG made by scripts/make-blog-share-images.py; not every app shows webp
        const jpg = post.image?.replace(/^\/blog\/(.+)\.webp$/, "/blog/share/$1.jpg");
        const hasJpg = !!jpg && fs.existsSync(path.join(__dirname, "public", jpg));
        if (post.image && !hasJpg) console.warn(`No share picture for ${post.slug}: run scripts/make-blog-share-images.py`);
        const image = hasJpg ? jpg : post.image;
        const meta = (attr: string, key: string, value: string) => `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
        const tags = [
          `<title>${escapeHtml(`${post.title} | Vision-M Blog`)}</title>`,
          meta("name", "description", post.description),
          meta("property", "og:site_name", "Vision-M"),
          meta("property", "og:title", post.title),
          meta("property", "og:description", post.description),
          meta("property", "og:type", "article"),
          meta("property", "og:url", `${SITE}/blogs/${post.slug}`),
          ...(image ? [meta("property", "og:image", SITE + image), meta("name", "twitter:card", "summary_large_image")] : []),
          ...(hasJpg ? [meta("property", "og:image:width", "1200"), meta("property", "og:image:height", "630")] : []),
        ];
        const article = renderBlogPost(post.slug);
        if (!article.html.includes("post-body")) throw new Error(`Blog post ${post.slug} did not render`);
        tags.push(
          `<link rel="canonical" href="${SITE}/blogs/${post.slug}" data-static />`,
          `<script type="application/ld+json" data-static>${article.jsonLd.replace(/</g, "\\u003c")}</script>`,
        );
        const html = base
          .replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`)
          .replace(ROOT, () => `<div id="root">${article.html}</div>`);
        fs.writeFileSync(path.join(outDir, "blogs", `${file}.html`), html);
      }
  }
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false, // Disable error overlay to prevent refresh issues
    },
  },
  plugins: [
    react({
      // Fast Refresh configuration
      // Context files with hooks + components will cause full reload (expected behavior)
      jsxRuntime: "automatic",
    }),
    mode === "development" && componentTagger(),
    sitemap(),
    blogPreviewPages(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
