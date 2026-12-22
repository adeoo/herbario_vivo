"""Turns painted toy trees (plain background, 1:1) into the little forest trees.

    python3 tools/art/cut-trees.py <folder with <plant>.webp files>

Needs: pip install numpy pillow scipy. For each plant it writes to art/trees/
  <plant>.webp        the whole tree, standing still (map, seed basket)
  <plant>-base.webp   the ground and the lower trunk
  <plant>-crown.webp  everything above; it sways around the point where both meet
and updates art/trees/manifest.json: which tree each stage uses, and under "spots"
  pivot = height of that meeting point, perch = where a bird's feet touch the crown, [from the left, from the top], all in %.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

OUT = Path(__file__).resolve().parents[2] / 'art/trees'
SIZE, STILL, FOOT, PERCH_X = 400, 192, .88, .69


def cut(path):
    """The figure without its plain background, as float RGBA."""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    rim = np.concatenate([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    bg = np.median(rim, 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    # how different a gap may look, and its smallest size. On cream, white petals look like background.
    blue = bg[2] > bg[0]
    far, small = (45, 20) if blue else (28, 40) if bg[1] < 228 else (22, 90)
    back = d < far
    ratio = a / np.maximum(bg, 1)   # the soft shadow on the background, under the base
    shadow = (np.ptp(ratio, axis=-1) < .09) & (ratio.mean(-1) > .6) & (np.arange(len(a))[:, None] > .72 * len(a))
    if blue: back |= shadow   # no bark is blue; on cream and peach this would eat the trunk
    lab, n = nd.label(back)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    size = nd.sum(back, lab, range(1, n + 1))
    away = np.isin(lab, edge[edge > 0]) | np.isin(lab, 1 + np.where(size > small)[0])   # also the gaps between branches
    fig = nd.binary_opening(~away, iterations=1)
    lab, n = nd.label(fig)
    fig = lab == 1 + np.argmax(nd.sum(fig, lab, range(1, n + 1)))
    return a, fig, shadow


def without_rim(a, fig, shadow):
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
    if len(xs) < .15 * w:   # stands on a branch instead of grass: only its shadow goes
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
    keep, cx, ground = without_rim(a, fig, shadow)
    alpha = nd.gaussian_filter(nd.binary_erosion(keep, iterations=1).astype(np.float32), .7)
    # no background colour on the soft edge
    near = nd.distance_transform_edt(~nd.binary_erosion(keep, iterations=3), return_indices=True)[1]
    c = np.where((alpha < .995)[..., None], a[near[0], near[1]], a)
    im = Image.fromarray(np.dstack([c, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    x0, y0, x1, y1 = im.getbbox()
    half = max(cx - x0, x1 - cx)
    s = max(2 * half / .86, (y1 - y0) / FOOT)
    sq = im.transform((640, 640), Image.AFFINE, (s / 640, 0, cx - s / 2, 0, s / 640, y1 - s * FOOT), Image.BICUBIC)
    # the neck: the lowest place above the ground where only the trunk is there
    al = np.asarray(sq)[..., 3] > 120
    wide = al.sum(1)
    g = int(((ground - (y1 - s * FOOT)) / s) * 640 - .10 * 640)
    rows = np.arange(int(.38 * 640), g)
    neck = int(np.median(rows[wide[rows] <= wide[rows].min() * 1.12]))
    # the perch: a full patch of leaves on the right shoulder, or else (palms) the heart of the crown
    for x, half in ((PERCH_X, 60), (.5, 30)):
        k = int(x * 640)
        full = np.where((al[:, k - half:k + half].mean(1) > .9)[:int(.5 * 640)])[0]
        if len(full): break
    return sq, neck / 640, (x, full[0] / 640 if len(full) else .2)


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


def main(folder):
    mf = OUT / 'manifest.json'
    man = json.loads(mf.read_text())
    spots = man.setdefault('spots', {})
    todo = [(f.stem, *tree(f)) for f in sorted(Path(folder).glob('*.webp'))]
    todo += [(n + '-ants', ants(sq), neck, perch) for n, sq, neck, perch in todo if n == 'embauba']
    for name, sq, neck, perch in todo:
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
        spots[name] = {'pivot': round(neck * 100, 1), 'perch': [round(perch[0] * 100), round(float(perch[1]) * 100 + 4, 1)]}
        print(name, spots[name])
    mf.write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n')


main(sys.argv[1])
