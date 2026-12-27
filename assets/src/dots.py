# Turns words into dots with the font of the page, and saves them for build.mjs.  Run: python3 dots.py
import json, os
from io import BytesIO
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
f = TTFont(os.path.join(here, "font.woff2")); f.flavor = None
buf = BytesIO(); f.save(buf)
def grid(text, cells, weight=800, track=-0.045):
    """Rows of 0 and 1, `cells` high from the top of a capital to the baseline, plus room for descenders."""
    S = 24; buf.seek(0); font = ImageFont.truetype(buf, cells * S)
    try: font.set_variation_by_axes([weight])
    except Exception: pass
    cap = font.getbbox("S", anchor="ls"); size = int(cells * S * cells * S / -cap[1])
    buf.seek(0); font = ImageFont.truetype(buf, size)
    try: font.set_variation_by_axes([weight])
    except Exception: pass
    im = Image.new("L", (size * len(text), int(cells * S * 1.6))); d = ImageDraw.Draw(im); x = S
    for i, c in enumerate(text):
        d.text((x, cells * S + S), c, 255, font=font, anchor="ls")
        x += font.getlength(text[i:i + 2]) - font.getlength(text[i + 1:i + 2]) + size * track
    im = im.crop((0, 0, int(x + S), im.height)).resize((int((x + S) / S), im.height // S), Image.BOX)
    rows = ["".join("1" if im.getpixel((a, b)) > 118 else "0" for a in range(im.width)) for b in range(im.height)]
    while rows and "1" not in rows[-1]: rows.pop()
    return rows
words = {"Siddardha": 22, "Chiluveru": 22, "Top 14%": 17, "Certified": 17, "873": 17, "Runner-up": 17, "933": 17, "CCNA 1-3": 17}
json.dump({w: grid(w, n, *((800, -0.045) if n > 20 else (620, 0.0))) for w, n in words.items()}, open(os.path.join(here, "dots.json"), "w"))
