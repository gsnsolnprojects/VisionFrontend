import type { BlogPost } from "@/content/blog/types";

const SITE = "https://visionm.gsnsoln.in";

/** Structured data (schema.org) for one post: the article and its FAQs */
export const blogJsonLd = (post: BlogPost) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      headline: post.title,
      ...(post.image ? { image: SITE + post.image } : {}),
      description: post.description,
      datePublished: post.date,
      author: { "@type": "Organization", name: "Vision-M" },
      publisher: { "@type": "Organization", name: "GSN Solutions" },
      mainEntityOfPage: `${SITE}/blogs/${post.slug}`,
    },
    {
      "@type": "FAQPage",
      mainEntity: post.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
});
