// "The window": what the page itself does, beside the beats (see story.js). Every value follows the scroll.
// The paper: a white sheet printed like a feature, that rises over the film like a page, with a hole in it, the
// window, the exact shape of the rooftop screen. The window opens as a line that grows into the screen, then grows
// to the whole frame. The paper is never empty and never shows a picture: a faint matrix of unlit dots, like the face
// of the screen when it is off, moves at a third of the scroll; one very large pale line of type travels sideways
// with the scroll behind the words; a hairline and two small labels at its foot name the part of the story, like the
// running foot of a printed page. The statement lights word by word; the photographs of the screen drift past at
// different speeds; the two faces slide in from either side and meet; the cards of Who it is for travel sideways.
import { screenWindow } from './story-def.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;

// the paper and its window along the story (s in screens): when the paper is up, when the window opens, when it
// fills the frame. Shared with the film (gl/film-b.js), so the page and the camera move as one.
export function paperAt(def, s) {
  const B = def.beats;
  const w1 = { open: [B.step1[0] - 0.3, B.step1[0] + 0.15], grow: [B.step3[0] - 0.42, B.step3[0] + 0.02] };
  const w2 = { open: [B.figures[0] - 0.45, B.figures[0] - 0.22], grow: [B.figures[0] - 0.22, B.figures[0] + 0.05] };
  let on, win = null;
  if (s < B.step3[0] + 0.1) {
    on = inout(seg(s, -0.15, 0.4));
    if (s > w1.open[0]) win = { open: inout(seg(s, ...w1.open)), big: inout(seg(s, ...w1.grow)) };
  } else if (s < B.figures[0] + 0.1) {
    on = inout(seg(s, B.faces[0] - 0.3, B.faces[0] + 0.2));
    if (s > w2.open[0]) win = { open: inout(seg(s, ...w2.open)), big: inout(seg(s, ...w2.grow)) };
  } else {
    on = inout(seg(s, B.who[0] - 0.35, B.who[0]));
  }
  if (win && win.big >= 1) on = 0;
  return { on, win };
}

export function extraB(root, def) {
  const B = def.beats;
  const paper = root.querySelector('.paper'), win = root.querySelector('.window');
  const deco = root.querySelector('.paper-deco'), dots = root.querySelector('.paper-dots'), run = root.querySelector('.paper-run'), part = root.querySelector('.pf-part');
  const words = [...root.querySelectorAll('.st-words .w')];
  const gal = [...root.querySelectorAll('.gal .g')], galBox = root.querySelector('.gal');
  const duoL = root.querySelector('.duo-l'), duoR = root.querySelector('.duo-r');
  const track = root.querySelector('.cards');
  const bar = document.querySelector('[data-bar]'), cue = document.querySelector('.hero-cue');
  // each photograph: where it sits across the page, and when it enters (each crosses the page in 0.56 of the part)
  const G = [{ x: 0.05, d: 0.0 }, { x: 0.74, d: 0.14 }, { x: 0.09, d: 0.3 }, { x: 0.735, d: 0.44 }];
  let lastWords = -1, lastPart = '';
  return (s, S) => {
    const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
    // 1. the paper, and its window
    const P = paperAt(def, s);
    paper.style.visibility = P.on > 0.001 ? 'visible' : 'hidden';
    paper.style.clipPath = `inset(${((1 - P.on) * 100).toFixed(2)}% 0 0 0)`;
    const r = screenWindow();
    if (P.win) {
      const o = P.win.open, big = P.win.big;
      let w = r.w * (0.25 + 0.75 * smooth(seg(o, 0, 0.6))), h = r.h * o, x = (W - w) / 2, y = r.cy - h / 2;
      if (big > 0) { x = lerp(x, 0, big); y = lerp(y, 0, big); w = lerp(w, W, big); h = lerp(h, H, big); }
      win.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      win.style.width = `${w.toFixed(1)}px`; win.style.height = `${h.toFixed(1)}px`;
      win.style.borderRadius = `${lerp(4, 0, big).toFixed(1)}px`;
      // the printed surface stops at the edge of the window, so nothing of it falls on the screen
      deco.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z")`;
    } else { win.style.width = '0px'; win.style.height = '0px'; deco.style.clipPath = 'none'; }
    // the printed surface: the dots move at a third of the scroll, the pale line sideways at half of it
    const px = s * (S || H);
    dots.style.transform = `translate3d(0, ${(-(px * 0.33) % 14).toFixed(1)}px, 0)`;
    const rw = (run.offsetWidth || W * 2) / 2;   // the line is written twice, so it loops without a seam
    run.style.transform = `translate3d(${(W * 0.08 - ((px * 0.45) % rw)).toFixed(1)}px, 0, 0)`;
    let name = def.parts[0][1]; for (const [k, n] of def.parts) if (s >= k) name = n;
    if (name !== lastPart) { lastPart = name; part.textContent = name; }
    // the header and the scroll cue take the colour of what is under them
    if (s > 0 && s < def.len) {
      const light = P.on > 0.5 && !(P.win && P.win.big > 0.5);
      bar.classList.toggle('is-light', light); cue?.classList.toggle('on-light', light);
    }
    // 2. the statement lights word by word as the visitor scrolls through it
    const p = seg(s, B.statement[0] + 0.15, B.statement[1] - 0.5), n = words.length;
    const key = Math.round(p * 400);
    if (key !== lastWords) { lastWords = key; words.forEach((wd, i) => { wd.style.opacity = (0.16 + 0.84 * smooth(clamp(p * (n + 3) - i))).toFixed(3); }); }
    // 3. the photographs of the screen drift up past the title
    const u = (s - B.detail[0]) / (B.detail[1] - B.detail[0]), GH = galBox?.clientHeight || H;
    gal.forEach((g, i) => {
      const k = G[i], gh = g.offsetHeight || H * 0.4;
      const top = GH * 1.02 - ((u - k.d) / 0.56) * (GH * 1.02 + gh);
      const vis = top < GH + 4 && top > -gh - 4;
      g.style.visibility = vis ? 'visible' : 'hidden';
      if (vis) g.style.transform = `translate3d(${((phone ? (i % 2 ? 0.38 : 0.04) : k.x) * W).toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    });
    // 4. the two faces slide in from either side and meet in the middle
    const m = inout(seg(s, B.faces[0] - 0.05, B.faces[0] + 0.7));
    duoL.style.transform = `translate3d(${(-(1 - m) * W * 0.6).toFixed(1)}px, 0, 0)`;
    duoR.style.transform = `translate3d(${((1 - m) * W * 0.6).toFixed(1)}px, 0, 0)`;
    // 5. the cards of Who it is for travel sideways as the visitor scrolls down
    if (track) {
      const tw = track.scrollWidth, pad = parseFloat(getComputedStyle(track).paddingLeft) || 24;
      const k = seg(s, B.who[0] + 0.35, B.who[1] - 0.25);
      track.style.transform = `translate3d(${(-(Math.max(0, tw - W + pad)) * k).toFixed(1)}px, 0, 0)`;
    }
  };
}
