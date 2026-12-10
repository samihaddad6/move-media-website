// Round 2 (10 December 2026): the shape that uncovers a second layer under the mouse, shared by the menu
// (menu-reveal.js) and the white pages (page-reveal.js).
//
// Why it lagged in round 1, and what changed (measured on Sami's MacBook Air, see the handout):
// 1. The open shape followed the mouse through a soft spring (a time constant of about 90 ms), so at an ordinary quick
//    movement of 1,500 px a second it sat about 140 px behind the pointer, and the trail, which was laid at the real
//    pointer, ran ahead of it. Now the open shape is drawn at the pointer's own position, read from the latest
//    pointer event of that frame, with no smoothing at all; the trail is laid at the pointer's past positions, so it
//    always starts at the pointer and stays behind it.
// 2. The soft edge was made by a blur filter that the browser ran once for every round shape of the trail (up to
//    420 a frame), over a canvas the size of the window. Now all the shapes form one path, blurred once, and only
//    the small rectangle where the shape is (or just was) is cleared, masked and drawn.
// 3. The lit strips of the menu were redrawn and the canvases resized every time the menu opened, in the same frame
//    as its opening animation. Now they are drawn once ahead of time and kept.
// 4. The browser draws the page about one frame after it reads the mouse, while the system pointer is drawn at once.
//    Where Chrome offers a prediction of where the pointer will be at the next frame (getPredictedEvents), the shape
//    uses it, never more than one frame ahead, so it lands where the system pointer is when the frame is shown.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function createBrush(opts = {}) {
  const o = { life: [1.0, 1.6], step: 7, max: 420, wobble: true, feather: 2.2, predict: true, ...opts };
  const b = {
    R: o.R || 85, speed: 0, movedAt: 0, predicted: false, x: 0, y: 0, rx: 0, ry: 0, r: 0, on: false, seen: false, pts: [], last: null,
    // what the last frame drew, for the measurements: the pointer as the browser reported it, and the shape's centre
    stat: { px: 0, py: 0, cx: 0, cy: 0 },
  };
  const wob = (x, y, t) => (o.wobble ? 0.92 + 0.08 * Math.sin(x * 0.013 + t * 0.9) * Math.cos(y * 0.011 - t * 0.7) : 1);

  b.reset = () => { b.pts.length = 0; b.r = 0; b.on = false; b.seen = false; b.last = null; };
  // a pointer event: every position the pointer passed through since the last frame joins the trail
  b.move = (e, t, ox = 0, oy = 0) => {
    const list = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
    for (const c of list) {
      const x = c.clientX - ox, y = c.clientY - oy;
      if (b.last) {
        const dx = x - b.last.x, dy = y - b.last.y, d = Math.hypot(dx, dy), dt = Math.max(1e-3, t - b.last.t);
        const speed = d / dt; b.speed = speed; b.movedAt = t;
        const life = o.life[0] + (o.life[1] - o.life[0]) * clamp((speed - 300) / 2200);   // quicker movements dry a little later
        const steps = Math.min(40, Math.ceil(d / o.step));
        for (let i = 1; i <= steps; i++) {
          const k = i / steps;
          b.pts.push({ x: b.last.x + dx * k, y: b.last.y + dy * k, t: t - (1 - k) * Math.min(dt, 0.05), life, r: b.R * (0.9 + 0.08 * clamp(speed / 2000)) });
        }
        if (b.pts.length > o.max) b.pts.splice(0, b.pts.length - o.max);
      }
      b.last = { x, y, t };
    }
    b.rx = e.clientX - ox; b.ry = e.clientY - oy;
    b.x = b.rx; b.y = b.ry; b.predicted = false;
    if (o.predict && e.getPredictedEvents) {
      const p = e.getPredictedEvents(), q = p && p.length ? p[p.length - 1] : null;
      if (q) {
        const px = q.clientX - ox, py = q.clientY - oy, d = Math.hypot(px - b.rx, py - b.ry);
        // never more than one frame of the current movement ahead, and nothing when the pointer barely moves
        if (d > 0.5 && d < 60) { b.x = px; b.y = py; b.predicted = true; }
      }
    }
    if (!b.seen) { b.seen = true; b.r = b.R * 0.55; }   // it opens at the pointer, already half open
    b.on = true;
  };
  b.leave = () => { b.on = false; b.last = null; };

  // one frame: dry the trail, open or close the shape, and write one path of round shapes; returns the rectangle
  // (in CSS px, including the soft edge) that it covers, or null when nothing is left
  b.path = (t, dt) => {
    b.r += ((b.on ? b.R : 0) - b.r) * (1 - Math.exp(-dt * (b.on ? 16 : 7)));
    while (b.pts.length && t - b.pts[0].t > b.pts[0].life) b.pts.shift();
    const P = new Path2D(), f = o.feather * 3;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (x, y, r) => { P.moveTo(x + r, y); P.arc(x, y, r, 0, Math.PI * 2); if (x - r < x0) x0 = x - r; if (y - r < y0) y0 = y - r; if (x + r > x1) x1 = x + r; if (y + r > y1) y1 = y + r; };
    for (const p of b.pts) {
      const a = clamp((t - p.t) / p.life), r = p.r * (1 - a * a) * wob(p.x, p.y, t);   // it dries from the edge inward
      if (r >= 1) add(p.x, p.y, r);
    }
    if (b.r > 0.5) add(b.x, b.y, b.r * wob(b.x, b.y, t));
    b.stat.px = b.rx; b.stat.py = b.ry; b.stat.cx = b.x; b.stat.cy = b.y;
    if (x0 === Infinity) return null;
    return { P, x: Math.floor(x0 - f), y: Math.floor(y0 - f), w: Math.ceil(x1 - x0 + 2 * f) + 1, h: Math.ceil(y1 - y0 + 2 * f) + 1 };
  };
  // one line of the measurements for this frame
  b.sample = (t) => {
    const d = Math.hypot(b.stat.cx - b.stat.px, b.stat.cy - b.stat.py), sp = t - b.movedAt < 0.05 ? b.speed : 0;
    return { dist: b.predicted ? 0 : d, ahead: b.predicted ? d : 0, speed: sp };
  };
  b.busy = () => b.pts.length > 0 || b.r > 0.5;
  b.feather = () => o.feather;
  return b;
}

