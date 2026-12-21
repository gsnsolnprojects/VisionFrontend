"""Makes the link preview pictures for blog posts: public/blog/*.webp -> public/blog/share/*.jpg.

1200 x 630 JPG under 300 KB, which WhatsApp, LinkedIn and X all accept.
Run after adding a cover photo:  python scripts/make-blog-share-images.py   (needs Pillow)
"""
from pathlib import Path

from PIL import Image, ImageOps

BLOG = Path(__file__).resolve().parent.parent / "public" / "blog"
OUT = BLOG / "share"
OUT.mkdir(exist_ok=True)

for src in sorted(BLOG.glob("*.webp")):
    img = ImageOps.fit(Image.open(src).convert("RGB"), (1200, 630), Image.LANCZOS)
    dest = OUT / f"{src.stem}.jpg"
    for quality in (85, 78, 70, 60, 50):
        img.save(dest, quality=quality, optimize=True, progressive=True)
        if dest.stat().st_size < 300_000:
            break
    print(f"{dest.name}: {dest.stat().st_size // 1024} KB")
