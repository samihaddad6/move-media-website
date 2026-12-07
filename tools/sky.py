import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
def skyline(path, hz):
    im = np.array(Image.open(path).convert('RGB')).astype(np.float32); h, w, _ = im.shape
    L = nd.gaussian_filter(im.mean(2), 1.0)
    y0 = int(h * (hz + 0.006))
    sea = np.median(L[int(h * (hz + 0.015)):int(h * (hz + 0.035))], axis=0)
    sea = nd.uniform_filter1d(sea, max(5, w // 40))
    dark = L < sea[None, :] * 0.72
    lit = L > np.maximum(70, sea[None, :] * 2.2)
    run = max(6, h // 120); sky = np.full(w, h - 1)
    for x in range(w):
        c = (dark[:, x] | lit[:, x]).astype(np.int32); c[:y0] = 0
        cs = np.convolve(c, np.ones(run, int), 'full')[run - 1:]
        idx = np.where(cs[y0:] >= run * 0.8)[0]
        if len(idx): sky[x] = y0 + idx[0]
    return sky / h, w, h
if __name__ == '__main__':
    s, w, h = skyline(sys.argv[1], float(sys.argv[2]))
    n = 40; b = s[:w // n * n].reshape(n, -1)
    print(' '.join(f'{v:.3f}' for v in np.percentile(b, 50, axis=1)))
    print(' p80', ' '.join(f'{v:.3f}' for v in np.percentile(b, 80, axis=1)))
