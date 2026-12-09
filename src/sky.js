// Version 5: a trail of small square pixels in the night sky of the first screen, drawn by the mouse, like a cloud
// being drawn in dots (after the effect Sami liked on primero.com; our own code). A grid of 4 px cells holds an
// intensity; a soft round brush adds to it along the path of the mouse, more where the mouse moves faster; every
// cell fades by itself in about a second; a cell is drawn only when its intensity passes an 8 x 8 ordered (Bayer)
// dither, in one of three tones taken from the sky of the photograph. Cells are drawn only in the sky: above the
// line where the sea meets the sky and the outline of the city, never over the words, and never under the header.
// Decorative only (aria-hidden), mouse only, at the very top of the page only. A deliberate exception, asked for
// by Sami, to the rule against particles: it must stay calm and soft.
export const SKY_FOOT = false;   // the same trail over the closing skyline: switched off until Sami says yes

const CELL = 4, RADIUS = 40, SIGMA = 14, DECAY = 0.94, CAP = 1.3;
const BAYER = (() => {
  const b = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
  return b.map((r) => r.map((v) => (v + 0.5) / 64));
})();
// three tones from the sky of the photograph: a little lighter than the sky, a pale grey-blue, a soft off-white
const TONES = ['rgba(176, 202, 212, 0.5)', 'rgba(204, 219, 228, 0.66)', 'rgba(242, 240, 234, 0.78)'];

