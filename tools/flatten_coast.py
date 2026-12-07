# Straightens the line where the city meets the sea in the opening picture, keeping the sky and the horizon as they are:
# each column below the horizon is stretched or squeezed a little, so the top of the city lies at one height.
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
from sky import skyline
# run from a folder holding the ORIGINAL city-3840.jpg, city-2560.jpg and city-depth.png (git history before 7 Dec);
# writes the straightened ones to out/
HZ, C = 0.397, 0.468
s, w, h = skyline('city-3840.jpg', HZ)
n = 48; b = np.percentile(s[:w // n * n].reshape(n, -1), 55, axis=1)
b = np.clip(b, 0.44, 0.512)
b = nd.gaussian_filter1d(b, 1.6, mode='nearest')
xs = (np.arange(n) + 0.5) / n
def coast(x): return np.interp(x, xs, b)
json.dump({'xs': xs.tolist(), 'b': b.tolist(), 'C': C, 'HZ': HZ}, open('coast.json', 'w'))
def src_y(yo, c):
    # yo: output height (0..1), c: the coast in that column (0..1) -> the height to read in the original
    return np.where(yo <= HZ, yo, np.where(yo <= C, HZ + (yo - HZ) * (c - HZ) / (C - HZ), c + (yo - C) * (1 - c) / (1 - C)))
def warp(path, out, mode='RGB', q=None):
    im = Image.open(path); im = im.convert(mode); a = np.array(im).astype(np.float32)
    H, W = a.shape[:2]
    X = (np.arange(W) + 0.5) / W; c = coast(X)
    Y = (np.arange(H) + 0.5) / H
    sy = src_y(Y[:, None], c[None, :]) * H - 0.5
    sx = np.broadcast_to(np.arange(W)[None, :], (H, W)).astype(np.float32)
    chans = [a] if a.ndim == 2 else [a[..., i] for i in range(a.shape[2])]
    res = [nd.map_coordinates(ch, [sy, sx], order=3 if mode == 'RGB' else 1, mode='nearest') for ch in chans]
    r = res[0] if len(res) == 1 else np.stack(res, -1)
    img = Image.fromarray(np.clip(r, 0, 255).astype(np.uint8))
    if q: img.save(out, quality=q, optimize=True, progressive=True)
    else: img.save(out, optimize=True)
import sys
for p, o, m, q in [('city-3840.jpg', 'out/city-3840.jpg', 'RGB', 92), ('city-2560.jpg', 'out/city-2560.jpg', 'RGB', 90), ('city-depth.png', 'out/city-depth.png', 'L', None)]:
    warp(p, o, m, q)
# the port, where the camera later dives in: same place in the straightened picture
px, py = 0.7798, 0.5118; c = coast(px)
# invert src_y for one point
ys = np.linspace(0, 1, 200001); yo = ys[np.argmin(abs(src_y(ys, c) - py))]
print('coast left/right', b[0], b[-1], 'port y ->', round(float(yo), 4))
