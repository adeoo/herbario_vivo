"""Makes the small pictures of the photo cards: the ones the album shows, and what a big card shows while its full picture loads.

    python3 tools/art/small-cards.py      (then: node tools/picture-list.js)

Needs: pip install pillow. art/plants/<name>-back.webp and -top.webp (1200 wide) -> art/plants/small/ (480 wide:
sharp at the album's size on phones with 3 pixels per point). Only makes what is missing or older than its full picture.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parents[2] / 'art/plants'
OUT = ART / 'small'; OUT.mkdir(exist_ok=True)
def small(f):
    o = OUT / f.name
    if o.exists() and o.stat().st_mtime >= f.stat().st_mtime: return 0
    im = Image.open(f).convert('RGBA')
    im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS).save(o, quality=86, alpha_quality=92, method=5)
    return 1
files = [f for f in sorted(ART.glob('*.webp')) if f.stem.endswith(('-back', '-top'))]
with ThreadPoolExecutor(4) as pool: print(sum(pool.map(small, files)), 'made,', len(files), 'in all')
