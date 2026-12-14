"""
Сборка виджета в один файл:  python build.py
Результат:
  dist/bouquet-builder.js   — весь конструктор (JS + стили + каталог по умолчанию)
  dist/assets/...           — фото цветов
  wordpress/bouquet-builder/ — готовый плагин WordPress (копия dist)
  supabase/seed.sql          — данные каталога для Supabase
"""
import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
DIST = os.path.join(ROOT, "dist")
ORDER = [
    "util.js", "i18n.js", "data.js", "core.js",
    "render-flowers.js", "render-bouquet.js", "render-mannequin.js",
    "render-cache.js", "ui.js", "main.js",
]
VERSION = "1.1.0"


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def build_js():
    global ENRICHED
    parts = []
    for name in ORDER:
        path = os.path.join(SRC, name)
        if os.path.exists(path):
            parts.append(f"/* ===== {name} ===== */\n" + read(path))
    css = read(os.path.join(SRC, "styles.css"))
    catalog = json.load(open(os.path.join(ROOT, "data", "catalog.json"), encoding="utf-8"))
    # авторство фото (Wikimedia) — подпись при наведении на фото
    cpath = os.path.join(ROOT, "data", "credits.json")
    if os.path.exists(cpath):
        credits = json.load(open(cpath, encoding="utf-8"))
        for f in catalog["flowers"]:
            c = credits.get(f["id"])
            if c and f.get("photo", "").startswith("assets/"):
                f["photoCredit"] = f"Фото: {c.get('author') or 'Wikimedia Commons'}, {c.get('license', '')}, {c.get('source', '')}"
    # фото-ресурсы, если они есть на диске
    for f in catalog["flowers"]:
        for c in f["colors"]:
            sp = f"assets/sprites/{f['id']}-{c['id']}.webp"
            if os.path.exists(os.path.join(ROOT, sp)):
                c["sprite"] = sp
                th = f"assets/thumbs/{f['id']}-{c['id']}.webp"
                tp = os.path.join(ROOT, th)
                if not os.path.exists(tp) or os.path.getmtime(tp) < os.path.getmtime(os.path.join(ROOT, sp)):
                    from PIL import Image as _I
                    os.makedirs(os.path.dirname(tp), exist_ok=True)
                    im = _I.open(os.path.join(ROOT, sp)); im.thumbnail((128, 128), _I.LANCZOS)
                    im.save(tp, "WEBP", quality=82, method=6)
                c["thumb"] = th
    for p_ in catalog["papers"]:
        tp = f"assets/papers/{p_['id']}.webp"
        if os.path.exists(os.path.join(ROOT, tp)):
            p_["img"] = tp
    if os.path.exists(os.path.join(ROOT, "assets/ribbon.webp")):
        catalog["ribbonImg"] = "assets/ribbon.webp"
        catalog["ribbonKnot"] = [0.51, 0.315]
        from PIL import Image as _I
        _w, _h = _I.open(os.path.join(ROOT, "assets/ribbon.webp")).size
        catalog["ribbonAspect"] = round(_h / _w, 4)
    mm = os.path.join(ROOT, "assets", "mannequin", "meta.json")
    if os.path.exists(mm):
        catalog["mannequins"] = json.load(open(mm, encoding="utf-8"))
    ENRICHED = catalog
    head = (
        f"/*! Bouquet Builder v{VERSION} — конструктор букетов. */\n"
        "(function () {\n'use strict';\n"
        f"const VERSION = {json.dumps(VERSION)};\n"
        f"const CSS = {json.dumps(css, ensure_ascii=False)};\n"
        f"const DEFAULT_CATALOG = {json.dumps(catalog, ensure_ascii=False)};\n"
        "const SCRIPT_BASE = (function () { try { const s = document.currentScript; "
        "return s && s.src ? s.src.replace(/[^/]*$/, '') : ''; } catch (e) { return ''; } })();\n"
    )
    out = head + "\n".join(parts) + "\n})();\n"
    os.makedirs(DIST, exist_ok=True)
    with open(os.path.join(DIST, "bouquet-builder.js"), "w", encoding="utf-8") as f:
        f.write(out)
    return out


def copy_assets():
    src = os.path.join(ROOT, "assets")
    dst = os.path.join(DIST, "assets")
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    shutil.copy(os.path.join(ROOT, "data", "catalog.json"), os.path.join(DIST, "catalog.json"))
    shutil.copy(os.path.join(ROOT, "data", "credits.json"), os.path.join(DIST, "credits.json"))


