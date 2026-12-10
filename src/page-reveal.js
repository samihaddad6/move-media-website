// Round 2 (10 December 2026): on the white pages of the story (the statement, "The screen, in detail.", "Two faces",
// "Who it is for"), the mouse uncovers another surface under the paper, with the same shape as the menu (brush.js):
// exactly on the pointer, a short trail behind it that closes by itself.
// Three options, to try on the v6 link with ?reveal=a, ?reveal=b or ?reveal=c (?reveal=off turns it off); a is the
// default since round 3 (Sami's choice), and it also runs on the first two steps of How it works, around the window:
//   a. "Screen on": under the paper lies the dark face of the screen with its unlit pixels; the words in the shape
//      are drawn again in white, the orange words stay orange.
//   b. "Sunset": under the paper lies Sunset Orange, like the lit rows of the menu; the words are drawn again in ink.
//   c. "Lit pixels": the paper stays white and only its matrix of dots lights up in orange under the pointer, like
//      the face of the screen switching on; the words are left untouched (the dots never fall on a letter).
// The words are drawn again from the page itself (their own font, size, spacing, position, mask and opacity), so
// nothing is half covered. Photographs, the window onto the film, the header, the scroll cue, the menu and the
// contact form are never covered: the photographs and the window are cut out of the shape, the header band and the
// scroll cue fade it out, and the menu and Contact lie outside the story. Only with a mouse; nothing on touch
// screens or with reduced motion. One canvas, drawn only while something moves (the pointer, the trail, the page).
import { createBrush, unionRect, frameStats } from './brush.js';
import { paperNow } from './story-b.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const OPTIONS = {
  a: { bg: '#0B0B0C', dot: 'rgba(244, 244, 243, 0.10)', dotR: 1.35, text: 'light' },
  b: { bg: '#FF5A1F', dot: 'rgba(11, 11, 12, 0.10)', dotR: 1.35, text: 'ink' },
  c: { bg: null, dot: '#FF5A1F', dotR: 2.4, text: 'keep' },
};
export const REVEAL_DEFAULT = 'a';   // round 3: Sami chose "Screen on" (10 December 2026)
const BEATS = ['statement', 'detail', 'step1', 'step2', 'faces', 'who'];
const TEXT = {
  statement: '.st-words .w, .b-text',
  detail: '.b-title .ln > span, .gal figcaption',
  step1: '.b-label, .step-n, .b-title .ln > span, .b-text',
  step2: '.step-n, .b-title .ln > span, .b-text',
  faces: '.b-title .ln > span, .b-text',
  who: '.b-title .ln > span, .who-name, .who-line',
};
const PICS = '.b-pic, .gal .g picture, .duo > div, .who-pic';

