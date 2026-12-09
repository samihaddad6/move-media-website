// Concept B, "The window": what the page itself does, beside the beats (see story.js). Every value follows the scroll.
// The paper: a white sheet that rises over the film like a page, with a hole in it, the window, the exact shape of the
// rooftop screen; the window opens as a line that grows into the screen, then grows to the whole frame. The statement
// lights word by word; the photographs of the screen drift past at different speeds; the two faces slide in from
// either side and meet; the cards of Who it is for travel sideways.
import { screenWindow } from './story-def.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;

export function extraB(root, def) {
  const B = def.beats;
  const paper = root.querySelector('.paper'), win = root.querySelector('.window');
  const words = [...root.querySelectorAll('.st-words .w')];
  const gal = [...root.querySelectorAll('.gal .g')];
  const duoL = root.querySelector('.duo-l'), duoR = root.querySelector('.duo-r');
  const track = root.querySelector('.cards');
  const bar = document.querySelector('[data-bar]'), cue = document.querySelector('.hero-cue');
  // each photograph: where it starts across the page, its speed, and when it enters (the nearer, the faster)
  const G = [{ x: 0.05, d: 0.0 }, { x: 0.74, d: 0.14 }, { x: 0.09, d: 0.3 }, { x: 0.71, d: 0.44 }];   // each crosses the page in 0.56 of the beat
  let lastWords = -1;
  return (s) => {
    const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
    // 1. the paper rises over the city at the start, falls away when the window opens to the whole frame, and
    //    rises again for the last act
    const up1 = inout(seg(s, -0.15, 0.4)), gone = inout(seg(s, B.step3[0] - 0.42, B.step3[0] + 0.02)), up2 = inout(seg(s, B.faces[0] - 0.3, B.faces[0] + 0.2));
    const on = s < B.step3[0] + 0.1 ? up1 : up2;
    paper.style.visibility = on > 0.001 ? 'visible' : 'hidden';
    paper.style.clipPath = `inset(${((1 - on) * 100).toFixed(2)}% 0 0 0)`;
    // 2. the window: a line that opens into the shape of the screen, then grows to the whole frame
    const r = screenWindow();
    const open = inout(seg(s, B.step1[0] - 0.3, B.step1[0] + 0.15));
    const big = s < B.faces[0] - 0.3 ? gone : 0;
    let x = r.x, y = r.cy - (r.h / 2) * open, w = r.w * (0.25 + 0.75 * smooth(seg(open, 0, 0.6))), h = r.h * open;
    x = (W - w) / 2;
    if (big > 0) { x = lerp(x, 0, big); y = lerp(y, 0, big); w = lerp(w, W, big); h = lerp(h, H, big); }
    const shown = s > B.step1[0] - 0.3 && s < B.faces[0];
    win.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    win.style.width = `${shown ? w.toFixed(1) : 0}px`; win.style.height = `${shown ? h.toFixed(1) : 0}px`;
    win.style.borderRadius = `${lerp(4, 0, big).toFixed(1)}px`;
    // the header and the scroll cue take the colour of what is under them
    if (s > 0 && s < def.len) {
      const light = on > 0.5 && !(big > 0.5);
      bar.classList.toggle('is-light', light); cue?.classList.toggle('on-light', light);
    }
    // 3. the statement lights word by word as the visitor scrolls through it
    const p = seg(s, B.statement[0] + 0.15, B.statement[1] - 0.5), n = words.length;
    const key = Math.round(p * 400);
    if (key !== lastWords) { lastWords = key; words.forEach((wd, i) => { wd.style.opacity = (0.16 + 0.84 * smooth(clamp(p * (n + 3) - i))).toFixed(3); }); }
    // 4. the photographs of the screen drift up past the title, each at its own speed
    const u = (s - B.detail[0]) / (B.detail[1] - B.detail[0]);
    gal.forEach((g, i) => {
      const k = G[i], gh = g.offsetHeight || H * 0.4;
      const top = H * 1.02 - ((u - k.d) / 0.56) * (H * 1.02 + gh);
      const vis = top < H + 4 && top > -gh - 4;
      g.style.visibility = vis ? 'visible' : 'hidden';
      if (vis) g.style.transform = `translate3d(${((phone ? (i % 2 ? 0.38 : 0.04) : k.x) * W).toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    });
    // 5. the two faces slide in from either side and meet in the middle
    const m = inout(seg(s, B.faces[0] - 0.05, B.faces[0] + 0.7));
    duoL.style.transform = `translate3d(${(-(1 - m) * W * 0.6).toFixed(1)}px, 0, 0)`;
    duoR.style.transform = `translate3d(${((1 - m) * W * 0.6).toFixed(1)}px, 0, 0)`;
    // 6. the cards of Who it is for travel sideways as the visitor scrolls down
    if (track) {
      const tw = track.scrollWidth, pad = parseFloat(getComputedStyle(track).paddingLeft) || 24;
      const k = seg(s, B.who[0] + 0.35, B.who[1] - 0.25);
      track.style.transform = `translate3d(${(-(Math.max(0, tw - W + pad)) * k).toFixed(1)}px, 0, 0)`;
    }
  };
}
