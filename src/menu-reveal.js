// Version 6: the lit menu, discovered under the mouse. The menu as it was approved (black rows, white words) stays on
// top; directly under it, in line with it, every row is already lit as a rooftop screen: an orange band with the word
// running past in ink between black Move Media symbols. Wherever the mouse moves over the menu, a soft, rounded shape
// uncovers that lit layer: open exactly on the pointer, about 170 px across on a laptop, with a trail behind it that
// dries by itself in 1 to 1.6 seconds (a little longer after a quick movement). Our own code, after the idea of the
// home page of landonorris.com (the helmet under the face).
// Round 2 (10 December 2026): the shape no longer lags behind the pointer. See brush.js for the causes and the fix.
// One canvas, drawn only while the menu is open and something moves, and only in the small rectangle where the shape
// is; nothing on touch screens or with reduced motion (there the existing lit row of version 4 stays: the tapped row,
// or the focused or hovered row with a fade).
import { createBrush, unionRect, frameStats } from './brush.js';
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
  let W = 0, H = 0, dpr = 1, strips = [], built = '', raf = 0, open = false, prevBox = null, lastT = 0;
  const brush = createBrush();
  const stats = frameStats('menu');

  // each row's lit strip is drawn once, ahead of time (two periods of its running line), then only moved
  const build = () => {
    const nd = Math.min(2, devicePixelRatio || 1), key = `${innerWidth}x${innerHeight}@${nd}:${symbol.complete && symbol.naturalWidth ? 1 : 0}`;
    if (key === built) return;
    built = key; dpr = nd; W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    mask.width = W; mask.height = H;
    brush.R = clamp(innerWidth * 0.06, 60, 100);   // about 170 px across on a laptop
    const hidden = menu.hidden; if (hidden) { menu.style.visibility = 'hidden'; menu.hidden = false; }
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
      return { a, c, unit, h, r: null };
    });
    if (hidden) { menu.hidden = true; menu.style.visibility = ''; }
  };
  const rects = () => { for (const s of strips) { const r = s.a.getBoundingClientRect(); s.r = { left: r.left, top: r.top, width: r.width, height: r.height }; } };
  // drawn ahead: once the page has settled, and again whenever the pointer comes near the Menu button
  const ahead = () => { if (!open) build(); };
  symbol.addEventListener('load', () => { built = ''; ahead(); });
  document.fonts?.ready.then(() => { built = ''; (window.requestIdleCallback || setTimeout)(ahead, { timeout: 2000 }); });
  document.querySelector('[data-menu-open]')?.addEventListener('pointerenter', ahead);

  const move = (e) => {
    if (!open) return;
    brush.move(e, performance.now() / 1000);
    kick();
  };
  const leave = () => { brush.leave(); kick(); };

  const frame = (ts) => {
    raf = 0;
    if (!open) return;
    const t0 = performance.now(), t = ts / 1000, dt = lastT ? clamp(t - lastT, 0, 0.1) : 1 / 60;
    const iv = lastT ? (t - lastT) * 1000 : 0; lastT = t;
    const box = brush.path(t, dt);
    // only the rectangle where the shape is, or just was, is cleared and drawn again
    const D = unionRect(prevBox, box, W, H); prevBox = box;
    if (D) {
      mx.clearRect(D.x, D.y, D.w, D.h);
      if (box) {
        mx.save(); mx.beginPath(); mx.rect(D.x, D.y, D.w, D.h); mx.clip();
        mx.filter = `blur(${brush.feather()}px)`; mx.fillStyle = '#fff'; mx.fill(box.P); mx.filter = 'none';
        mx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(D.x * dpr, D.y * dpr, D.w * dpr, D.h * dpr);
      if (box) {
        ctx.save(); ctx.beginPath(); ctx.rect(D.x * dpr, D.y * dpr, D.w * dpr, D.h * dpr); ctx.clip();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // the lit layer, in line with the rows, the running line always moving (14 s a period, as before)
        for (const s of strips) {
          const r = s.r; if (!r || r.top > D.y + D.h || r.top + r.height < D.y) continue;
          const off = ((t / 14) * s.unit * 6) % s.unit;
          ctx.save(); ctx.beginPath(); ctx.rect(r.left, r.top, r.width, r.height); ctx.clip();
          ctx.drawImage(s.c, r.left - off, r.top, s.c.width / dpr, s.h);
          ctx.restore();
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(mask, D.x, D.y, D.w, D.h, D.x * dpr, D.y * dpr, D.w * dpr, D.h * dpr);
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
      }
    }
    stats.add({ iv, work: performance.now() - t0, ...brush.sample(performance.now() / 1000) });
    // keep drawing while the trail dries, the shape grows or shrinks, or the lit line runs under an open shape
    if (brush.busy()) kick(); else lastT = 0;
  };
  const kick = () => { if (!raf && open) raf = requestAnimationFrame(frame); };

  menu.addEventListener('pointermove', move);
  menu.addEventListener('pointerleave', leave);
  menu.addEventListener('scroll', () => { if (open) rects(); }, { passive: true });
  addEventListener('resize', () => { if (open) { build(); rects(); } });
  return {
    open() { open = true; brush.reset(); prevBox = null; lastT = 0; build(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); mx.clearRect(0, 0, mask.width, mask.height); rects(); setTimeout(() => { if (open) rects(); }, 1600); cv.style.opacity = '1'; kick(); },
    close() { open = false; cancelAnimationFrame(raf); raf = 0; brush.reset(); prevBox = null; cv.style.opacity = '0'; },
  };
}