def sql_str(v):
    if v is None:
        return "null"
    if isinstance(v, (int, float)):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def build_seed():
    cat = ENRICHED
    L = ["-- Автоматически создано build.py из data/catalog.json", "begin;"]
    L.append("delete from bouquet_items; delete from bouquets; delete from flower_colors; delete from flowers; delete from papers; delete from films;")
    for i, f in enumerate(cat["flowers"]):
        n, note = f["name"], f.get("note", {})
        L.append(
            "insert into flowers (id, grp, render, name_ru, name_kk, name_en, note_ru, note_kk, head_cm, stem_cm, price, photo_url, sort) values ("
            + ", ".join(sql_str(x) for x in [f["id"], f["group"], f["render"], n.get("ru"), n.get("kk"), n.get("en"),
                                               note.get("ru"), note.get("kk"), f["headCm"], f["stemCm"], f["price"], f.get("photo"), i])
            + ");")
        for j, c in enumerate(f["colors"]):
            cn = c["name"]
            L.append(
                "insert into flower_colors (flower_id, color_key, name_ru, name_kk, name_en, hex, center_hex, sprite_url, sort) values ("
                + ", ".join(sql_str(x) for x in [f["id"], c["id"], cn.get("ru"), cn.get("kk"), cn.get("en"), c["hex"], c.get("center"), c.get("sprite"), j])
                + ");")
    for i, p in enumerate(cat["papers"]):
        n = p["name"]
        L.append("insert into papers (id, name_ru, name_kk, name_en, texture, color, ribbon, texture_url, price, sort) values ("
                 + ", ".join(sql_str(x) for x in [p["id"], n.get("ru"), n.get("kk"), n.get("en"), p["texture"], p["color"], p["ribbon"], p.get("img"), p["price"], i]) + ");")
    for i, p in enumerate(cat["films"]):
        n = p["name"]
        L.append("insert into films (id, name_ru, name_kk, name_en, style, price, sort) values ("
                 + ", ".join(sql_str(x) for x in [p["id"], n.get("ru"), n.get("kk"), n.get("en"), p["style"], p["price"], i]) + ");")
    for i, b in enumerate(cat["bouquets"]):
        n = b["name"]
        L.append("insert into bouquets (id, name_ru, name_kk, price, photo_url, paper_id, film_id, sort) values ("
                 + ", ".join(sql_str(x) for x in [b["id"], n.get("ru"), n.get("kk"), b["price"], b.get("photo"), b.get("paper"), b.get("film"), i]) + ");")
        for it in b["items"]:
            L.append("insert into bouquet_items (bouquet_id, flower_id, color_key, qty) values ("
                     + ", ".join(sql_str(x) for x in [b["id"], it["flower"], it["color"], it["qty"]]) + ");")
    L.append("insert into shop_settings (key, value) values ('currency', " + sql_str(cat.get("currency", "₸")) + "), ('service_fee', "
             + sql_str(str(cat.get("serviceFee", 0))) + ") on conflict (key) do update set value = excluded.value;")
    L.append("commit;")
    os.makedirs(os.path.join(ROOT, "supabase"), exist_ok=True)
    with open(os.path.join(ROOT, "supabase", "seed.sql"), "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")


def build_wordpress():
    wp = os.path.join(ROOT, "wordpress", "bouquet-builder")
    if not os.path.exists(os.path.join(wp, "bouquet-builder.php")):
        return
    dst = os.path.join(wp, "dist")
    if os.path.exists(dst):
        shutil.rmtree(dst)
    shutil.copytree(DIST, dst)
    # zip для загрузки через «Плагины → Добавить новый → Загрузить»
    base = os.path.join(ROOT, "wordpress", "bouquet-builder")
    shutil.make_archive(base, "zip", os.path.join(ROOT, "wordpress"), "bouquet-builder")


def stamp_pages():
    """Ставит ?v=<хэш сборки> в ссылки на виджет, чтобы браузеры не держали старую версию."""
    import hashlib
    h = hashlib.md5(open(os.path.join(DIST, "bouquet-builder.js"), "rb").read()).hexdigest()[:8]
    for name in ("index.html", "embed-example.html"):
        p = os.path.join(ROOT, name)
        t = open(p, encoding="utf-8").read()
        t = re.sub(r'dist/bouquet-builder\.js(\?v=[0-9a-f]+)?', f"dist/bouquet-builder.js?v={h}", t)
        open(p, "w", encoding="utf-8").write(t)


if __name__ == "__main__":
    js = build_js()
    stamp_pages()
    copy_assets()
    build_seed()
    build_wordpress()
    print(f"dist/bouquet-builder.js: {len(js.encode('utf-8')) // 1024} KB")
