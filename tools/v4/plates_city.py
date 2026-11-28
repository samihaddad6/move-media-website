"""Beirut at night from the hills (Unsplash sACdgzcdzEU): graded as in version 3, cut from the left only,
at full resolution, with its depth map cut the same way."""
import sys
sys.path.insert(0, '/home/claude/mm/tk')
from comp import *
b = load('/home/claude/mm/src/sara-calado-sACdgzcdzEU-unsplash.jpg')   # 6000 x 3376
H, W = b.shape[:2]
b = grade(b, sat=0.9, contrast=1.02)
b = vignette(b, 0.22)
d = cv2.imread('/home/claude/mm/src/sara-calado-sACdgzcdzEU-depth.png', -1).astype(np.float32) / 65535
d = cv2.resize(d, (W, H), interpolation=cv2.INTER_CUBIC)
def crop_right(im, aspect):
    h, w = im.shape[:2]; nw = min(w, int(round(h * aspect))); return im[:, w - nw:]
# dilate the near ground a little so the parallax tears open behind it, never across it
def prep(dd):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    dd = cv2.dilate(dd, k)
    return cv2.GaussianBlur(dd, (0, 0), 2.0)
for name, asp, sizes in (('city', 1.6, (3840, 2560, 1600)), ('city-tall', 0.5, (1200, 800))):
    im = crop_right(b, asp); dd = crop_right(d, asp)
    for w in sizes:
        h = int(round(w / asp))
        save(f'/home/claude/mm/plates/{name}-{w}.jpg', grain(cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA), 0.008, 1.2), 93)
    dw = sizes[-1] // 2 if name == 'city' else sizes[-1] // 2
    dd = prep(cv2.resize(dd, (dw, int(round(dw / asp))), interpolation=cv2.INTER_AREA))
    cv2.imwrite(f'/home/claude/mm/plates/{name}-depth.png', (dd.clip(0, 1) * 255).astype(np.uint8))
print('ok')
