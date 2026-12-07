import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, out, outw, hz = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
im = np.array(Image.open(src).convert('RGB')).astype(np.float32); h, w, _ = im.shape
L = nd.gaussian_filter(im.mean(2), 1.0)
# the sea is a smooth band, lighter than the dark bodies of the buildings; lights belong to the city too
y0 = int(h * (hz + 0.006))
# the brightness of the open water in each column, read just below the horizon and smoothed across
sea = np.median(L[int(h * (hz + 0.015)):int(h * (hz + 0.035))], axis=0)
sea = nd.uniform_filter1d(sea, max(5, w // 40))
dark = L < sea[None, :] * 0.72
lit = L > np.maximum(70, sea[None, :] * 2.2)
city = np.zeros((h, w), bool)
run = max(6, h // 120)
sky = np.full(w, h - 1)
for x in range(w):
    c = (dark[:, x] | lit[:, x]).astype(np.int32)
    c[:y0] = 0
    # first row from which the next `run` rows are mostly city (a ship's light on the water is not)
    cs = np.convolve(c, np.ones(run, int), 'full')[run - 1:]
    idx = np.where(cs[y0:] >= run * 0.8)[0]
    if len(idx): sky[x] = y0 + idx[0]
# a few pixels of noise along the line removed, the shapes of the buildings kept
sky = nd.median_filter(sky, size=max(3, w // 900))
yy = np.arange(h)[:, None]
m = (yy >= sky[None, :]).astype(np.float32)
# soft by one pixel at the final size
img = Image.fromarray((m * 255).astype(np.uint8))
oh = round(h * outw / w)
img = img.resize((outw, oh), Image.LANCZOS)
img.save(out, optimize=True)
s = sky / h
print('coast', ' '.join(f'{v:.3f}' for v in np.percentile(s.reshape(20, -1) if w % 20 == 0 else s[:w // 20 * 20].reshape(20, -1), 50, axis=1)))