// the union of two rectangles, clipped to the window
export function unionRect(a, c, W, H) {
  if (!a && !c) return null;
  const r = !a ? c : !c ? a : { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y), w: Math.max(a.x + a.w, c.x + c.w) - Math.min(a.x, c.x), h: Math.max(a.y + a.h, c.y + c.h) - Math.min(a.y, c.y) };
  const x = clamp(r.x, 0, W), y = clamp(r.y, 0, H), x1 = clamp(r.x + r.w, 0, W), y1 = clamp(r.y + r.h, 0, H);
  return x1 > x && y1 > y ? { x, y, w: x1 - x, h: y1 - y } : null;
}

// a small record of the last frames, for the measurements (window.__mmBrush)
export function frameStats(name) {
  const N = 600, rows = [];
  const all = (window.__mmBrush = window.__mmBrush || {});
  const st = {
    add(r) { rows.push(r); if (rows.length > N) rows.shift(); },
    clear() { rows.length = 0; },
    summary() {
      if (!rows.length) return null;
      const q = (arr, k) => { const s = [...arr].sort((a, c) => a - c); return +s[Math.min(s.length - 1, Math.floor(k * s.length))].toFixed(2); };
      const iv = rows.map((r) => r.iv).filter((x) => x > 0), work = rows.map((r) => r.work), dist = rows.map((r) => r.dist), ahead = rows.map((r) => r.ahead);
      const moving = rows.filter((r) => r.speed > 600);
      return {
        frames: rows.length,
        fps: iv.length ? +(1000 / (iv.reduce((a, c) => a + c, 0) / iv.length)).toFixed(1) : null,
        interval_p50: iv.length ? q(iv, 0.5) : null, interval_p95: iv.length ? q(iv, 0.95) : null, interval_max: iv.length ? q(iv, 1) : null,
        long_frames_over_20ms: iv.filter((x) => x > 20).length,
        work_ms_p50: q(work, 0.5), work_ms_p95: q(work, 0.95), work_ms_max: q(work, 1),
        dist_px_max: q(dist, 1), dist_px_p95: q(dist, 0.95),
        moving_frames: moving.length, moving_speed_px_s_p50: moving.length ? q(moving.map((r) => r.speed), 0.5) : null,
        predicted_ahead_px_p50: moving.length ? q(moving.map((r) => r.ahead), 0.5) : 0, predicted_ahead_px_max: ahead.length ? q(ahead, 1) : 0,
      };
    },
    rows,
  };
  all[name] = st;
  return st;
}
