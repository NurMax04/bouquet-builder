"""Нарезает все готовые листы _gen/bb_fl_<id>.png на спрайты assets/sprites/<id>-<color>.webp."""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cat = json.load(open(os.path.join(ROOT, "data", "catalog.json"), encoding="utf-8"))
DIL = {"spray-rose": 7, "chrysanthemum": 7, "chamomile": 9, "eustoma": 7, "alstroemeria": 7, "orchid": 9, "gypsophila": 11, "eucalyptus": 9, "lily": 5, "iris": 5, "hydrangea": 5, "tulip": 3, "calla": 3}
only = set(sys.argv[1:])
for f in cat["flowers"]:
    sheet = os.path.join(ROOT, "_gen", f"bb_fl_{f['id']}.png")
    if not os.path.exists(sheet) or (only and f["id"] not in only):
        continue
    done = all(os.path.exists(os.path.join(ROOT, "assets", "sprites", f"{f['id']}-{c['id']}.webp")) for c in f["colors"])
    if done and not only:
        continue
    cols = ",".join(c["id"] for c in f["colors"])
    r = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts", "cut_sprites.py"), sheet, f["id"], cols,
                        os.path.join(ROOT, "assets", "sprites"), str(DIL.get(f["id"], 0))], capture_output=True, text=True)
    print(f["id"], (r.stdout + r.stderr).strip().replace("\n", " | "))
