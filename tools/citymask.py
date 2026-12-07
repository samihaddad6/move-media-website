import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src, out, outw, hz = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
floor = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0   # below this height, everything is city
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
    # above the floor only dark things count: the glow around a light is not a building (it is drawn over the words)
    c = (dark[:, x] | (lit[:, x] & (np.arange(h) >= int(h * floor)))).astype(np.int32)
    c[:y0] = 0
    # first row from which the next `run` rows are mostly city (a ship's light on the water is not)
    cs = np.convolve(c, np.ones(run, int), 'full')[run - 1:]
    idx = np.where(cs[y0:] >= run * 0.8)[0]
    if len(idx): sky[x] = y0 + idx[0]
# a few pixels of noise along the line removed, the shapes of the buildings kept
sky = nd.median_filter(sky, size=max(3, w // 900))
sky = np.minimum(sky, int(h * floor))
yy = np.arange(h)[:, None]
m = yy >= sky[None, :]
# thin things that stand above that line against the water (the cranes and structures of the port, masts): each
# pixel is compared with the water right around it on the same row, and only what is joined to the city is kept
# (so a ship out on the water stays behind the words)
y1 = int(h * (hz + 0.02))
Ls = nd.gaussian_filter(im.mean(2), 0.7)
bg = np.zeros_like(Ls); bg[y1:] = nd.median_filter(Ls[y1:], size=(1, max(31, w // 14)))
thin = np.zeros((h, w), bool)
thin[y1:] = Ls[y1:] < bg[y1:] - 5
thin = nd.binary_opening(thin, structure=np.ones((3, 1), bool))
# only pieces that stand up (a crane, a mast) are kept; small specks from the glow of the lights are dropped
tl, tn = nd.label(thin)
if tn:
    sl = nd.find_objects(tl)
    tall = np.array([0] + [(s_[0].stop - s_[0].start) >= max(8, h * 0.0055) for s_ in sl], bool)
    thin = tall[tl]
# joined, or standing on the line itself: a crane's feet can be lost in the light along the pier, so anything that
# reaches to within a few pixels of the city counts
near = nd.binary_dilation(m, structure=np.ones((3, 1), bool), iterations=max(4, h // 120))
lab, n = nd.label(thin | m)
keep = np.unique(lab[near & (lab > 0)])
m = (np.isin(lab, keep) & (thin | m)).astype(np.float32)
# soft by one pixel at the final size
img = Image.fromarray((m * 255).astype(np.uint8))
oh = round(h * outw / w)
img = img.resize((outw, oh), Image.LANCZOS)
img.save(out, optimize=True)
s = sky / h
print('coast', ' '.join(f'{v:.3f}' for v in np.percentile(s.reshape(20, -1) if w % 20 == 0 else s[:w // 20 * 20].reshape(20, -1), 50, axis=1)))
