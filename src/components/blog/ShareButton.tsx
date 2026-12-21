import { useEffect, useRef, useState } from "react";
import { Check, Link2, Linkedin, Mail, MessageCircle, Share2 } from "lucide-react";
import { siteUrl } from "@/components/blog/PublicPageLayout";

/** X (Twitter) logo: lucide only has the old bird */
const XLogo = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
  </svg>
);

/** Phones and tablets have their own share menu (WhatsApp, Instagram...); computers get ours */
const hasPhoneShareMenu = () =>
  typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;

/** For browsers that block the clipboard, such as the ones inside other apps */
const copyOldWay = (text: string) => {
  const box = document.createElement("textarea");
  box.value = text;
  box.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.appendChild(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  return ok;
};

/** Share button for a blog post. Always shares the live address. Needs the .vm2 styles. */
export const ShareButton = ({ slug, title, label = "Share" }: { slug: string; title: string; label?: string }) => {
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const url = siteUrl(`/blogs/${slug}`);
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);

  useEffect(() => {
    if (!open) return;
    setCopy("idle");
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const share = async () => {
    if (!hasPhoneShareMenu()) return setOpen((o) => !o);
    try {
      await navigator.share({ title, url });
    } catch (e) {
      // AbortError: the reader closed the phone's menu. Anything else: show ours instead.
      if ((e as Error).name !== "AbortError") setOpen(true);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopy("done");
    } catch {
      setCopy(copyOldWay(url) ? "done" : "failed");
    }
  };

  const places = [
    { name: "WhatsApp", icon: <MessageCircle size={17} />, href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}` },
    { name: "LinkedIn", icon: <Linkedin size={17} />, href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    { name: "X", icon: <XLogo />, href: `https://x.com/intent/post?text=${text}&url=${link}` },
    { name: "Email", icon: <Mail size={17} />, href: `mailto:?subject=${text}&body=${link}` },
  ];

  return (
    <div className="share" ref={root}>
      <button ref={button} type="button" className="share-btn" aria-expanded={open} onClick={share}>
        <Share2 size={16} aria-hidden="true" />
        {label}
      </button>
      {open && (
        <div className="share-menu">
          {places.map((p) => (
            <a key={p.name} href={p.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              {p.icon}
              {p.name}
            </a>
          ))}
          <button type="button" onClick={copyLink}>
            {copy === "done" ? <Check size={17} /> : <Link2 size={17} />}
            <span aria-live="polite">{copy === "done" ? "Link copied" : copy === "failed" ? "Could not copy" : "Copy link"}</span>
          </button>
        </div>
      )}
    </div>
  );
};