export function startSky(film) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine || !film || film.portrait) return;
  const city = film.shots.city;
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, cols = 0, rows = 0, I = null;
  let box = null, prevBox = null, raf = 0, lastT = 0, lastMove = 0, releaseT = 0, last = null;
  let words = null, wordsV = -1;
  const ptr = film.pointer = { x: 0.5, y: 0.5, on: false };

  const make = () => {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'sky-trail'; cv.setAttribute('aria-hidden', 'true');
    film.stage.canvas.after(cv);   // just above the film, below the page
    ctx = cv.getContext('2d'); size();
  };
  const size = () => {
    if (!cv) return;
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL); I = new Float32Array(cols * rows); box = prevBox = null;
  };
  const release = () => { if (!cv) return; cancelAnimationFrame(raf); raf = 0; cv.remove(); cv = ctx = I = null; };
  addEventListener('resize', () => { size(); });

  // where the trail may be drawn: the zone (top of the page, or the closing skyline when SKY_FOOT is on)
  const zone = () => {
    if (!film.openingDone) return null;
    if (scrollY <= 1) return 'top';
    if (SKY_FOOT && scrollY >= document.documentElement.scrollHeight - innerHeight - 2) return 'foot';
    return null;
  };
  // the words drawn in the film, as a small blocked map in picture coordinates (with a margin round each letter)
  const wordsMap = () => {
    if (wordsV === film.wordsV && words) return words;
    const src = film.wordsCanvas; wordsV = film.wordsV;
    if (!src) return (words = null);
    const w = 256, h = Math.max(1, Math.round(256 * src.height / src.width));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.filter = 'blur(3px)'; x.drawImage(src, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = d[i * 4] > 6 ? 1 : 0;
    return (words = { w, h, m });
  };
  // the film's own framing of the picture (gl.js cover() and the zoom about the camera's point, with the drift)
  const framing = () => {
    const ia = city.img[0] / city.img[1], va = W / H;
    const fit = va > ia ? [1, ia / va] : [va / ia, 1];
    const off = [(1 - fit[0]) * city.focal[0], (1 - fit[1]) * city.focal[1]];
    const c = city.cam, sh = c.shift || [0, 0];
    return { fit, off, at: c.at, z: c.zoom, sh, top: film.skyTop || 0.397, margin: (10 / H) * fit[1] / c.zoom };
  };
  const allowed = (F, wm, cx, cy, z) => {
    if (cy < 76) return false;                       // never under the header
    const bx = F.off[0] + (cx / W) * F.fit[0], by = F.off[1] + (cy / H) * F.fit[1];
    const u = F.at[0] + (bx - F.at[0] - F.sh[0]) / F.z, v = F.at[1] + (by - F.at[1] - F.sh[1]) / F.z;
    if (v > F.top - F.margin || u < 0 || u > 1 || v < 0) return false;
    if (z === 'top' && wm) { const mx = Math.min(wm.w - 1, Math.max(0, Math.floor(u * wm.w))), my = Math.min(wm.h - 1, Math.max(0, Math.floor(v * wm.h))); if (wm.m[my * wm.w + mx]) return false; }
    if (z === 'foot') { for (const r of film.footBlock?.() || []) if (cx > r.left - 8 && cx < r.right + 8 && cy > r.top - 8 && cy < r.bottom + 8) return false; }
    return true;
  };

  const grow = (b, c0, r0, c1, r1) => (b ? [Math.min(b[0], c0), Math.min(b[1], r0), Math.max(b[2], c1), Math.max(b[3], r1)] : [c0, r0, c1, r1]);
  const stamp = (px, py, a) => {
    const rc = Math.ceil(RADIUS / CELL), cc = Math.floor(px / CELL), cr = Math.floor(py / CELL), k = 1 / (2 * SIGMA * SIGMA);
    const c0 = Math.max(0, cc - rc), c1 = Math.min(cols - 1, cc + rc), r0 = Math.max(0, cr - rc), r1 = Math.min(rows - 1, cr + rc);
    for (let r = r0; r <= r1; r++) {
      const dy = (r + 0.5) * CELL - py;
      for (let c = c0; c <= c1; c++) {
        const dx = (c + 0.5) * CELL - px, d2 = dx * dx + dy * dy;
        if (d2 > RADIUS * RADIUS) continue;
        I[r * cols + c] += a * Math.exp(-d2 * k);
      }
    }
    box = grow(box, c0, r0, c1, r1);
  };

  const frame = (now) => {
    raf = 0;
    if (!cv) return;
    const dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 1 / 60; lastT = now;
    const f = Math.pow(DECAY, dt * 60), z = zone() || film.skyZone || 'top';
    const F = framing(), wm = wordsMap();
    // clear what was drawn last frame, fade, and draw again only inside the box that holds the trail
    const clear = prevBox && box ? grow(prevBox, ...box) : prevBox || box;
    if (clear) ctx.clearRect(clear[0] * CELL, clear[1] * CELL, (clear[2] - clear[0] + 1) * CELL, (clear[3] - clear[1] + 1) * CELL);
    let nb = null, any = false;
    if (box) {
      const paths = [new Path2D(), new Path2D(), new Path2D()];
      for (let r = box[1]; r <= box[3]; r++) {
        const by = BAYER[r & 7];
        for (let c = box[0]; c <= box[2]; c++) {
          const i = r * cols + c; let v = I[i];
          if (v < 0.004) { I[i] = 0; continue; }
          v *= f; I[i] = v; any = true; nb = grow(nb, c, r, c, r);
          if (v < by[c & 7]) continue;
          const cx = c * CELL, cy = r * CELL;
          if (!allowed(F, wm, cx + 2, cy + 2, z)) continue;
          paths[v < 0.45 ? 0 : v < 0.85 ? 1 : 2].rect(cx + 0.5, cy + 0.5, CELL - 1, CELL - 1);
        }
      }
      paths.forEach((p, k) => { ctx.fillStyle = TONES[k]; ctx.fill(p); });
    }
    prevBox = box; box = nb;
    if (any) { raf = requestAnimationFrame(frame); return; }
    // nothing left: the loop stops; the canvas is released after three seconds without movement
    lastT = 0; clearTimeout(releaseT); releaseT = setTimeout(() => { if (!raf && performance.now() - lastMove > 2900) release(); }, 3000);
  };
  window.__mmSky = () => { if (!I) return null; let mx = 0, n = 0, ok = 0; const F = framing(), wm = wordsMap(); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = I[r * cols + c]; if (v > mx) mx = v; if (v > 0.05) { n++; if (allowed(F, wm, c * CELL + 2, r * CELL + 2, 'top')) ok++; } } return { mx: +mx.toFixed(3), n, ok, F: { at: F.at, z: F.z, top: F.top, sh: F.sh }, words: wm && wm.m.reduce((a, b) => a + b, 0) }; };
  const kick = () => { if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); } };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.on = true; film.pointerMoved = true;
    const z = zone();
    if (!z) { last = null; return; }
    film.skyZone = z;
    make();
    const p = [e.clientX, e.clientY];
    if (last) {
      const dx = p[0] - last[0], dy = p[1] - last[1], d = Math.hypot(dx, dy);
      if (d > 0.5) {
        // the amount grows with the distance moved, capped so that a fast flick does not flood the sky
        const n = Math.max(1, Math.ceil(d / 6)), a = Math.min(CAP, d * 0.02 + d * d * 0.0009) / n;
        for (let k = 1; k <= n; k++) stamp(last[0] + (dx * k) / n, last[1] + (dy * k) / n, a);
      }
    }
    last = p; lastMove = performance.now(); kick();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; last = null; });
  addEventListener('blur', () => { ptr.on = false; last = null; });
  addEventListener('scroll', () => { last = null; }, { passive: true });
}
