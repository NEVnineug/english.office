"""
Витягує графіку з Figma-макету (PDF) у src/assets.

Використання:
  pdftoppm -r 216 -png <EO._Landing.pdf> <tmp>/x3
  pdfimages -all <EO._Landing.pdf> <tmp>/img/i
  python3 tools/prepare_assets.py <tmp>

Скрипт одноразовий: результати вже збережені в репозиторії.
"""
import glob
import os
import sys

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

TMP = sys.argv[1]
ROOT = os.path.join(os.path.dirname(__file__), "..", "src", "assets", "img")
S = 3  # масштаб рендеру (216 dpi / 72)


def out(*p):
    path = os.path.join(ROOT, *p)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    return path


# ---------- вбудовані растрові зображення (image + smask) ----------
files = sorted(glob.glob(os.path.join(TMP, "img", "i-*")))
by_n = {int(os.path.basename(f)[2:5]): f for f in files}


def merged(n):
    im = Image.open(by_n[n]).convert("RGB")
    m = Image.open(by_n[n + 1]).convert("L")
    if m.size != im.size:
        m = m.resize(im.size)
    im.putalpha(m)
    return im


def save_webp(im, path, size=None, crop_square=False, q=80):
    if crop_square:
        w, h = im.size
        s = min(w, h)
        # кадруємо з невеликим зсувом угору — обличчя зазвичай у верхній третині
        top = max(0, int((h - s) * 0.25))
        left = (w - s) // 2
        im = im.crop((left, top, left + s, top + s))
    if size:
        im = im.copy()
        im.thumbnail(size, Image.LANCZOS)
    im.convert("RGB").save(path, "WEBP", quality=q, method=6)


# логотип English Office (лише растр у макеті)
def white_to_alpha(im):
    """Прибирає білий фон (color-to-alpha), щоб логотип лягав на будь-яку світлу поверхню."""
    im = im.convert("RGBA")
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b, a0 = px[x, y]
            a = 1 - min(r, g, b) / 255
            if a <= 0.02:
                px[x, y] = (255, 255, 255, 0)
                continue
            un = lambda c: max(0, min(255, int(round((c - 255 * (1 - a)) / a))))
            px[x, y] = (un(r), un(g), un(b), int(a * a0))
    return im.crop(im.getbbox())


white_to_alpha(merged(0)).save(out("logo-english-office.png"), optimize=True)
# Cambridge English Exam Preparation Centre
white_to_alpha(merged(4)).save(out("cambridge-english.png"), optimize=True)
# платіжні системи
merged(184).save(out("visa.png"), optimize=True)
merged(186).save(out("mastercard.png"), optimize=True)

# фото для форми демо-уроку
for i, n in enumerate([56, 58, 60, 62], 1):
    save_webp(merged(n), out("photos", f"study-{i}.webp"), (720, 720))

# обкладинки кейсів
for name, n in [("privatbank", 84), ("ruby-garage", 86), ("linde-gas", 88), ("ruby-garage-2", 90)]:
    save_webp(merged(n), out("cases", f"{name}.webp"), (720, 480))

# викладачі (15 осіб). 92 і 122 — одна й та сама людина (Катерина)
teachers = list(range(92, 121, 2))
for i, n in enumerate(teachers, 1):
    save_webp(merged(n), out("teachers", f"t{i:02d}.webp"), (192, 192), crop_square=True, q=78)
save_webp(merged(92), out("teachers", "kateryna.webp"), (640, 640), q=82)

# логотипи клієнтів: одна стрічка -> окремі монохромні маски (білий + альфа)
strip = merged(42)
alpha = strip.split()[3]
W, H = strip.size
cols = [max(alpha.getpixel((x, y)) for y in range(H)) for x in range(W)]
segs, inside = [], False
for x, v in enumerate(cols):
    if v > 20 and not inside:
        s, inside = x, True
    elif v <= 20 and inside:
        segs.append((s, x))
        inside = False
if inside:
    segs.append((s, W))
