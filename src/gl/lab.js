// The opening lab (16 December 2026, ?lab=a..e on the preview only): five ways into the night city that replace
// MOVE and the flight into the O. Each one ends on the frame the approved opening hands over to (the city whole,
// the black gone), and the words then rise out of the sea exactly as before. Handout section 24.
import symbolSvg from '../media4/symbol-orange.svg?raw';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const inout = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);   // strong ease-in-out for moves
const out3 = (u) => 1 - Math.pow(1 - u, 3);                                         // ease-out for arrivals
const out5 = (u) => 1 - Math.pow(1 - u, 5);
const in3 = (u) => u * u * u;
const INK = '#0b0b0c', ORANGE = '#FF5A1F';

// how long each way in takes, from the end of the loader to the city whole (the approved opening took 4.9 s)
export const LAB_DUR = { a: 1.9, b: 1.8, c: 1.8, d: 2.2, e: 1.9, a1: 3.3, a2: 3.4, e1: 3.3, e2: 3.4 };

// the master symbol, as drawn by its own file (never retyped): its path, and its box in the 256 viewBox
const D = (symbolSvg.match(/\sd="([^"]+)"/) || [])[1];
const MBOX = { x0: 28, y0: 55.62, x1: 228, y1: 200.38 };
// round 2 (Sami, 16 December): the M before it has its cuts. The cuts are the gaps between the pieces of the master
// path and, in the right stroke, the spike its even-odd fill leaves open; read off the path, never redrawn
const GAPS = [
  [[61.35, 75.93], [120.71, 79.64], [125.67, 90.34], [56.36, 94.53]],
  [[158.83, 82.02], [210.2, 85.23], [152.11, 88.74]],
  [[45.19, 136.24], [87.28, 138.75], [85.11, 146.86], [41.67, 149.37]],
  [[95.36, 139.23], [151.29, 142.57], [150.79, 143.06], [98.54, 146.08]],
  [[36.29, 169.45], [78.6, 171.17], [77.93, 173.67], [34.7, 175.38]],
];
const PIECES = (D || '').split(/(?=M)/).map((d) => d.trim()).filter(Boolean);   // bottom left, middle left, body, cap, V

