// Round 4 (10 December 2026): five new pointer ideas for Move Media (see pointer-lab.css for what each one is).
// Used by /pointer-options.html, and by the home page only when its address asks for one (?pointer=1 to 5).
// Every part of the pointer is moved inside the pointer event itself, to the exact position the browser reports:
// nothing eases towards the mouse, so nothing lags. Only the change of shape over a link is animated.
import './pointer-lab.css';
import symbol from './media4/symbol-orange.svg';

const LINK = 'a, button, [role="button"], summary, label[for]';
const FIELD = 'input, textarea, select';
const words = (el) => {
  if (el.matches('[data-menu-open]')) return 'Menu';
  if (el.matches('[data-menu-close]')) return 'Close';
  if (el.matches('button[type="submit"], .send, form button')) return 'Send';
  const t = (el.getAttribute('aria-label') || el.querySelector('.ml')?.textContent || el.textContent || '').replace(/\s+/g, ' ').trim();
  return t.length && t.length <= 22 ? t : 'Open';
};

// surfaceAt(target, x, y) says what lies under the pointer besides links and fields: 'media' (a photograph, the
// film), 'dark' (a dark surface such as the menu) or 'light'
export function startPointer(kind, surfaceAt = () => 'light') {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine || !(kind >= 1 && kind <= 5)) return null;
  const root = document.documentElement; root.classList.add('pl-on');
  // two layers: one drawn normally, one that turns what lies beneath it to its negative (a blend mode only works on
  // the layer itself, not on what is inside it)
  const pl = document.createElement('div'); pl.className = `pl pl${kind} off`; pl.setAttribute('aria-hidden', 'true');
  const px = document.createElement('div'); px.className = `pl plx pl${kind} off`; px.setAttribute('aria-hidden', 'true');
  if (kind === 1) { px.innerHTML = '<div class="tip"></div>'; pl.innerHTML = `<div class="scr"><img src="${symbol}" alt=""><b></b></div>`; }
  if (kind === 2) { pl.innerHTML = '<div class="disc"></div>'; px.innerHTML = '<div class="ring"></div>'; }
  if (kind === 3) { pl.innerHTML = '<div class="blob"></div>'; px.innerHTML = '<div class="tip"></div>'; }
  if (kind === 4) px.innerHTML = '<div class="vf"><i></i><i></i><i></i><i></i></div><div class="dot"></div>';
  if (kind === 5) { px.innerHTML = '<div class="dot"></div>'; pl.innerHTML = '<div class="lab"></div>'; }
  document.body.append(pl, px);
  const both = [pl, px];
  const q = (s) => pl.querySelector(s) || px.querySelector(s);
  let over = null, label = '';
  const move = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const x = e.clientX, y = e.clientY, t = e.target instanceof Element ? e.target : document.body;
    const field = !!t.closest(FIELD), link = field ? null : t.closest(LINK);
    const surf = link || field ? 'light' : surfaceAt(t, x, y);
    for (const e2 of both) {
      e2.classList.toggle('off', field);
      e2.classList.toggle('link', !!link);
      e2.classList.toggle('media', !link && surf === 'media');
      e2.classList.toggle('dark', surf === 'dark' || surf === 'media');
    }
    if (link !== over) {
      over = link; label = link ? words(link) : '';
      if (kind === 1) q('.scr b').textContent = label;
      if (kind === 5) q('.lab').textContent = label;
    }
    if (kind === 1 || kind === 2 || kind === 5) { const tr = `translate3d(${x}px, ${y}px, 0)`; pl.style.transform = tr; px.style.transform = tr; return; }
    if (kind === 3) {
      const b = q('.blob'); q('.tip').style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (link) {
        // the frame settles around the link, leaning a little towards the pointer
        const r = (link.querySelector('.ml') || link).getBoundingClientRect(), pad = Math.min(12, r.height * 0.3), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const w = r.width + pad * 2, h = r.height + pad * 2;
        b.style.width = `${w}px`; b.style.height = `${h}px`; b.style.borderRadius = `${Math.min(h / 2, 16)}px`;
        b.style.transform = `translate3d(${cx - w / 2 + (x - cx) * 0.08}px, ${cy - h / 2 + (y - cy) * 0.12}px, 0)`;
      } else {
        b.style.width = '20px'; b.style.height = '20px'; b.style.borderRadius = '10px';
        b.style.transform = `translate3d(${x - 10}px, ${y - 10}px, 0)`;
      }
      return;
    }
    if (kind === 4) {
      const v = q('.vf'); q('.dot').style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (link) {
        const r = (link.querySelector('.ml') || link).getBoundingClientRect(), p = 6;
        v.style.width = `${r.width + p * 2}px`; v.style.height = `${r.height + p * 2}px`;
        v.style.transform = `translate3d(${r.left - p}px, ${r.top - p}px, 0)`;
      } else {
        const s = surf === 'media' ? 64 : 26;
        v.style.width = `${s}px`; v.style.height = `${s}px`;
        v.style.transform = `translate3d(${x - s / 2}px, ${y - s / 2}px, 0)`;
      }
    }
  };
  addEventListener('pointermove', move, { passive: true });
  // while the page scrolls under a still mouse, keep the shape true to what is now under it
  let last = null; addEventListener('pointermove', (e) => { last = e; }, { passive: true });
  addEventListener('scroll', () => { if (last) { const t = document.elementFromPoint(last.clientX, last.clientY); if (t) move({ clientX: last.clientX, clientY: last.clientY, target: t, pointerType: 'mouse' }); } }, { passive: true });
  root.addEventListener('mouseleave', () => both.forEach((e2) => e2.classList.add('off')));
  return { pl, px, move };
}

// on the home page: what lies under the pointer (the white paper, the film through the window or the arc, a photograph,
// the menu)
export function homeSurface(paperNow) {
  return (t, x, y) => {
    if (t.closest('.menu')) return 'dark';
    if (t.closest('img, picture, video, .who-pic, .duo, .gal')) return 'media';
    if (t.closest('.contact, .foot, [data-theme="light"]')) return 'light';
    const story = document.querySelector('.story');
    if (!story || !document.documentElement.classList.contains('gl')) return 'light';
    const r = story.getBoundingClientRect();
    if (r.top > 0 || r.bottom < innerHeight) return r.top > 0 && y < r.top ? 'media' : 'light';
    if (paperNow.hole >= Math.hypot(innerWidth / 2, innerHeight)) return 'media';
    if (paperNow.hole > 0 && Math.hypot(x - innerWidth / 2, y) < paperNow.hole) return 'media';
    const w = paperNow.win; if (w && x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h) return 'media';
    return paperNow.on > 0.5 ? 'light' : 'media';
  };
}
