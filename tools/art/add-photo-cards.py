"""Puts finished photo cards in the game (made with tools/art/photo-cards, see its README).

    python3 tools/art/add-photo-cards.py <folder with <plant>-<0|1|2|3>-back.png and -top.png>

Needs: pip install pillow. Each card is two pictures of the same size: "back" is the card with its scene,
"top" is everything that comes out of the card. Writes them to art/plants/, lists them in manifest.json
and removes the older painted picture of that card.
Then run tools/art/small-cards.py and node tools/picture-list.js.
"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'art/plants'
STAGE = ['broto', 'florida', 'ancestral', 'dupla']
mf = OUT / 'manifest.json'
man = json.loads(mf.read_text())
def save(f):
    plant, level, layer = f.stem.rsplit('-', 2)
    name = f'{plant}-{STAGE[int(level)]}'
    Image.open(f).convert('RGBA').save(OUT / f'{name}-{layer}.webp', quality=84, alpha_quality=90, method=5)
    return name, layer
files = sorted(p for p in Path(sys.argv[1]).glob('*.png') if p.stem.endswith(('-back', '-top')))
with ThreadPoolExecutor(4) as pool:
    for name, layer in pool.map(save, files):
        man[f'{name}-{layer}'] = f'{name}-{layer}.webp'
        old = man.pop(name + '-scene', None)
        if old: (OUT / old).unlink(missing_ok=True)
        print(name, layer, (OUT / f'{name}-{layer}.webp').stat().st_size // 1024, 'KB')
mf.write_text(json.dumps(man, indent=1) + '\n')
