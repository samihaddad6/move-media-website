"""Clean plate of the taxi roof at night (Unsplash Dzw3Jv5uFfU) for the live WebGL screen.
Same retouching and housing as version 3 (tools/comp_close.py), at twice the resolution, with the panel left unlit.
Writes the plate, its depth map (same crop) and the geometry the shader needs."""
import sys, json
sys.path.insert(0, '/home/claude/mm/tk')
from screen import *
K = 2.0
raw = load('/home/claude/mm/src/masahiro-miyagi-Dzw3Jv5uFfU-unsplash.jpg')
img = cv2.resize(raw, (4800, 3200), interpolation=cv2.INTER_AREA)
H, W = img.shape[:2]
k = lambda v: int(round(v * K))
m = np.zeros((H, W), np.uint8)
cv2.rectangle(m, (k(985), k(705)), (k(1422), k(940)), 255, -1)
cv2.rectangle(m, (k(985), k(932)), (k(1422), k(1060)), 255, -1)
small = cv2.resize(img, (2400, 1600), interpolation=cv2.INTER_AREA)
ms = cv2.resize(m, (2400, 1600), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint((small * 255).astype(np.uint8), ms, 15, cv2.INPAINT_TELEA).astype(np.float32) / 255
fill = cv2.GaussianBlur(cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 12)
mm = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 8)[..., None]
img = img * (1 - mm) + fill * mm
# the roof under the old sign: rebuild each row from the glossy roof beside it, as its reflections run sideways.
# Rows whose right-hand neighbour is the blue reflection bar take the left-hand side only.
x0, x1 = k(985) - 6, k(1422) + 6
for y in range(k(900), k(1062)):
    a = img[y, x0 - 24:x0].mean(axis=0); b = img[y, x1:x1 + 24].mean(axis=0)
    if b[2] > a[2] * 1.35 + 0.02 or b.mean() > a.mean() * 1.6 + 0.02:
        b = a
    t = np.linspace(0, 1, x1 - x0, dtype=np.float32)[:, None]
    row = a * (1 - t) + b * t
    wv = np.clip((y - k(900)) / 24.0, 0, 1)
    img[y, x0:x1] = img[y, x0:x1] * (1 - wv) + row * wv
band = np.zeros((H, W), np.float32); band[k(900):k(1062), x0:x1] = 1
band = cv2.GaussianBlur(band, (0, 0), 6)
img = img * (1 - band[..., None]) + cv2.GaussianBlur(img, (0, 0), sigmaX=10, sigmaY=1.5) * band[..., None]
img = grain(img, amount=0.013, size=1.6, seed=12, mask=band)
img = grain(img, amount=0.012, size=1.6, seed=11, mask=mm[..., 0])
cx, base = 1205 * K, 902 * K
w = 930 * K; h = int(w * 0.205)
quad = [(cx - w / 2 + 2 * K, base - h), (cx + w / 2 - 2 * K, base - h + 3 * K), (cx + w / 2, base + 3 * K), (cx - w / 2, base)]
posts = [((cx - w * 0.23, base - 2 * K), (cx - w * 0.23, 934 * K)), ((cx + w * 0.23, base), (cx + w * 0.23, 937 * K))]
axis = 936 * K
out = place(img, quad, content=None, night=True, posts=posts, refl=dict(axis_y=axis, strength=0.42, blur=10), blur=1.2,
            spill=None, seed=5, ss=1)
CROP = 2180
out = out[:CROP]
save('/home/claude/mm/plates/roof-plate-4800.jpg', out, 94)
for ww in (3840, 2400, 1200):
    save(f'/home/claude/mm/plates/roof-plate-{ww}.jpg', cv2.resize(out, (ww, int(CROP * ww / W)), interpolation=cv2.INTER_AREA), 92)
d = cv2.imread('/home/claude/mm/src/masahiro-miyagi-Dzw3Jv5uFfU-depth.png', -1).astype(np.float32) / 65535
d = cv2.resize(d, (W // 4, H // 4), interpolation=cv2.INTER_AREA)[:CROP // 4]
# the new housing stands where the sign stood: give it the roof's depth just in front
hm = np.zeros(d.shape, np.float32)
cv2.fillConvexPoly(hm, (np.float32(quad) / 4).astype(np.int32), 1.0)
for (a, b) in posts:
    cv2.line(hm, (int(a[0] / 4), int(a[1] / 4)), (int(b[0] / 4), int(b[1] / 4)), 1.0, 3)
roofd = float(np.median(d[int(axis / 4) + 4:int(axis / 4) + 20, int((cx - w / 3) / 4):int((cx + w / 3) / 4)]))
d = d * (1 - hm) + roofd * 0.97 * hm
d = cv2.GaussianBlur(d, (0, 0), 1.0)
cv2.imwrite('/home/claude/mm/plates/roof-depth.png', (d.clip(0, 1) * 65535).astype(np.uint16))
geo = dict(size=[W, CROP], face=[[x / W, y / CROP] for (x, y) in quad], panel=[0.08, 0.13, 0.84, 0.72],
           reflAxis=axis / CROP, reflStrength=0.42, spill=dict(c=[cx / W, (945 * K) / CROP], r=[w * 0.45 / W, 16 * K / CROP]),
           grain=estimate_noise(img, (20, 20, 600, 400)))
json.dump(geo, open('/home/claude/mm/plates/roof-geo.json', 'w'), indent=1)
print(json.dumps(geo))
