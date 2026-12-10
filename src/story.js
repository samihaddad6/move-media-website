// Version 6: the middle of the page is one story, told over the film in a single stage that stays on screen while
// the visitor scrolls (a tall section with a sticky stage inside it). Every part of the story (a "beat") has its
// place on the scroll, in screens from the top of the story. As the visitor reaches a beat, its lines rise out of
// their masks in a short, quick move (in time, so no line is ever left half way); while it is on screen it drifts a
// little with every turn of the wheel; when the visitor scrolls past it, it lifts and fades. The film (gl/site.js)
// reads the same position, so the camera, the pictures and the words move as one.
// Without the film (the version 3 page, reduced motion) none of this runs: the story is a normal page of pictures
// and words, in the same order.
import { CONCEPTS } from './story-def.js';
import { extraB } from './story-b.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const smooth = (x) => x * x * (3 - 2 * x);

export function startStory() {
  const root = document.querySelector('.story');
  if (!root || !document.documentElement.classList.contains('gl')) return null;
  const def = CONCEPTS[root.dataset.concept || 'b'];
  root.style.setProperty('--len', def.len);
  document.documentElement.classList.add('story-' + (root.dataset.concept || 'b'));
  // the anchors (About, How it works, Who it is for) sit on the scroll where their part of the story is fully in
  root.querySelectorAll('.story-at').forEach((a) => { root.prepend(a); });
  const beats = [...root.querySelectorAll('.beat')].map((el) => {
    const name = el.dataset.beat, [from, to] = def.beats[name];
    return { el, name, from, to, k: 0, mode: 'in', copy: el.querySelector('.b-copy') || el,
      lines: [...el.querySelectorAll('.ln > span')], rest: [...el.querySelectorAll('.b-text, .b-label, .step-n, .fig > span, .who-row')] };
  });
  const timer = root.querySelector('.how-timer'), ring = timer?.querySelector('.t'), sec = timer?.querySelector('.how-sec');
  const rows = [...root.querySelectorAll('.who-row')];
  const extra = root.dataset.concept === 'b' ? extraB(root, def) : null;
  const st = { s: -1, S: innerHeight, top: 0, def, whoRow: 0, hoverRow: -1, beats };
  const measure = () => {
    const r = root.getBoundingClientRect();
    st.top = r.top + scrollY; st.S = (root.offsetHeight - innerHeight) / def.len;
    root.querySelectorAll('.story-at').forEach((a) => {
      const k = def.anchors[a.id]; if (k != null) a.style.top = `${(k * st.S).toFixed(1)}px`;
    });
  };
  measure();
  addEventListener('resize', measure); addEventListener('load', measure); document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);
  // on a screen with a mouse, pointing at a row of Who it is for shows its picture in the film
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) rows.forEach((r, i) => { r.addEventListener('pointerenter', () => { st.hoverRow = i; }); r.addEventListener('pointerleave', () => { if (st.hoverRow === i) st.hoverRow = -1; }); });
  rows.forEach((r, i) => r.addEventListener('focusin', () => { st.hoverRow = i; }));

  let lastT = null;
  st.update = (y, t) => {
    const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.1); lastT = t;
    const s = (y - st.top) / st.S; st.s = s;
    let busy = false;
    // a beat that is leaving must be gone before the next one rises in the same place, so words never overlap
    const leaving = beats.some((b) => b.k > 0 && !(s - b.from >= 0 && s - b.from < b.to - b.from));
    for (const b of beats) {
      const len = b.to - b.from, a = s - b.from;
      const on = a >= 0 && a < len;
      // the lines rise in about 0.9 s, the beat leaves in about 0.3 s
      if (on && b.k < 1 && !(leaving && b.k === 0)) { b.k = Math.min(1, b.k + dt / 0.9); busy = true; }
      if (!on && b.k > 0) { if (b.mode === 'in' && b.k < 1) b.mode = 'out'; if (b.k >= 1) b.mode = 'out'; b.k = Math.max(0, b.k - dt / 0.3); busy = true; }
      if (b.k <= 0) b.mode = 'in';
      const vis = b.k > 0.001;
      b.el.style.visibility = vis ? 'visible' : 'hidden';
      if (!vis) continue;
      // with every turn of the wheel the words drift a little (4% of the screen over the whole beat)
      const drift = -clamp(a / len, -0.2, 1.2) * 4;
      if (b.mode === 'in') {
        const n = b.lines.length;
        b.lines.forEach((l, i) => { const v = expoOut(seg(b.k, i * 0.09, i * 0.09 + 0.62)); l.style.transform = `translate3d(0, ${((1 - v) * 108).toFixed(2)}%, 0)`; });
        const pv = expoOut(seg(b.k, 0.25 + Math.min(n, 4) * 0.05, 1));
        b.rest.forEach((r) => { r.style.opacity = pv.toFixed(3); r.style.transform = `translate3d(0, ${((1 - pv) * 16).toFixed(1)}px, 0)`; });
        b.el.style.opacity = '1';
        b.copy.style.transform = `translate3d(0, ${drift.toFixed(2)}vh, 0)`;
      } else {
        b.lines.forEach((l) => { l.style.transform = 'none'; });
        b.rest.forEach((r) => { r.style.opacity = '1'; r.style.transform = 'none'; });
        const o = smooth(b.k);
        b.el.style.opacity = o.toFixed(3);
        b.copy.style.transform = `translate3d(0, calc(${drift.toFixed(2)}vh - ${((1 - o) * 28).toFixed(1)}px), 0)`;
      }
    }
    extra?.(s, st.S);
    // the 10-second clock beside step 2
    if (timer) {
      const on = def.timer && s >= def.timer[0] && s < def.timer[1];
      timer.classList.toggle('on', !!on);
      if (on) { const f = (Date.now() % 10000) / 10000; ring.style.strokeDashoffset = String(1 - f); sec.textContent = String(10 - Math.floor(f * 10)); }
    }
    // Who it is for: the row in the middle of its run is the one shown in the film (or the one under the mouse)
    if (rows.length && def.who) {
      const [w0, w1] = def.who, i = clamp(Math.floor(seg(s, w0, w1) * rows.length), 0, rows.length - 1);
      const cur = st.hoverRow >= 0 ? st.hoverRow : i;
      if (cur !== st.whoRow) { st.whoRow = cur; rows.forEach((r, k) => r.classList.toggle('on', k === cur)); }
    }
    return busy;
  };
  rows[0]?.classList.add('on');
  window.__mmStory = st;
  return st;
}
