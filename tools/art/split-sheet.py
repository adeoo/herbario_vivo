"""Splits a painted sheet (several figures on one plain background) into one square picture per figure.

    python3 tools/art/split-sheet.py <out folder> <sheet.webp> <columns> <name,name,...>     names row by row, - = skip
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

out, sheet, cols, names = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]), sys.argv[4].split(',')
a = np.asarray(Image.open(sheet).convert('RGB')).astype(np.float32)
h, w = a.shape[:2]
bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), 0)
fig = nd.binary_closing(np.sqrt(((a - bg) ** 2).sum(-1)) > 30, iterations=2)
lab, n = nd.label(fig)
size = nd.sum(fig, lab, range(1, n + 1))
mid = nd.center_of_mass(fig, lab, range(1, n + 1))
rows = -(-len(names) // cols)
big = {}   # the biggest piece whose middle is in a cell is that cell's figure; loose bits follow the nearest cell
cell = [min(int(y / h * rows), rows - 1) * cols + min(int(x / w * cols), cols - 1) for y, x in mid]
for i, name in enumerate(names):
    if name == '-': continue
    mine = np.isin(lab, [k + 1 for k in range(n) if cell[k] == i and size[k] > 12])
    other = nd.binary_dilation((lab > 0) & ~mine, iterations=3) & ~mine
    ys, xs = np.where(mine)
    s = int(max(np.ptp(ys), np.ptp(xs)) * 1.12)
    cy, cx = (ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2
    clean = np.where(other[..., None], bg, a)
    pic = np.full((s, s, 3), bg, np.float32)
    y0, x0 = cy - s // 2, cx - s // 2
    Y, X = np.arange(max(y0, 0), min(y0 + s, h)), np.arange(max(x0, 0), min(x0 + s, w))
    pic[np.ix_(Y - y0, X - x0)] = clean[np.ix_(Y, X)]
    Image.fromarray(pic.astype(np.uint8)).save(out / f'{name}.webp', lossless=True)
