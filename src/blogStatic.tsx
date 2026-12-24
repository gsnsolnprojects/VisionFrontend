/**
 * Used only by the build (vite.config.ts): turns a blog post into plain HTML, so search engines and AI tools
 * that don't run JavaScript can read the whole article and its FAQs. In the browser the app then takes over.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { Route, Routes } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import { blogJsonLd } from "@/components/blog/blogJsonLd";
import { getBlogPost } from "@/content/blog/posts";
import BlogPostPage from "@/pages/BlogPostPage";

export const renderBlogPost = (slug: string) => ({
  html: renderToStaticMarkup(
    <StaticRouter location={`/blogs/${slug}`}>
      <Routes>
        <Route path="/blogs/:slug" element={<BlogPostPage />} />
      </Routes>
    </StaticRouter>,
  ),
  jsonLd: JSON.stringify(blogJsonLd(getBlogPost(slug)!)),
});
