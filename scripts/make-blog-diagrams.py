"""Draws the diagrams used inside blog posts: public/blog/inline/*.webp.

Edit a drawing below, then run:  python scripts/make-blog-diagrams.py   (needs Pillow and Chrome)
Text is 38 px or larger so it stays readable when a phone shows the picture about 330 px wide.
"""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "public" / "blog" / "inline"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
W = 1536
BG, LIME, WHITE, PLATE, MUTED, RED = "#17231d", "#e1fc5a", "#ffffff", "#c3c8c6", "#83988a", "#ff6a3d"


def text(x, y, s, size=42, fill=WHITE, weight=600, anchor="middle"):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}">{s}</text>'


def rect(x, y, w, h, fill="none", stroke="none", sw=0, r=0, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'


def line(x1, y1, x2, y2, stroke=LIME, sw=5, extra=""):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" {extra}/>'


def ray(x1, y1, x2, y2, white=False):
    colour, tip = (WHITE, "tipw") if white else (LIME, "tip")
    return line(x1, y1, x2, y2, colour, 5, f'marker-end="url(#{tip})"' + (' stroke-dasharray="3 12"' if white else ""))


def title(a, b=""):
    return (f'<text x="60" y="96" font-size="64" font-weight="700" fill="{WHITE}">{a} <tspan fill="{LIME}">{b}</tspan></text>'
            + rect(62, 124, 200, 10, LIME))


def lighting_setups():
    camera = rect(200, 24, 68, 66, "#39463f", WHITE, 4, 8) + rect(214, 90, 40, 22, "#39463f", WHITE, 4, 3)
    part = rect(134, 250, 200, 28, PLATE, r=3)
    scenes = [
        ("Ring light", camera + rect(152, 98, 48, 18, LIME, r=5) + rect(268, 98, 48, 18, LIME, r=5) + part
         + ray(168, 128, 178, 234) + ray(192, 128, 214, 234) + ray(276, 128, 254, 234) + ray(300, 128, 290, 234)),
        ("Bar light", camera + rect(38, 98, 104, 24, LIME, r=5, extra='transform="rotate(-45 90 110)"') + part
         + ray(88, 142, 176, 236) + ray(104, 126, 214, 236) + ray(120, 110, 252, 236)),
        ("Low-angle light", camera + rect(28, 206, 22, 50, LIME, r=5) + rect(418, 206, 22, 50, LIME, r=5) + part
         + ray(62, 218, 176, 240) + ray(62, 238, 142, 246) + ray(406, 218, 292, 240) + ray(406, 238, 326, 246)),
        ("Backlight", camera + rect(174, 200, 120, 28, PLATE, r=3) + rect(94, 290, 280, 20, LIME, r=5)
         + ray(120, 278, 120, 150) + ray(152, 278, 152, 150) + ray(316, 278, 316, 150) + ray(348, 278, 348, 150)
         + ray(204, 278, 204, 244) + ray(234, 278, 234, 244) + ray(264, 278, 264, 244)),
        ("Dome light", camera + f'<path d="M84 262A150 150 0 0 1 186 120M282 120A150 150 0 0 1 384 262" fill="none" stroke="{LIME}" stroke-width="18" stroke-linecap="round"/>'
         + part + ray(108, 222, 152, 240) + ray(138, 170, 186, 234) + ray(186, 142, 216, 232)
         + ray(360, 222, 316, 240) + ray(330, 170, 282, 234) + ray(282, 142, 252, 232)),
        ("Coaxial light", camera + line(196, 200, 272, 132, MUTED, 8) + rect(396, 138, 24, 56, LIME, r=5) + part
         + ray(384, 166, 254, 166) + ray(246, 178, 246, 234) + ray(222, 240, 222, 128, True)),
    ]
    out = title("Six ways", "to light a part")
    for i, (name, scene) in enumerate(scenes):
        x, y = 36 + (i % 3) * 498, 176 + (i // 3) * 424
        out += f'<g transform="translate({x} {y})">' + rect(0, 0, 468, 396, stroke="#dfe6e0", sw=3, r=26) + scene + text(234, 364, name, 44, weight=700) + "</g>"
    return 1040, out


def pixels_across_defect():
    """The same scratch photographed at two resolutions; each square is shaded by how much scratch falls inside it."""
    size, width = 540, 60

    def inside(px, py):
        centre = 120 + 0.52 * py + (14 if 170 < py < 330 else 0)
        half = width / 2 * min(1, (py - 40) / 60, (500 - py) / 60)
        return abs(px - centre) < half

    def grid(cell):
        s, n, k = "", round(size / cell), 6
        for r in range(n):
            for c in range(n):
                hit = sum(inside((c + (i + .5) / k) * cell, (r + (j + .5) / k) * cell) for i in range(k) for j in range(k)) / k / k
                shade = [round(a + (b - a) * hit) for a, b in zip((92, 104, 97), (225, 252, 90))]
                s += f'<rect x="{c * cell}" y="{r * cell}" width="{cell + .4}" height="{cell + .4}" fill="rgb{tuple(shade)}" stroke="#17231d" stroke-width="{1.2 if cell < 30 else 3}"/>'
        return s

    out = title("The same scratch,", "more pixels")
    for x, cell, head, note in ((132, 60, "1 pixel wide", "Blurred and easy to miss"), (864, 12, "5 pixels wide", "Shape is clearly visible")):
        out += f'<g transform="translate({x} 186)">{grid(cell)}</g>' + rect(x, 750, 540, 78, LIME, r=20)
        out += text(x + 270, 805, head, 48, BG, 700) + text(x + 270, 888, note, 42)
    return 940, out


def confusion_matrix():
    out = title("Confusion matrix:", "1,000 parts tested")
    out += text(690, 226, "Model says: defect", 42) + text(1206, 226, "Model says: good", 42)
    out += text(222, 392, "Really", 42) + text(222, 446, "defective", 42) + text(222, 692, "Really", 42) + text(222, 746, "good", 42)
    cells = [(446, 256, "45", "True positive", "Defect caught", LIME, BG), (962, 256, "5", "False negative", "Defect missed", RED, BG),
             (446, 556, "15", "False positive", "False alarm", RED, BG), (962, 556, "935", "True negative", "Good part passed", LIME, BG)]
    for x, y, n, name, note, fill, ink in cells:
        out += rect(x, y, 488, 272, fill, r=24) + text(x + 244, y + 122, n, 112, ink, 700)
        out += text(x + 244, y + 184, name, 44, ink, 700) + text(x + 244, y + 236, note, 40, ink)
    return 890, out


def threshold_tradeoff():
    out = title("Raising the threshold:", "what changes")
    base, scale = 800, 5.4
    for v in (0, 25, 50, 75, 100):
        y = base - v * scale
        out += line(170, y, 1476, y, "#3b4a42", 3) + text(148, y + 14, f"{v}%", 38, anchor="end")
    for i, (t, name, p, r) in enumerate([("0.25", "Low", 70, 94), ("0.50", "Middle", 82, 88), ("0.75", "High", 93, 74)]):
        x = 236 + i * 432
        for dx, v, fill in ((0, p, LIME), (166, r, MUTED)):
            out += rect(x + dx, base - v * scale, 150, v * scale, fill) + text(x + dx + 75, base - v * scale + 58, f"{v}%", 44, BG, 700)
        out += text(x + 158, 858, f"{name} ({t})", 42)
    out += text(823, 924, "Confidence threshold", 42)
    out += rect(480, 962, 40, 40, LIME) + text(540, 996, "Precision", 42, anchor="start") + rect(840, 962, 40, 40, MUTED) + text(900, 996, "Recall", 42, anchor="start")
    return 1040, out


def iou_example():
    out = title("Worked example:", "IoU = 0.67")
    x, y, s = 90, 216, 500  # 100 pixels drawn as 500
    out += rect(x + 100, y, 400, s, LIME, extra='opacity="0.9"')
    out += rect(x, y, s, s, stroke=WHITE, sw=9) + rect(x + 100, y, s, s, stroke=LIME, sw=9)
    out += text(x + 300, y + 238, "Overlap", 52, BG, 700) + text(x + 300, y + 302, "80 x 100", 48, BG)
    out += text(x + 50, y + 266, "20", 44) + text(x + 550, y + 266, "20", 44)
    out += rect(90, 762, 38, 38, stroke=WHITE, sw=7) + text(146, 796, "True box", 40, anchor="start")
    out += rect(360, 762, 38, 38, stroke=LIME, sw=7) + text(416, 796, "Predicted box", 40, anchor="start")
    for i, (a, b) in enumerate([("Overlap", "8,000 pixels"), ("Total area covered", "12,000 pixels")]):
        yy = 216 + i * 168
        out += rect(790, yy, 690, 144, stroke="#dfe6e0", sw=3, r=22) + text(826, yy + 60, a, 42, anchor="start") + text(826, yy + 116, b, 50, LIME, 700, "start")
    out += rect(790, 552, 690, 164, LIME, r=22) + text(1135, 620, "8,000 ÷ 12,000", 46, BG) + text(1135, 688, "IoU = 0.67", 62, BG, 700)
    return 860, out


def cnn_filter():
    out = title("How a CNN filter", "scans an image")
    cell, x, y = 110, 80, 250
    for r in range(5):
        for c in range(5):
            out += rect(x + c * cell, y + r * cell, cell, cell, LIME if r < 3 and c < 3 else "#223229", "#9fb0a5", 3)
    out += rect(x + 72, y + 112, 186, 116, LIME) + rect(x + 352, y + 98, 156, 50, "#223229")
    out += rect(x, y, 330, 330, stroke=WHITE, sw=9) + text(x + 165, y + 158, "Filter", 50, BG, 700) + text(x + 165, y + 214, "3 x 3", 46, BG)
    out += line(x + 356, y + 165, x + 488, y + 165, WHITE, 9, 'marker-end="url(#tipw)"') + text(x + 430, y + 134, "slides", 38)
    ox, oy = 1060, 360
    for a, b in ((y, oy), (y + 330, oy + 110)):
        out += line(x + 330, a, ox, b, LIME, 4, 'stroke-dasharray="4 14"')
    for r in range(3):
        for c in range(3):
            out += rect(ox + c * 110, oy + r * 110, 110, 110, LIME if r == c == 0 else "#223229", "#9fb0a5", 3)
    out += text(x + 275, 868, "Input image (5 x 5)", 46, weight=700) + text(ox + 165, 868, "Output (3 x 3)", 46, weight=700)
    return 930, out


DEFS = "".join(f'<marker id="{i}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.6" markerHeight="4.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for i, c in (("tip", LIME), ("tipw", WHITE)))

DIAGRAMS = {
    "lighting-setups": lighting_setups,
    "pixels-across-defect": pixels_across_defect,
    "confusion-matrix": confusion_matrix,
    "threshold-tradeoff": threshold_tradeoff,
    "iou-example": iou_example,
    "cnn-filter": cnn_filter,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, draw in DIAGRAMS.items():
            height, body = draw()
            page, shot = Path(tmp) / f"{name}.html", Path(tmp) / f"{name}.png"
            page.write_text(
                f'<!doctype html><meta charset="utf-8"><body style="margin:0;background:{BG}"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{height}" '
                f'style="display:block" font-family="Segoe UI, Arial, sans-serif"><defs>{DEFS}</defs>{body}</svg>', encoding="utf-8")
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/profile", f"--window-size={W},{height + 200}",
                            f"--screenshot={shot}", page.as_uri()], check=True, capture_output=True, timeout=60)
            image = Image.open(shot).convert("RGB").crop((0, 0, W, height))
            image.save(OUT / f"{name}.webp", quality=88, method=6)
            print(f"{name}.webp {image.size} {(OUT / f'{name}.webp').stat().st_size // 1024} KB")
