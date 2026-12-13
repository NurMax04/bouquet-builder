"""
Скачивает фото цветов с Wikimedia Commons (свободные лицензии) и сохраняет
квадратные превью в assets/flowers/<id>.jpg + авторство в data/credits.json.

Запуск:  python -I scripts/fetch_photos.py [raw_dir]
Если магазин загружает свои фото, этот скрипт не нужен.
"""
import json
import os
import sys
import urllib.parse
import urllib.request
import urllib.error

sys.stdout.reconfigure(encoding="utf-8")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "assets", "flowers")
CREDITS = os.path.join(ROOT, "data", "credits.json")
UA = "BouquetBuilderDemo/1.0 (open-source demo; python-urllib)"

# id -> статья Википедии (берём её главное фото) или File:... на Commons
SOURCES = {
    "rose": "File:Red rose with black background.jpg",
    "spray-rose": "Floribunda (rose)",
    "peony": "Paeonia lactiflora",
    "tulip": "File:Red Strips Tulips (257149059).jpeg",
    "chrysanthemum": "Chrysanthemum",
    "gerbera": "Gerbera",
    "chamomile": "Matricaria chamomilla",
    "sunflower": "Common sunflower",
    "lily": "Lilium",
    "carnation": "Dianthus caryophyllus",
    "hydrangea": "File:Hydrangea macrophylla-xavier cottage-yercaud-salem-India.JPG",
    "orchid": "File:Phalaenopsis (aka).jpg",
    "iris": "Iris germanica",
    "ranunculus": "File:Renoncule a FR 2013.jpg",
    "eustoma": "Eustoma",
    "alstroemeria": "Alstroemeria",
    "gypsophila": "Gypsophila paniculata",
    "calla": "Zantedeschia aethiopica",
    "anemone": "Anemone coronaria",
    "eucalyptus": "File:Eucalyptus cinerea 3zz.jpg",
}


def fetch(url, timeout=60):
    import time
    for attempt in range(6):
        time.sleep(1.5 + attempt * 4)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
    raise RuntimeError("rate limited: " + url)


def get_json(url):
    return json.loads(fetch(url).decode("utf-8"))


def page_image(title):
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "pageimages",
        "piprop": "name", "titles": title, "redirects": 1,
    })
    data = get_json("https://en.wikipedia.org/w/api.php?" + q)
    for page in data.get("query", {}).get("pages", {}).values():
        if "pageimage" in page:
            return page["pageimage"]
    return None


def image_info(file_name):
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "imageinfo",
        "iiprop": "url|extmetadata|mime", "iiurlwidth": 900,
        "titles": "File:" + file_name,
    })
    data = get_json("https://en.wikipedia.org/w/api.php?" + q)
    for page in data.get("query", {}).get("pages", {}).values():
        info = (page.get("imageinfo") or [None])[0]
        if info:
            meta = info.get("extmetadata", {})
            def m(k):
                v = meta.get(k, {}).get("value", "")
                # убираем html-теги из имени автора
                import re
                return re.sub(r"<[^>]+>", "", v).strip()
            return {
                "thumb": info.get("thumburl") or info.get("url"),
                "page": info.get("descriptionurl"),
                "author": m("Artist"),
                "license": m("LicenseShortName"),
                "mime": info.get("mime"),
            }
    return None


def main():
    raw_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "_raw_photos")
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    only = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None

    credits = {}
    if os.path.exists(CREDITS):
        with open(CREDITS, encoding="utf-8") as f:
            credits = json.load(f)

    from PIL import Image

    for fid, src in SOURCES.items():
        if only and fid not in only:
            continue
        try:
            fname = src[5:] if src.startswith("File:") else page_image(src)
            if not fname:
                print(f"[skip] {fid}: no image for {src}")
                continue
            info = image_info(fname)
            if not info or not info["thumb"]:
                print(f"[skip] {fid}: no info for {fname}")
                continue
            ext = ".png" if "png" in (info["mime"] or "") else ".jpg"
            raw_path = os.path.join(raw_dir, fid + ext)
            with open(raw_path, "wb") as f:
                f.write(fetch(info["thumb"]))
            img = Image.open(raw_path).convert("RGB")
            w, h = img.size
            s = min(w, h)
            img = img.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
            img = img.resize((420, 420), Image.LANCZOS)
            img.save(os.path.join(OUT_DIR, fid + ".jpg"), "JPEG", quality=82, optimize=True)
            credits[fid] = {
                "file": fname, "source": info["page"],
                "author": info["author"], "license": info["license"],
            }
            print(f"[ok] {fid}: {fname} ({info['license']})")
        except Exception as e:  # noqa
            print(f"[err] {fid}: {e}")

    with open(CREDITS, "w", encoding="utf-8") as f:
        json.dump(credits, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
