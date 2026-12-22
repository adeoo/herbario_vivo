"""Puts painted card pictures (5:4) in the game.

    python3 tools/art/add-cards.py <folder with <plant>-<broto|florida|ancestral|dupla>.webp files>

Needs: pip install pillow. Writes art/plants/<name>.webp and lists it as that card's scene in art/plants/manifest.json.
"""
import json, sys
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'art/plants'
mf = OUT / 'manifest.json'
man = json.loads(mf.read_text())
for f in sorted(Path(sys.argv[1]).glob('*.webp')):
    if f.stem.rsplit('-', 1)[-1] not in ('broto', 'florida', 'ancestral', 'dupla'): continue
    im = Image.open(f).convert('RGB')
    im.resize((940, round(940 * im.height / im.width)), Image.LANCZOS).save(OUT / f.name, quality=84)
    man[f.stem + '-scene'] = f.name
    print(f.stem, im.size)
mf.write_text(json.dumps(man, indent=1) + '\n')
