"""Shared by cut-trees.py and cut-animals.py: cuts a toy figure from its plain background."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def largest(mask):
    lab, n = nd.label(mask)
    return lab == 1 + np.argmax(nd.sum(mask, lab, range(1, n + 1)))


def cut(path, shade=.6, side=512, far=None):
    """Finds the figure on its plain background. Returns the colours, the figure's mask and the soft shadow under it.
    shade = how dark the shadow on the background may be (1 = no shadow).
    far = how different from the background a gap may look; small for see-through wings."""
    im = Image.open(path).convert('RGBA')
    if im.width > 1.3 * side: im = im.resize((side, side * im.height // im.width), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    if a[3, 3, 3] < 10:   # already without background
        fig = largest(a[..., 3] > 200)
        return a[..., :3], fig, ~fig
    a = a[..., :3]
    rim = np.concatenate([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    bg = np.median(rim, 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    # how different a gap may look, and its smallest size. On cream, white petals look like background.
    blue = bg[2] > bg[0]
    given = far
    far, small = (45, 20) if blue else (28, 40) if bg[1] < 228 else (22, 90)
    back = d < (given or far)
    ratio = a / np.maximum(bg, 1)   # the soft shadow on the background, under the base
    shadow = (np.ptp(ratio, axis=-1) < .09) & (ratio.mean(-1) > shade) & (np.arange(len(a))[:, None] > .72 * len(a))
    if blue: back |= shadow   # no bark is blue; on cream and peach this would eat the trunk
    lab, n = nd.label(back)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    size = nd.sum(back, lab, range(1, n + 1))
    away = np.isin(lab, edge[edge > 0]) | np.isin(lab, 1 + np.where(size > small)[0])   # also the gaps between branches
    fig = nd.binary_opening(~away, iterations=1)
    return a, largest(fig), shadow


def picture(a, mask):
    """Colours + mask as a picture with soft edges, without background colour on them."""
    alpha = nd.gaussian_filter(nd.binary_erosion(mask, iterations=1).astype(np.float32), .7)
    near = nd.distance_transform_edt(~nd.binary_erosion(mask, iterations=3), return_indices=True)[1]
    c = np.where((alpha < .995)[..., None], a[near[0], near[1]], a)
    return Image.fromarray(np.dstack([c, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
