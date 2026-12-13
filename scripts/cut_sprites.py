"""
Нарезает лист с бутонами (прозрачный PNG из ChatGPT) на отдельные спрайты.
  python -I scripts/cut_sprites.py <sheet.png> <flower_id> <color1,color2,...> <out_dir>
Бутоны ищутся как связные области по альфа-каналу, сортируются по строкам и столбцам.
"""
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

sheet, fid, colors, out = sys.argv[1], sys.argv[2], sys.argv[3].split(","), sys.argv[4]
n = len(colors)
im = Image.open(sheet).convert("RGBA")
W, H = im.size
k = 2  # уменьшение для быстрого поиска областей
small = im.getchannel("A").resize((W // k, H // k))
DIL = int(sys.argv[5]) if len(sys.argv) > 5 else 0
if DIL:
    small = small.filter(ImageFilter.MaxFilter(DIL))
a = np.asarray(small) > 60
h, w = a.shape
lab = np.zeros((h, w), np.int32)
comps = []
for y in range(h):
    for x in range(w):
        if a[y, x] and not lab[y, x]:
            cid = len(comps) + 1
            q = deque([(y, x)]); lab[y, x] = cid
            x0 = x1 = x; y0 = y1 = y; cnt = 0
            while q:
                cy, cx = q.popleft(); cnt += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and a[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = cid; q.append((ny, nx))
            comps.append((cnt, x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k))
comps.sort(reverse=True)
big = comps[:n]
if len(big) < n:
    sys.exit(f"found only {len(big)} parts, expected {n}")
if len(comps) > n and comps[n][0] > comps[n - 1][0] * 0.35:
    print(f"WARNING: extra large part ({comps[n][0]} vs {comps[n-1][0]})")
# сортировка: строки по центру Y, затем X
big.sort(key=lambda c: (c[2] + c[4]) / 2)
rows, cur = [], [big[0]]
for c in big[1:]:
    prev_h = cur[-1][4] - cur[-1][2]
    if abs((c[2] + c[4]) / 2 - (cur[-1][2] + cur[-1][4]) / 2) < prev_h * 0.5:
        cur.append(c)
    else:
        rows.append(cur); cur = [c]
rows.append(cur)
ordered = [c for r in rows for c in sorted(r, key=lambda c: c[1])]
for col, (_, x0, y0, x1, y1) in zip(colors, ordered):
    pad = 6
    crop = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad)))
    crop = crop.crop(crop.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
    s = 360 / max(crop.size)
    if s < 1:
        crop = crop.resize((round(crop.width * s), round(crop.height * s)), Image.LANCZOS)
    crop.save(f"{out}/{fid}-{col}.webp", "WEBP", quality=86, method=6)
    print(f"{fid}-{col}: {crop.size}")