export function startPageReveal(story) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = new URLSearchParams(location.search).get('reveal');
  const key = q === null ? REVEAL_DEFAULT : q;
  document.documentElement.dataset.reveal = key;
  const opt = OPTIONS[key];
  if (!fine || reduced || !opt || !story) return null;
  const stage = document.querySelector('.story-stage'), root = document.querySelector('.story');
  const dotsEl = document.querySelector('.paper-dots'), frameEls = [...document.querySelectorAll('.paper-frame span')];
  const bar = document.querySelector('[data-bar]'), cue = document.querySelector('.hero-cue');
  const cv = document.createElement('canvas'); cv.className = 'page-lit'; cv.setAttribute('aria-hidden', 'true');
  stage.append(cv);
  const ctx = cv.getContext('2d');
  const mask = document.createElement('canvas'), mx = mask.getContext('2d');
  const brush = createBrush({ life: [0.32, 0.5], step: 7, max: 200 });   // a short trail: it closes within half a second
  const stats = frameStats('page');
  let W = 0, H = 0, dpr = 1, raf = 0, prevBox = null, lastT = 0, active = false, scrolledAt = 0, pattern = null;

  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); mask.width = W; mask.height = H;
    brush.R = clamp(W * 0.06, 60, 100) * 0.82;   // a little smaller than the menu's shape: about 140 px across
    // one dot of the paper's matrix (14 px apart, centred at 7 px), drawn at the screen's pixel density
    const p = document.createElement('canvas'), s = Math.round(14 * dpr); p.width = s; p.height = s;
    const x = p.getContext('2d'); x.fillStyle = opt.dot; x.beginPath(); x.arc(7 * dpr, 7 * dpr, opt.dotR * dpr, 0, Math.PI * 2); x.fill();
    pattern = ctx.createPattern(p, 'repeat');
    prevBox = null; ctx.clearRect(0, 0, cv.width, cv.height);
  };
  size(); addEventListener('resize', () => { size(); kick(); });

  // where the white pages are right now: the paper fully up, and one of the four parts on screen
  const where = () => {
    if (!(paperNow.on > 0.999)) return null;
    const on = story.beats.filter((b) => BEATS.includes(b.name) && b.el.style.visibility === 'visible');
    return on.length ? on : null;
  };

  // the words of an element, each with its box on the screen; the element's font, colour and opacity; the masks
  // (lines rising out of their masks, the strip of photographs) that clip it
  const cache = new WeakMap();
  const info = (el) => {
    let c = cache.get(el);
    if (!c) {
      const clips = []; let p = el.parentElement;
      while (p && p !== stage) { const o = getComputedStyle(p).overflow; if (o !== 'visible') clips.push(p); p = p.parentElement; }
      const words = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) words.push({ n, a: m.index, b: m.index + m[0].length, t: m[0] }); }
      c = { clips, words }; cache.set(el, c);
    }
    return c;
  };
  const range = document.createRange();
  const colour = (cs) => {
    const m = cs.color.match(/[\d.]+/g).map(Number), a = m.length > 3 ? m[3] : 1;
    const orange = m[0] > 200 && m[1] < 140;
    if (opt.text === 'light') return orange ? cs.color : `rgba(244, 244, 243, ${a})`;
    if (opt.text === 'ink') return `rgba(11, 11, 12, ${orange ? 1 : Math.max(a, 0.85)})`;
    return cs.color;
  };
  const opacity = (el) => { let o = 1; for (let p = el; p && p !== stage; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
  const hit = (r, D) => r.right > D.x && r.left < D.x + D.w && r.bottom > D.y && r.top < D.y + D.h;

  // draw the words of the parts on screen that fall inside D again, in the colour of the option (a and b), or cut
  // them out of the lit dots so no dot ever falls on a letter (c)
  const words = (beats, D) => {
    const els = [...frameEls];
    for (const b of beats) {
      els.push(...b.el.querySelectorAll(TEXT[b.name]));
      if (b.name === 'step2' && timer && timer.classList.contains('on')) els.push(...timer.querySelectorAll('.how-sec, .how-unit'));
    }
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (!r.width || !hit(r, D)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== 'visible') continue;
      const o = opacity(el); if (o < 0.02) continue;
      const { clips, words: ws } = info(el);
      ctx.save();
      for (const p of clips) { const k = p.getBoundingClientRect(); ctx.beginPath(); ctx.rect(k.left, k.top, k.width, k.height); ctx.clip(); }
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = o; ctx.fillStyle = colour(cs);
      const asc = ctx.measureText('Hg').fontBoundingBoxAscent;
      for (const w of ws) {
        range.setStart(w.n, w.a); range.setEnd(w.n, w.b);
        const k = range.getBoundingClientRect();
        if (!hit(k, D)) continue;
        if (opt.text === 'keep') { ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.fillRect(k.left - 2, k.top, k.width + 4, k.height); ctx.globalCompositeOperation = 'source-over'; }
        else ctx.fillText(w.t, k.left, k.top + asc);
      }
      ctx.restore();
    }
  };

  // the 10-second timer of step 2: its ring and its seconds drawn again in the option's colours, kept running while
  // the shape lies over it
  const timer = document.querySelector('.how-timer'), ring = timer?.querySelector('.t');
  let overTimer = false;
  const drawTimer = (D) => {
    overTimer = false;
    if (!timer || !timer.classList.contains('on') || opt.text === 'keep') return;
    const r = timer.getBoundingClientRect(); if (!r.width || !hit(r, D)) return;
    overTimer = true;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = (r.width / 2) * (30 / 32), lw = 1.5 * (r.width / 64);
    const o = opacity(timer), light = opt.text === 'light';
    ctx.save(); ctx.globalAlpha = o; ctx.lineWidth = lw;
    ctx.strokeStyle = light ? 'rgba(244, 244, 243, 0.22)' : 'rgba(11, 11, 12, 0.3)';
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    const f = 1 - (parseFloat(ring.style.strokeDashoffset) || 0);
    ctx.strokeStyle = light ? '#F4F4F3' : '#0B0B0C';
    ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
    ctx.restore();
  };

  const frame = (ts) => {
    raf = 0;
    const t0 = performance.now(), t = ts / 1000, dt = lastT ? clamp(t - lastT, 0, 0.1) : 1 / 60;
    const iv = lastT ? (t - lastT) * 1000 : 0; lastT = t;
    const beats = where();
    active = !!beats;
    if (!active) brush.leave();
    const box = brush.path(t, dt);
    const D = unionRect(prevBox, box, W, H); prevBox = box;
    if (D) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(D.x * dpr, D.y * dpr, D.w * dpr, D.h * dpr);
      if (box && beats) {
        mx.clearRect(D.x, D.y, D.w, D.h);
        mx.save(); mx.beginPath(); mx.rect(D.x, D.y, D.w, D.h); mx.clip();
        mx.filter = `blur(${brush.feather()}px)`; mx.fillStyle = '#fff'; mx.fill(box.P); mx.filter = 'none';
        mx.restore();
        ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip();
        // 1. the surface under the paper, and the paper's matrix of dots, in step with the page
        if (opt.bg) { ctx.fillStyle = opt.bg; ctx.fillRect(D.x, D.y, D.w, D.h); }
        const dy = dotsEl ? dotsEl.getBoundingClientRect().top : 0;
        ctx.save(); ctx.translate(0, dy); ctx.scale(1 / dpr, 1 / dpr); ctx.fillStyle = pattern;
        ctx.fillRect(D.x * dpr, (D.y - dy) * dpr, D.w * dpr, D.h * dpr); ctx.restore();
        // 2. the words, drawn again (or kept clear of the dots)
        words(beats, D);
        if (beats.some((b) => b.name === 'step2')) drawTimer(D); else overTimer = false;
        ctx.restore();
        // 3. the shape: soft, round, exactly on the pointer
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(mask, D.x, D.y, D.w, D.h, D.x * dpr, D.y * dpr, D.w * dpr, D.h * dpr);
        // 4. never over the photographs or the window onto the film; soft under the header and the scroll cue
        ctx.globalCompositeOperation = 'destination-out';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#000';
        for (const b of beats) for (const p of b.el.querySelectorAll(PICS)) {
          const r = p.getBoundingClientRect();
          if (r.width && hit(r, D) && getComputedStyle(p).visibility === 'visible') ctx.fillRect(r.left, r.top, r.width, r.height);
        }
        if (paperNow.win) { const w = paperNow.win; ctx.fillStyle = '#000'; ctx.fillRect(w.x - 1, w.y - 1, w.w + 2, w.h + 2); }
        // and never over the film where the arc at the top has opened the page
        if (paperNow.hole > 0.5) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(W / 2, 0, paperNow.hole + 1, 0, Math.PI * 2); ctx.fill(); }
        const hb = bar && !bar.classList.contains('hide') ? bar.getBoundingClientRect().bottom + 12 : 0;
        if (hb > D.y) { const g = ctx.createLinearGradient(0, 0, 0, hb); g.addColorStop(0, '#000'); g.addColorStop(0.7, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(D.x, 0, D.w, hb); }
        if (cue && +getComputedStyle(cue).opacity > 0.05) {
          const c = cue.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2, rr = Math.max(c.width, c.height) * 0.75;
          if (hit({ left: cx - rr, right: cx + rr, top: cy - rr, bottom: cy + rr }, D)) {
            const g = ctx.createRadialGradient(cx, cy, rr * 0.55, cx, cy, rr); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
          }
        }
        ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    stats.add({ iv, work: performance.now() - t0, ...brush.sample(performance.now() / 1000) });
    // keep drawing only while something moves: the pointer, the trail, the shape opening or closing, the page
    const moving = overTimer || brush.pts.length > 0 || Math.abs(brush.r - (brush.on ? brush.R : 0)) > 0.5 || t0 - scrolledAt < 160 || story.beats.some((b) => b.k > 0 && b.k < 1);
    if (moving && (box || active)) kick(); else lastT = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!where()) { if (brush.on || brush.busy()) { brush.leave(); kick(); } return; }
    brush.move(e, performance.now() / 1000); kick();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { brush.leave(); kick(); });
  document.documentElement.addEventListener('mouseleave', () => { brush.leave(); kick(); });
  addEventListener('scroll', () => { scrolledAt = performance.now(); if (brush.on || brush.busy()) kick(); }, { passive: true });
  window.__mmReveal = { key, brush };
  return { key };
}