export function makeLab(stage, which, film) {
  const M = new Path2D(D);
  const cv = document.createElement('canvas');
  const x = cv.getContext('2d');
  const over = { tex: null, k: 0 };
  let W = 0, H = 0, R = 1;
  const size = () => {
    R = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * R); cv.height = Math.round(H * R);
  };
  size(); addEventListener('resize', size);
  const dur = LAB_DUR[which];

  // the loader's own mark: 56 px wide, centred (style.css .loader-mark), so the hand over has no seam
  const drawM = (cx, cy, wpx, skew = 0, alpha = 1) => {
    const s = wpx / 256;
    x.save(); x.translate(cx, cy); x.transform(1, 0, -skew, 1, 0, 0); x.scale(s, s); x.translate(-128, -128);
    x.globalAlpha = alpha; x.fillStyle = ORANGE; x.fill(M, 'evenodd'); x.restore();
  };
  // a cut of the symbol, as a horizontal wedge: thick at its tail (left), a point at its head
  const wedge = (x0, xh, y, th, headTh = 0) => {
    x.beginPath(); x.moveTo(x0, y - th / 2); x.lineTo(xh, y - headTh / 2); x.lineTo(xh + Math.max(8, th * 6) * (1 - headTh / Math.max(th, 0.001)), y); x.lineTo(xh, y + headTh / 2); x.lineTo(x0, y + th / 2); x.closePath(); x.fill();
  };

  const A = (ti) => {
    // 0 to 0.35 s: the mark gathers itself (grows a little, leans back); 0.35 to 0.95 s: it shoots off to the right,
    // leaning into the speed, and its cuts are left behind as long speed cuts; more cuts slice the black above and
    // below, from the middle outwards; 1.05 to 1.9 s: every cut widens until the black is gone
    const gather = inout(seg(ti, 0, 0.35)), go = in3(seg(ti, 0.3, 0.95));
    const w = 56 + 150 * gather;
    const cx = W / 2 - 10 * gather + go * (W * 0.62 + w);
    const skew = -0.08 * gather + 0.42 * out3(seg(ti, 0.3, 0.7));
    const open = inout(seg(ti, 0.9, dur));
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
    // the symbol's three cuts, at their own heights in the mark (viewBox units about its centre)
    const k = w / 256, mine = [[-43, 18], [15, 11], [44, 4]];
    const gap = H / 11, rows = [];
    for (let i = -6; i <= 6; i++) rows.push({ y: H / 2 + i * gap + gap * 0.5, th: [16, 7, 11, 5, 13][(i + 6) % 5], d: Math.abs(i + 0.5) });
    // the cuts of the mark itself trail behind it from the moment it moves
    mine.forEach(([dy, th]) => {
      const head = cx - w * 0.2 + skew * dy * k;
      if (go > 0) wedge(-20, head, H / 2 + dy * k, th * k * (1 + 0.5 * go), 0);
    });
    rows.forEach((r) => {
      const st = 0.42 + r.d * 0.03, run = out5(seg(ti, st, st + 0.4));
      if (run <= 0) return;
      const th = r.th + (gap * 1.25 - r.th) * open;
      wedge(-20, -20 + run * (W + 60), r.y, th, th * open);
    });
    x.globalCompositeOperation = 'source-over';
    if (go < 1) drawM(cx, H / 2, w, skew);
  };

  // a seeded list of speed cuts, the same on every visit
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rowsOpen = (ti, st0, o0, o1, gapN = 11) => {
    // cuts that slice the black from the middle outwards, then widen until it is gone
    const open = inout(seg(ti, o0, o1)), gap = H / gapN;
    for (let i = -Math.ceil(gapN / 2) - 1; i <= Math.ceil(gapN / 2); i++) {
      const y = H / 2 + i * gap + gap * 0.5, d = Math.abs(i + 0.5), th0 = [16, 7, 11, 5, 13][(i + 60) % 5];
      const st = st0 + d * 0.03, run = out5(seg(ti, st, st + 0.4));
      if (run <= 0) continue;
      const th = th0 + (gap * 1.25 - th0) * open;
      wedge(-20, -20 + run * (W + 60), y, th, th * open);
    }
  };
  const poly = (pts) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };

  const A1 = (ti) => {
    // the mark sits where the loader left it and grows a little, as if coming towards us; speed cuts stream past it
    // from the right, faster and more of them, and flicker through its own cuts; it leans, shoots off to the right,
    // and the cuts take the whole screen
    const grow = out3(seg(ti, 0, 1.2)), go = in3(seg(ti, 1.65, 2.25));
    const w = 56 + 104 * grow + 40 * inout(seg(ti, 1.2, 1.65));
    const cx = W / 2 + go * (W * 0.62 + w);
    const skew = 0.16 * out3(seg(ti, 0.4, 1.4)) + 0.26 * out3(seg(ti, 1.55, 1.9));
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
    const k = w / 256;
    for (let i = 0; i < 46; i++) {
      const ts = 0.18 + i * 0.034 + rnd(i) * 0.05;
      if (ti < ts) continue;
      const v = 900 + 4200 * clamp((ts - 0.18) / 1.6) + 600 * rnd(i + 7);     // px a second, faster as it goes
      const len = 140 + 700 * clamp((ts - 0.18) / 1.6) + 200 * rnd(i + 3);
      const th = 3 + 10 * rnd(i + 11) * (0.4 + 0.6 * clamp((ts - 0.18) / 1.6));
      // the first ones run at the heights of the mark's own cuts, then they spread over the whole screen
      const own = [-43, 6, 15, 44][i % 4] * k;
      const spread = clamp((ts - 0.5) / 0.9);
      // spread over the sky and the sea line, where the night is brightest, and a few over the city
      const yr = rnd(i + 5), ys = yr < 0.78 ? H * (0.1 + 0.5 * yr / 0.78) : H * (0.62 + 0.33 * (yr - 0.78) / 0.22);
      const y = H / 2 + own * (1 - spread) + (ys - H / 2) * spread;
      const head = W + 30 - v * (ti - ts);
      if (head + len < -20) continue;
      wedge(head, head + len, y, th, 0);
    }
    rowsOpen(ti, 1.85, 2.35, dur);
    x.globalCompositeOperation = 'source-over';
    if (go < 1) drawM(cx, H / 2, w, skew);
  };

  const A2 = (ti) => {
    // a whole M, with no cuts, comes towards us; the cuts slice through it one after another as it takes off, they run
    // on across the screen behind it, its pieces fly off to the right one by one, and the cuts open the night
    const w = 56 + 190 * inout(seg(ti, 0.05, 0.9));
    const kick = out3(seg(ti, 1.0, 1.4));
    const k = w / 256, cx0 = W / 2 + 14 * kick, cy = H / 2;
    const toX = (u) => cx0 + (u - 128) * k, toY = (v) => cy + (v - 128) * k;
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    // the cuts trail behind the mark, from its left edge to the left of the screen, once they are through it
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
    GAPS.forEach((g, i) => {
      const thr = seg(ti, 1.0 + i * 0.07, 1.22 + i * 0.07);
      const trail = out5(seg(ti, 1.15 + i * 0.07, 1.6 + i * 0.07));
      if (trail <= 0 || g.length < 4) return;
      const yl = toY((g[0][1] + g[3][1]) / 2), th = Math.max(2, (g[3][1] - g[0][1]) * k);
      const xr = toX(Math.min(g[0][0], g[3][0])) + 2;
      wedge(xr - (xr + 20) * trail, xr + (toX(g[1][0]) - xr) * thr, yl, th, 0);
    });
    rowsOpen(ti, 1.7, 2.3, dur);
    x.globalCompositeOperation = 'source-over';
    // the pieces: each slides off to the right in its turn (the lowest first), leaning into the speed
    const order = [0, 1, 4, 2, 3];
    PIECES.forEach((d, pi) => {
      const go = in3(seg(ti, 1.55 + order[pi] * 0.08, 2.15 + order[pi] * 0.08));
      if (go >= 1) return;
      const dx = go * (W * 0.7 + w), skew = 0.12 * kick + 0.3 * out3(seg(ti, 1.5 + order[pi] * 0.08, 1.9 + order[pi] * 0.08));
      x.save(); x.translate(cx0 + dx, cy); x.transform(1, 0, -skew, 1, 0, 0); x.scale(k, k); x.translate(-128, -128);
      x.fillStyle = ORANGE; x.fill(new Path2D(d), 'evenodd');
      x.restore();
    });
    // until a cut has gone through, its gap is closed: a whole M
    x.save(); x.translate(cx0, cy); x.transform(1, 0, -0.12 * kick, 1, 0, 0); x.scale(k, k); x.translate(-128, -128);
    x.fillStyle = ORANGE; x.strokeStyle = ORANGE; x.lineWidth = 0.8;
    GAPS.forEach((g, i) => {
      const thr = seg(ti, 1.0 + i * 0.07, 1.22 + i * 0.07);
      if (thr >= 1) return;
      const xs = g.map((p) => p[0]), x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, cut = x0 + (x1 - x0) * out3(thr);
      x.save(); x.beginPath(); x.rect(cut, 0, 256, 256); x.clip();
      poly(g); x.fill(); x.stroke(); x.restore();
    });
    x.restore();
  };

  const B = (ti) => {
    // the mark rushes at the camera (scale x 600 in 1.5 s), about a point in one of its own cuts; the cut is a slit
    // onto the city from the start, and becomes the whole frame
    const z = inout(seg(ti, 0.12, dur - 0.1));
    const S = Math.exp(z * Math.log(620));
    const w = 56 * S, k = w / 256;
    // the second cut of the symbol (between the body and the piece under it), its middle in viewBox units
    const P = [65.5, 142.8];
    const tx = W / 2 + (P[0] - 128) * k * 0.0, ty = H / 2;
    const ox = (P[0] - 128) * k, oy = (P[1] - 128) * k;
    const cx = tx - ox * clamp(z * 1.6), cy = ty - oy * clamp(z * 1.6);
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    x.save(); x.translate(cx, cy); x.scale(k, k); x.translate(-128, -128);
    x.fillStyle = ORANGE; x.fill(M, 'evenodd');
    x.globalCompositeOperation = 'destination-out';
    x.beginPath(); x.moveTo(30, 135.1); x.lineTo(87.28, 138.75); x.lineTo(85.11, 146.86); x.lineTo(30, 150.2); x.closePath(); x.fill();
    x.restore();
    x.globalCompositeOperation = 'source-over';
  };

  const C = (ti) => {
    // a thin warm line crosses the black like a taxi passing at night, slows, and lies on the sea line;
    // then the frame opens up and down from that line
    const hy = film.labHorizon * H;
    const run = out5(seg(ti, 0.0, 0.6));
    const open = inout(seg(ti, 0.6, dur));
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    const up = hy * open, down = (H - hy) * open;
    x.globalCompositeOperation = 'destination-out';
    if (open > 0) x.fillRect(0, hy - up, W, up + down);
    x.globalCompositeOperation = 'source-over';
    const head = -40 + run * (W + 40);
    const lw = 2;
    const a = 1 - smoothish(seg(ti, 0.7, 1.3));
    if (a > 0) {
      const g = x.createLinearGradient(head - W * 0.9, 0, head, 0);
      const tail = 1 - run;   // the tail fades while the line runs, and the whole line is even once it has landed
      g.addColorStop(0, `rgba(255,238,220,${(0.95 * (1 - tail)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,238,220,0.95)');
      x.fillStyle = g; x.globalAlpha = a;
      x.fillRect(Math.max(0, head - W * 0.9 - W * run), hy - up - lw / 2, head - Math.max(0, head - W * 0.9 - W * run), lw);
      if (open > 0) x.fillRect(0, hy + down - lw / 2, W, lw);
      x.globalAlpha = 1;
    }
  };
  const smoothish = (u) => u * u * (3 - 2 * u);

  const draw = { a: A, b: B, c: C, a1: A1, a2: A2 }[which];
  // returns what the edit needs this frame: the drawn layer over the city, or the shader's own way in (d, e)
  return {
    dur,
    step(ti) {
      if (ti >= dur + 0.05) return { mode: 0 };
      if (draw) {
        x.setTransform(R, 0, 0, R, 0, 0); x.clearRect(0, 0, W, H);
        draw(ti);
        if (over.tex) stage.update(over.tex, cv); else over.tex = stage.texture(cv);
        return { mode: 1, over: over.tex };
      }
      if (which === 'd') return { mode: 2, p: seg(ti, 0, dur) };
      if (which === 'e1') return { mode: 4, p: seg(ti, 0, dur), cell: Math.round(Math.max(30, Math.min(46, H / 20)) * R) };
      if (which === 'e2') return { mode: 5, p: seg(ti, 0, dur), cell: Math.round(Math.max(40, Math.min(64, H / 15)) * R) };
      if (which === 'e') return { mode: 3, p: seg(ti, 0, dur), cell: Math.round(Math.max(18, Math.min(30, H / 34)) * R) };
      return { mode: 0 };
    },
  };
}
