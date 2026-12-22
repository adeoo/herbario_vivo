"""Turns painted toy animals (plain or no background) into the pictures of the forest.

    python3 tools/art/cut-animals.py <folder with <animal>.webp files>

Needs: pip install numpy pillow scipy. Writes art/animals/<animal>.webp: square, the feet on the bottom edge.
Then give each new animal its place in SPOT (src/art/animals.js).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cutout import cut, picture

OUT = Path(__file__).resolve().parents[2] / 'art/animals'
SIZE = 300
PALE = {'jatai', 'vagalume'}                       # see-through wings, close to the colour of the background
KEEP_BLUE = {'beija', 'borboleta', 'saira', 'jubarte', 'boto'}   # blue animals

for f in sorted(Path(sys.argv[1]).glob('*.webp')):
    a, fig, _ = cut(f, shade=.8, far=11 if f.stem in PALE else None)
    # what is left of the coloured shadow between the feet becomes a neutral grey one
    h = len(a)
    if f.stem in PALE: fig = nd.binary_closing(np.pad(fig, 12), iterations=8)[12:-12, 12:-12]
    low = np.arange(h)[:, None] > np.where(fig.any(1))[0][-1] - .16 * h
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    tint = low & ((b > r + 14) & (b > g + 4) | (b > r + 4) & (b > g + 14)) if f.stem not in KEEP_BLUE else np.zeros_like(fig)
    a[tint] = a[tint].mean(-1, keepdims=True) * np.array([.62, .6, .5])
    im = picture(a, fig)
    im = im.crop(im.getbbox())
    s = max(im.size)
    sq = Image.new('RGBA', (s, s))
    sq.paste(im, ((s - im.width) // 2, s - im.height))
    sq.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f.name, quality=86)