merged_segs = []
for s, e in segs:
    if merged_segs and s - merged_segs[-1][1] < 14:
        merged_segs[-1] = (merged_segs[-1][0], e)
    else:
        merged_segs.append((s, e))
names = ["dunapack-tavria", "home-games", "raiffeisen-bank", "megogo", "ferrexpo", "carlsberg",
         "gts-ukraine", "mhp", "calderys", "goodvalley", "media-group-ukraine", "voypost"]
assert len(merged_segs) == len(names), merged_segs
for (s, e), name in zip(merged_segs, names):
    a = alpha.crop((s, 0, e, H))
    bbox = a.getbbox()
    a = a.crop(bbox)
    # підсилюємо альфу: у макеті логотипи напівпрозорі
    a = a.point(lambda v: min(255, int(v * 1.6)))
    logo = Image.new("RGBA", a.size, (255, 255, 255, 0))
    logo.putalpha(a)
    logo.save(out("clients", f"{name}.png"), optimize=True)

# ---------- векторні дудли (рендер макета 3x) ----------
page = Image.open(os.path.join(TMP, "x3-1.png")).convert("RGB")


def doodle(box, path, bg=(244, 245, 245), stroke=(150, 154, 170)):
    """Перетворює сірі лінії на світлому фоні в PNG з альфою (колір задається CSS-маскою)."""
    x0, y0, x1, y1 = [v * S for v in box]
    im = page.crop((x0, y0, x1, y1)).convert("L")
    bgl = sum(bg) / 3
    stl = sum(stroke) / 3
    a = im.point(lambda v: max(0, min(255, int((bgl - v) / (bgl - stl) * 255))))
    bb = a.getbbox()
    if bb:
        a = a.crop(bb)
    res = Image.new("RGBA", a.size, (3, 7, 22, 0))
    res.putalpha(a)
    res.save(path, optimize=True)


doodle((715, 2402, 895, 2542), out("doodles", "testing.png"))
doodle((478, 3022, 680, 3072), out("doodles", "arrow-left.png"))
doodle((988, 2968, 1108, 3098), out("doodles", "arrow-loop.png"))
doodle((328, 3158, 418, 3268), out("doodles", "arrow-down.png"))
doodle((731, 3198, 918, 3248), out("doodles", "arrow-dashed.png"))

# рядок офісних дудлів біля SEO-тексту: ділимо на 7 предметів
x0, y0, x1, y1 = 300, 6935, 1160, 6995
row = page.crop((x0 * S, y0 * S, x1 * S, y1 * S)).convert("L")
col_dark = [min(row.getpixel((x, y)) for y in range(row.size[1])) for x in range(row.size[0])]
segs, inside = [], False
for x, v in enumerate(col_dark):
    if v < 225 and not inside:
        s, inside = x, True
    elif v >= 225 and inside:
        segs.append((s, x))
        inside = False
if inside:
    segs.append((s, row.size[0]))
groups = []
for s, e in segs:
    if groups and s - groups[-1][1] < 40:
        groups[-1] = (groups[-1][0], e)
    else:
        groups.append((s, e))
office = ["arrow", "keyboard", "mouse", "boss-mug", "stapler", "offer", "growth"]
print("office doodles:", len(groups))
for (s, e), name in zip(groups, office):
    doodle((x0 + s / S - 2, y0, x0 + e / S + 2, y1), out("doodles", f"office-{name}.png"), bg=(255, 255, 255))

# ілюстрації до банера місії (на темному фоні)
def on_dark(box, path):
    x0, y0, x1, y1 = [v * S for v in box]
    im = page.crop((x0, y0, x1, y1)).convert("RGBA")
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b, _ = px[x, y]
            d = max(abs(r - 3), abs(g - 7), abs(b - 22))
            px[x, y] = (r, g, b, max(0, min(255, d * 4)))
    im.save(path, optimize=True)


on_dark((244, 846, 380, 970), out("illustration-envelope.png"))
on_dark((1040, 878, 1172, 970), out("illustration-globe.png"))
print("done")
