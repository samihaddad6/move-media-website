// Version 6: the lit menu, discovered under the mouse. The menu as it was approved (black rows, white words) stays on
// top; directly under it, in line with it, every row is already lit as a rooftop screen: an orange band with the word
// running past in ink between black Move Media symbols. Wherever the mouse moves over the menu, a soft, rounded shape
// uncovers that lit layer. It follows the mouse with a short trail, like a brush that dries behind it: where the mouse
// has passed, the black closes again by itself in 1 to 1.6 seconds (a little longer after a quick movement); where the
// mouse rests, the shape stays open, about 170 px across on a laptop (bigger, with a longer trail, at Sami's request). Our own code, after the idea of the home page of
// landonorris.com (the helmet under the face).
// One small canvas, drawn only while the menu is open and something moves; nothing on touch screens or with reduced
// motion (there the existing lit row of version 4 stays: the tapped row, or the focused or hovered row with a fade).
const ORANGE = '#FF5A1F', INK = '#0B0B0C';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function startMenuReveal(menu, symbolSrc) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduced || !menu) return null;
  const links = [...menu.querySelectorAll('.menu-links a')];
  const cv = document.createElement('canvas'); cv.className = 'menu-lit'; cv.setAttribute('aria-hidden', 'true');
  menu.append(cv);
  const ctx = cv.getContext('2d');
  const mask = document.createElement('canvas'), mx = mask.getContext('2d');
  const symbol = new Image(); symbol.src = symbolSrc;
  let W = 0, H = 0, dpr = 1, MS = 1, R = 60, strips = [], raf = 0, open = false, t0 = performance.now();
  const pts = [];                       // the trail: points that dry one after another
  const head = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, r: 0, on: false, seen: false };
  let last = null;

  // each row's lit strip is drawn once (two periods of its running line), then only moved
  const build = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    mask.width = Math.round(W * MS); mask.height = Math.round(H * MS);
    R = clamp(innerWidth * 0.06, 60, 100);   // about 170 px across on a laptop
    strips = links.map((a) => {
      const label = a.querySelector('.ml').textContent;
      const cs = getComputedStyle(a), fs = parseFloat(cs.fontSize);
      const font = `700 ${fs}px "Inter Display", system-ui, sans-serif`;
      const c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = font; if ('letterSpacing' in x) x.letterSpacing = `${(-0.035 * fs).toFixed(2)}px`;
      const ww = x.measureText(label).width, pad = 0.22 * fs, sym = 0.62 * fs, sm = 0.12 * fs;
      const unit = ww + pad * 2 + sym + sm * 2;
      const h = Math.ceil(a.getBoundingClientRect().height);
      const n = Math.ceil((W + unit) / unit) + 1;
      c.width = Math.ceil(unit * n * dpr); c.height = Math.ceil(h * dpr);
      x.scale(dpr, dpr);
      x.font = font; if ('letterSpacing' in x) x.letterSpacing = `${(-0.035 * fs).toFixed(2)}px`;
      x.fillStyle = ORANGE; x.fillRect(0, 0, unit * n, h);
      const m = x.measureText('H'), cap = m.actualBoundingBoxAscent || fs * 0.7;
      const base = h / 2 + cap / 2;
      x.fillStyle = INK;
      for (let i = 0; i < n; i++) {
        const ox = i * unit;
        x.fillText(label, ox + pad, base);
        if (symbol.complete && symbol.naturalWidth) x.drawImage(symbol, ox + pad * 2 + ww + sm, h / 2 - sym / 2, sym, sym);
      }
      return { a, c, unit, h };
    });
  };
  symbol.addEventListener('load', () => { if (open) build(); });

  const now = () => (performance.now() - t0) / 1000;
  // a slow, smooth wobble, so the edge of the shape is a little organic, never a perfect circle
  const wob = (x, y, t) => 0.92 + 0.08 * Math.sin(x * 0.013 + t * 0.9) * Math.cos(y * 0.011 - t * 0.7);

  const move = (e) => {
    if (!open) return;
    const x = e.clientX, y = e.clientY, t = now();
    head.tx = x; head.ty = y;
    if (!head.seen) { head.seen = true; head.x = x; head.y = y; }
    head.on = true;
    if (last) {
      const dx = x - last.x, dy = y - last.y, d = Math.hypot(dx, dy), dt = Math.max(1e-3, t - last.t);
      const speed = d / dt;                              // px per second
      const life = 1.0 + 0.6 * clamp((speed - 300) / 2200);   // a long trail; quicker movements dry a little later
      const steps = Math.min(40, Math.ceil(d / 7));
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        pts.push({ x: last.x + dx * k, y: last.y + dy * k, t: t - (1 - k) * dt, life, r: R * (0.9 + 0.08 * clamp(speed / 2000)) });
      }
      if (pts.length > 420) pts.splice(0, pts.length - 420);
    }
    last = { x, y, t };
    kick();
  };
  const leave = () => { head.on = false; last = null; kick(); };

  const frame = () => {
    raf = 0;
    if (!open) return;
    const t = now();
    // the head follows the mouse a touch behind it (a soft spring), and opens to its full size where the mouse rests
    const k = 1 - Math.exp(-1 / 60 * 11);   // a softer spring: the shape drags further behind the mouse
    head.x += (head.tx - head.x) * k; head.y += (head.ty - head.y) * k;
    head.r += ((head.on ? R : 0) - head.r) * (1 - Math.exp(-1 / 60 * (head.on ? 9 : 6)));
    while (pts.length && t - pts[0].t > pts[0].life) pts.shift();
    // the mask: soft round shapes, blurred so they melt into one another
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mask.width, mask.height);
    mx.setTransform(MS, 0, 0, MS, 0, 0);
    mx.filter = `blur(${(2.2 * MS).toFixed(2)}px)`;   // a feather of a few pixels: soft, never a glow
    mx.fillStyle = '#fff';
    for (const p of pts) {
      const a = clamp((t - p.t) / p.life), r = p.r * (1 - a * a) * wob(p.x, p.y, t);   // it dries from the edge inward
      if (r < 1) continue;
      mx.beginPath(); mx.arc(p.x, p.y, r, 0, Math.PI * 2); mx.fill();
    }
    if (head.r > 0.5) { mx.beginPath(); mx.arc(head.x, head.y, head.r * wob(head.x, head.y, t), 0, Math.PI * 2); mx.fill(); }
    mx.filter = 'none';
    // the lit layer, in line with the rows, the running line always moving (14 s a period, as before)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    for (const s of strips) {
      const r = s.a.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) continue;
      const off = ((t / 14) * s.unit * 6) % s.unit;
      ctx.save(); ctx.beginPath(); ctx.rect(r.left, r.top, r.width, r.height); ctx.clip();
      ctx.drawImage(s.c, r.left - off, r.top, s.c.width / dpr, s.h);
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'destination-in';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(mask, 0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over';
    // keep drawing while the trail dries, the head grows or shrinks, or the lit line runs under an open shape
    if (pts.length || head.r > 0.5) kick();
  };
  const kick = () => { if (!raf && open) raf = requestAnimationFrame(frame); };

  menu.addEventListener('pointermove', move);
  menu.addEventListener('pointerleave', leave);
  addEventListener('resize', () => { if (open) build(); });
  return {
    open() { open = true; t0 = performance.now(); pts.length = 0; head.r = 0; head.on = false; head.seen = false; last = null; build(); cv.style.opacity = '1'; kick(); },
    close() { open = false; cancelAnimationFrame(raf); raf = 0; pts.length = 0; head.r = 0; cv.style.opacity = '0'; ctx.clearRect(0, 0, cv.width, cv.height); },
  };
}
