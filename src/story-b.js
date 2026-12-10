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

// what the paper is doing right now, for the reveal on the white pages (page-reveal.js): how far it is up, and the
// window onto the film in px of the browser window, when there is one
export const paperNow = { on: 0, win: null, hole: 0 };

// the paper and its window along the story (s in screens): when the paper is up, when the window opens, when it
// fills the frame. Shared with the film (gl/film-b.js), so the page and the camera move as one.
// Round 4 (10 December 2026): every passage to or from the white page is one arc at the top of the screen. The paper
// always shows everything but a circle centred on the middle of the top edge; `hole` is that circle's size (0 none,
// 1 reaching the bottom corners, so no paper left). Onto the white page the circle closes (the city, the film, the
// traffic hang from the top in a half circle that closes up into it); off the white page it opens again from the top.
// Each arc takes 0.65 to 1.45 screens, eased gently, so it shows at an ordinary pace.
const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
export function paperAt(def, s) {
  const B = def.beats;
  const w1 = { open: [B.step1[0] - 0.3, B.step1[0] + 0.15], grow: [B.step3[0] - 0.55, B.step3[0] + 0.12] };
  const w2 = { open: [B.figures[0] - 0.7, B.figures[0] - 0.5], grow: [B.figures[0] - 0.5, B.figures[0] + 0.1] };
  let on, hole, win = null;
  if (s < B.step3[0] + 0.3) {
    on = ease(seg(s, -0.9, B.statement[0] - 0.05)); hole = 1 - on;
    if (s > w1.open[0]) win = { open: inout(seg(s, ...w1.open)), big: ease(seg(s, ...w1.grow)) };
  } else if (s < B.figures[0] + 0.3) {
    on = ease(seg(s, B.faces[0] - 0.45, B.faces[0] + 0.25)); hole = 1 - on;
    if (s > w2.open[0]) win = { open: inout(seg(s, ...w2.open)), big: ease(seg(s, ...w2.grow)) };
  } else {
    on = ease(seg(s, B.who[0] - 0.55, B.who[0] + 0.15)); hole = 1 - on;
  }
  if (win) { hole = Math.max(hole, win.big); if (win.big >= 1) on = 0; }
  return { on, win, hole };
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
  const galTitle = root.querySelector('.detail .b-title');
  // Round 2: the photographs travel in lanes. On a laptop, two lanes, one each side of the title (1 and 3 on the
  // left, 2 and 4 on the right), at two different speeds; on a phone, one lane under the title. Each lane's speed is
  // worked out from the length of the part so that every caption stays fully in view for as long as possible (about
  // two seconds at 0.75 screens a second), the photographs fade in with the title and never touch each other, the
  // title or the running foot.
  let lay = null, galOn = false;
  const layout = (W, H, S, phone) => {
    const GH = galBox.clientHeight;
    const tr = galTitle.getBoundingClientRect(), side = galBox.offsetTop < 24;   // on a laptop the photographs pass beside the title
    const items = gal.map((g, i) => {
      g.style.width = '';
      let w = g.offsetWidth, x;
      const right = i % 2 === 1, m = W * (phone ? 0.04 : i < 2 ? 0.035 : right ? 0.06 : 0.045);
      if (side) w = Math.min(w, right ? W - m - (tr.right + 32) : tr.left - 32 - m);
      if (w !== g.offsetWidth) g.style.width = `${w.toFixed(0)}px`;
      x = right ? W - m - w : m;
      const cap = g.querySelector('figcaption'), img = g.querySelector('picture');
      return { g, x, b: g.offsetHeight, h: img ? img.offsetHeight : g.offsetHeight * 0.8, c: cap ? cap.offsetHeight : 20 };
    });
    const lanes = phone || !side ? [[0, 1, 2, 3]] : [[0, 2], [1, 3]];
    const A = B.detail[0], E = B.detail[1], gap = phone ? 22 : 48;
    // the lanes start reading at different moments, so they move at different speeds
    const starts = lanes.length === 1 ? [A + 0.25] : [A + 0.25, A + 0.45];
    lanes.forEach((lane, li) => {
      const first = items[lane[0]], last = items[lane[lane.length - 1]];
      let run = 0; lane.forEach((k, j) => { items[k].off = run; if (j < lane.length - 1) run += items[k].b + gap; });
      const v = (run - first.b + GH + last.h + 10) / (E - 0.05 - starts[li]);   // px of photograph per screen of scroll
      const s0 = starts[li] - first.b / v;
      lane.forEach((k) => { items[k].v = v; items[k].s0 = s0; items[k].read = (GH - items[k].c) / v; });
    });
    return { W, H, S, phone, GH, items };
  };
  let lastWords = -1, lastPart = '', paperFixed = false;
  return (s, S) => {
    const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
    // 1. the paper, and its window
    const P = paperAt(def, s);
    const R0 = Math.hypot(W / 2, H) + 2, ir = R0 * P.hole;
    paper.style.visibility = P.hole < 0.999 ? 'visible' : 'hidden';
    // before the story reaches the top of the screen (the arc over the skyline begins while the first screen is
    // still scrolling up), the paper is held to the screen, so the arc always meets the top edge
    const early = s < 0;
    if (early !== paperFixed) { paperFixed = early; paper.style.position = early ? 'fixed' : ''; }
    // the arc: the white page is everything but a circle centred on the middle of the top edge
    paper.style.clipPath = ir < 0.5 ? 'none' : `path(evenodd, "M0 0H${W}V${H}H0Z M${(W / 2 - ir).toFixed(1)} 0a${ir.toFixed(1)} ${ir.toFixed(1)} 0 1 0 ${(2 * ir).toFixed(1)} 0a${ir.toFixed(1)} ${ir.toFixed(1)} 0 1 0 ${(-2 * ir).toFixed(1)} 0Z")`;
    paperNow.hole = ir;
    const r = screenWindow();
    if (P.win) {
      const o = P.win.open;
      // the window keeps its size: since round 4 the page opens around it in the arc at the top
      const w = r.w * (0.25 + 0.75 * smooth(seg(o, 0, 0.6))), h = r.h * o, x = (W - w) / 2, y = r.cy - h / 2;
      win.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      win.style.width = `${w.toFixed(1)}px`; win.style.height = `${h.toFixed(1)}px`;
      win.style.borderRadius = '4px';
      // the printed surface stops at the edge of the window, so nothing of it falls on the screen
      paperNow.win = { x, y, w, h };
      deco.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z")`;
    } else { win.style.width = '0px'; win.style.height = '0px'; deco.style.clipPath = 'none'; paperNow.win = null; }
    paperNow.on = P.on;
    // the printed surface: the dots move at a third of the scroll, the pale line sideways at half of it
    const px = s * (S || H);
    dots.style.transform = `translate3d(0, ${(-(px * 0.33) % 14).toFixed(1)}px, 0)`;
    const rw = (run.offsetWidth || W * 2) / 2;   // the line is written twice, so it loops without a seam
    run.style.transform = `translate3d(${(W * 0.08 - ((px * 0.45) % rw)).toFixed(1)}px, 0, 0)`;
    let name = def.parts[0][1]; for (const [k, n] of def.parts) if (s >= k) name = n;
    if (name !== lastPart) { lastPart = name; part.textContent = name; }
    // the header and the scroll cue take the colour of what is under them
    if (s > -0.45 && s < def.len) {
      // while an arc moves, the cue is dark while the white is under it at the bottom, the header while the white
      // covers its corners
      const light = P.hole < 0.999 && ir < Math.hypot(W / 2 - 70, 36);
      const cueLight = P.hole < 0.999 && ir < H - 80;
      bar.classList.toggle('is-light', light); cue?.classList.toggle('on-light', cueLight);
    }
    // 2. the statement lights word by word as the visitor scrolls through it
    const p = seg(s, B.statement[0] + 0.15, B.statement[1] - 0.5), n = words.length;
    const key = Math.round(p * 400);
    if (key !== lastWords) { lastWords = key; words.forEach((wd, i) => { wd.style.opacity = (0.16 + 0.84 * smooth(clamp(p * (n + 3) - i))).toFixed(3); }); }
    // 3. the photographs of the screen drift up past the title, in their lanes
    if (galBox && s > B.detail[0] - 0.05 && s < B.detail[1] + 0.05) {
      if (!lay || lay.W !== W || lay.H !== H || Math.abs(lay.S - (S || H)) > 1) { lay = layout(W, H, S || H, phone); window.__mmGal = lay; }
      galBox.style.opacity = smooth(seg(s, B.detail[0], B.detail[0] + 0.25)).toFixed(3);
      for (const it of lay.items) {
        const top = lay.GH - (s - it.s0) * it.v + it.off;
        const vis = top < lay.GH + 2 && top > -it.b - 2;
        it.g.style.visibility = vis ? 'visible' : 'hidden';
        if (vis) it.g.style.transform = `translate3d(${it.x.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      }
      galOn = true;
    } else if (galOn) {
      // outside the part (also after a jump past it), no photograph is left showing
      galOn = false; gal.forEach((g) => { g.style.visibility = 'hidden'; });
    }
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
