"""Cuts painted 2 x 2 sheets of small toy things (light blue background) into the decorations, rocks and logs of the forest.

    python3 tools/art/cut-decorations.py <folder with decor-1.webp, decor-2.webp>

Needs: pip install numpy pillow scipy. Writes art/decor/<name>.webp: square, standing on the bottom edge, with a soft shadow.
"""
import sys
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from cutout import cut, picture

OUT = Path(__file__).resolve().parents[2] / 'art/decor'
SIZE = 200
SHEETS = {'decor-1': ['mushrooms', 'lantern', 'bench', 'birdhouse'], 'decor-2': ['picnic', 'hammock', 'log', 'rock']}   # left to right, top to bottom
SMALL = {'mushrooms': .8}                          # part of the square it fills; the others fill it

OUT.mkdir(parents=True, exist_ok=True)
for sheet, names in SHEETS.items():
    im = Image.open(Path(sys.argv[1]) / f'{sheet}.webp').convert('RGB')
    w, h = im.width // 2, im.height // 2
    for i, name in enumerate(names):
        with tempfile.TemporaryDirectory() as tmp:
            part = Path(tmp) / 'part.png'
            im.crop((i % 2 * w, i // 2 * h, (i % 2 + 1) * w, (i // 2 + 1) * h)).save(part)
            a, fig, _ = cut(part, shade=.97)
        if name == 'picnic':                       # the cup's pale blue rim is not background (but the gap under the basket's handle is)
            full = nd.binary_fill_holes(fig)
            fig = np.where(np.arange(len(fig))[:, None] > .5 * len(fig), full, fig)
        pic = picture(a, fig)
        pic = pic.crop(pic.getbbox())
        k = .94 * SMALL.get(name, 1) * 4 * SIZE / max(pic.size)
        pic = pic.resize((round(pic.width * k), round(pic.height * k)), Image.LANCZOS)
        sq, low = Image.new('RGBA', (4 * SIZE, 4 * SIZE)), 4 * SIZE - 36
        x = (4 * SIZE - pic.width) // 2
        foot = pic.crop((0, pic.height * 4 // 5, pic.width, pic.height)).getbbox()   # the shadow is as wide as what touches the ground
        shade = Image.new('RGBA', sq.size)
        ImageDraw.Draw(shade).ellipse((x + foot[0] - 20, low - 52, x + foot[2] + 20, low + 24), fill=(50, 60, 10, 90))
        if name != 'picnic': sq.alpha_composite(shade.filter(ImageFilter.GaussianBlur(12)))   # the cloth lies flat
        sq.alpha_composite(pic, (x, low - pic.height))
        sq.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f'{name}.webp', quality=86)
