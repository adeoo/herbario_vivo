"""Turns painted toy trees (plain background, 1:1) into the little forest trees.

    python3 tools/art/cut-trees.py <folder with <plant>.webp files>
    python3 tools/art/cut-trees.py --nooks      only looks for the nooks again, in the trees that are already there

Needs: pip install numpy pillow scipy. For each plant it writes to art/trees/
  <plant>.webp        the whole tree, standing still (map, seed basket)
  <plant>-base.webp   the ground and the lower trunk
  <plant>-crown.webp  everything above; it sways around the point where both meet
and updates art/trees/manifest.json: which tree each stage uses, and under "spots"
  pivot = height of that meeting point, nooks = places in the crown where an animal can come out of the leaves
  (and hide in them again), best one first, [from the left, from the top], all in %.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from cutout import cut, picture

OUT = Path(__file__).resolve().parents[2] / 'art/trees'
SIZE, STILL, FOOT = 400, 192, .88
ANIMAL = .42   # size of an animal next to its tree (--s in styles.css)


ON_LOG = {'cravo-do-mato', 'guaimbe', 'barba-de-velho', 'caraguata', 'imbe-furado', 'flor-de-maio', 'chuva-de-ouro', 'cacto-macarrao'}   # air plants


def without_rim(a, fig, shadow, log=False):
    """Removes the brown side of the toy base: in every column, all that is under the last green."""
    h, w = fig.shape
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    grass = nd.binary_opening((g > r + 8) & (g > b + 20) & fig, iterations=1)
    ys = np.where(fig.any(1))[0]
    top = int(ys[-1] - .13 * h)
    keep, last = fig.copy(), np.full(w, -1)
    for x in range(w):
        col = np.where(grass[top:, x])[0]
        if len(col): last[x] = top + col[-1]
    xs = np.where(last > 0)[0]
    if log or len(xs) < .15 * w:   # stands on a branch instead of grass: only its shadow goes
        low = np.arange(h)[:, None] > ys[-1] - .045 * h
        fig = nd.binary_opening(fig & ~(shadow & low), iterations=2)
        x = np.where(fig.any(0))[0]
        ys = np.where(fig.any(1))[0]
        return fig, (x[0] + x[-1]) / 2, ys[-1]
    # the edge of the grass is half an ellipse: fit it, so that no brown teeth remain
    cx, rx = (xs[0] + xs[-1]) / 2, (xs[-1] - xs[0]) / 2 + 1
    mid = np.median(last[int(cx - rx * .3):int(cx + rx * .3)])
    side = min(np.median(last[xs[:6]]), np.median(last[xs[-6:]]))
    ry = max(mid - side, 4)
    X = np.arange(w)
    low = side + ry * np.sqrt(np.clip(1 - ((X - cx) / rx) ** 2, 0, 1)) - 2
    Y = np.arange(h)[:, None]
    keep &= (Y <= low) | (Y < side - 4)
    return keep, cx, side


def tree(path):
    a, fig, shadow = cut(path)
    keep, cx, ground = without_rim(a, fig, shadow, path.stem in ON_LOG)
    im = picture(a, keep)
    x0, y0, x1, y1 = im.getbbox()
    half = max(cx - x0, x1 - cx)
    s = max(2 * half / .86, (y1 - y0) / FOOT)
    sq = im.transform((640, 640), Image.AFFINE, (s / 640, 0, cx - s / 2, 0, s / 640, y1 - s * FOOT), Image.BICUBIC)
    # the neck: the lowest place above the ground where only the trunk is there
    al = np.asarray(sq)[..., 3] > 120
    wide = al.sum(1)
    g = int(((ground - (y1 - s * FOOT)) / s) * 640 - .10 * 640)
    first = np.argmax(wide > 0)   # low plants: not in the air above them
    rows = np.arange(max(int(.38 * 640), int(first + .6 * (g - first))), g)
    neck = int(np.median(rows[wide[rows] <= wide[rows].min() * 1.12]))
    return sq, neck / 640


def nooks(crown):
    """Where an animal can hide: a patch of leaves with no holes, as big as the animal when it ducks."""
    al = np.asarray(crown.resize((100, 100)))[..., 3] > 150
    Y, X = np.mgrid[0:100, 0:100] / 100
    top = [np.argmax(c) / 100 if c.any() else 1 for c in al.T]
    spots = []
    LOW = max(66, int(min(top) * 100) + 24)   # low plants: their leaves begin further down
    for xi in range(20, 81, 2):
        for yi in range(int(top[xi] * 100) + 2, LOW, 2):
            x, y = xi / 100, yi / 100
            patch = ((X - x) / (.45 * ANIMAL)) ** 2 + ((Y - y - .34 * ANIMAL) / (.34 * ANIMAL)) ** 2 < 1
            spots.append((al[patch].mean(), x, y))
    good = [s for s in spots if s[0] > .97] or [max(spots)]
    out = []
    # two shoulders and the top, then two places lower down between the leaves
    for x, deep in ((.68, .05), (.32, .05), (.5, .03), (.36, .22), (.63, .24)):
        want = (x, top[int(x * 100)] + deep)
        _, a, b = min(good, key=lambda s: abs(s[1] - want[0]) + abs(s[2] - want[1]))
        if all(abs(a - p) + abs(b - q) > .15 for p, q in out): out.append((a, b))
    return [[round(a * 100), round(b * 100)] for a, b in out]


def ants(sq):
    """Ants walking up the trunk (the embaúba that sloths love)."""
    big = sq.resize((1280, 1280), Image.LANCZOS)
    d, al = ImageDraw.Draw(big), np.asarray(big)[..., 3] > 120
    for i, y in enumerate((.585, .655, .72)):
        row = np.where(al[int(y * 1280)])[0]
        x, y = (row[0] + row[-1]) / 2 + (-1) ** i * 7, y * 1280
        for k in (-1, 0, 1):
            d.line([(x - 21, y + 18 * k + 6), (x, y + 6 * k), (x + 21, y + 18 * k + 6)], fill='#4a2417', width=4, joint='curve')
        for dy, s in ((-17, 10), (0, 8), (18, 13)):
            d.ellipse([x - s, y + dy - s, x + s, y + dy + s], fill='#6b3320')
    return big.resize(sq.size, Image.LANCZOS)


def save(mf, man):
    mf.write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n')


def main(folder):
    mf = OUT / 'manifest.json'
    man = json.loads(mf.read_text())
    spots = man.setdefault('spots', {})
    if folder == '--nooks':
        for name in spots: spots[name] = {'pivot': spots[name]['pivot'], 'nooks': nooks(Image.open(OUT / f'{name}-crown.webp'))}
        return save(mf, man)
    todo = [(f.stem, *tree(f)) for f in sorted(Path(folder).glob('*.webp'))]
    todo += [(n + '-ants', ants(sq), neck) for n, sq, neck in todo if n == 'embauba']
    for name, sq, neck in todo:
        a = np.asarray(sq).astype(np.float32)
        y = (np.arange(640) / 640)[:, None]
        crown, base = a.copy(), a.copy()
        crown[..., 3] *= np.clip((neck + .012 - y) / .012, 0, 1)
        base[..., 3] *= np.clip((y - neck + .02) / .008, 0, 1)
        for part, img in (('-base', base), ('-crown', crown)):
            Image.fromarray(img.astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f'{name}{part}.webp', quality=84)
        sq.resize((STILL, STILL), Image.LANCZOS).save(OUT / f'{name}.webp', quality=88)
        for stage in ('florida',) if name.endswith('-ants') else ('florida', 'ancestral'):
            man[f'{name}-{stage}'] = name
        spots[name] = {'pivot': round(neck * 100, 1), 'nooks': nooks(Image.fromarray(crown.astype(np.uint8), 'RGBA'))}
        print(name, spots[name])
    save(mf, man)


main(sys.argv[1])
