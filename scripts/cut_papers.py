"""Лист 3x3 с бумагой -> assets/papers/<id>.webp (центр каждого листа, без краёв); бант -> assets/ribbon.webp"""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.argv.append("")
cat = json.load(open(os.path.join(ROOT, "data", "catalog.json"), encoding="utf-8"))
os.makedirs(os.path.join(ROOT, "assets", "papers"), exist_ok=True)
sheet = os.path.join(ROOT, "_gen", "_skip_papers.png")
if os.path.exists(sheet):
    im = Image.open(sheet).convert("RGBA")
    W, H = im.size
    for i, p in enumerate(cat["papers"][:9]):
        r, c = divmod(i, 3)
        cw, ch = W / 3, H / 3
        # берём центральную часть ячейки, где точно только бумага
        box = (int(c * cw + cw * 0.2), int(r * ch + ch * 0.2), int(c * cw + cw * 0.8), int(r * ch + ch * 0.8))
        t = im.crop(box).convert("RGB")
        t = t.resize((512, round(512 * t.height / t.width)), Image.LANCZOS)
        t.save(os.path.join(ROOT, "assets", "papers", p["id"] + ".webp"), "WEBP", quality=84)
        print(p["id"], t.size)
rb = os.path.join(ROOT, "_gen", "bb_ribbon.png")
if os.path.exists(rb):
    im = Image.open(rb).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
    s = 400 / max(im.size)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(os.path.join(ROOT, "assets", "ribbon.webp"), "WEBP", quality=88)
    print("ribbon", im.size)
