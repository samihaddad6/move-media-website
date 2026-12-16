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
export const LAB_DUR = { a: 1.9, b: 1.8, c: 1.8, d: 2.2, e: 1.9 };

// the master symbol, as drawn by its own file (never retyped): its path, and its box in the 256 viewBox
const D = (symbolSvg.match(/\sd="([^"]+)"/) || [])[1];
const MBOX = { x0: 28, y0: 55.62, x1: 228, y1: 200.38 };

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

  const draw = { a: A, b: B, c: C }[which];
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
      if (which === 'e') return { mode: 3, p: seg(ti, 0, dur), cell: Math.round(Math.max(18, Math.min(30, H / 34)) * R) };
      return { mode: 0 };
    },
  };
}
