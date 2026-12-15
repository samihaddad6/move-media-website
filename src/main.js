// First-screen code only: loader, header, menu, form, clocks and video. The scroll scenes load after.
import symbolBlack from './media4/symbol-black.svg';
import './style.css';
import webm720 from './video/traffic-720.webm';
import mp4720 from './video/traffic-720.mp4';
import webmTall from './video/traffic-tall.webm';
import mp4Tall from './video/traffic-tall.mp4';
const VIDEO = { wide: [webm720, mp4720], tall: [webmTall, mp4Tall] };

const doc = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const conn = navigator.connection || {};
const lite = !!conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
const portrait = () => matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

/* ---------- loader: real progress. With the film layer (version 4) it may take up to about 6 s while it
   prepares the opening; without it (no WebGL, or reduced motion) it is the version 3 loader, about 1.5 s. ---------- */
import { roller } from './roll.js';
const loader = document.querySelector('.loader');
const pctEl = document.querySelector('[data-pct]');
const pctRoll = roller(pctEl, 3);
const heroImg = document.querySelector('.hero img');
const Q = new URLSearchParams(location.search);
const wantFilm = !reduced && !Q.has('v3') && typeof WebGL2RenderingContext !== 'undefined';
const CAP = Q.has('capture') ? 120000 : wantFilm ? 6000 : 1500;
const t0 = 0; // measured from the start of navigation, so the cap is real
let target = 0, shown = 0, done = false, filmProgress = 0, film = null, filmGiveUp = false;
const parts = wantFilm ? { fonts: 0.15, hero: 0.65, code: 0.2 } : { fonts: 0.3, hero: 0.5, code: 0.2 };
const tick = (k) => { target += parts[k]; parts[k] = 0; };
document.fonts.ready.then(() => tick('fonts'));
const heroDone = () => tick('hero');
let filmReady = Promise.resolve(null);
if (wantFilm) {
  filmReady = import('./gl/site.js')
    .then((m) => (m.supported() ? m.prepare((p) => { filmProgress = p; }).then((f) => ({ m, f })) : null))
    .catch((e) => { console.warn('film layer off:', e && e.message); return null; })
    .then((r) => { heroDone(); if (r && filmGiveUp) { r.f.stage.canvas.remove(); return null; } return r; });
} else if (heroImg.complete && heroImg.naturalWidth) heroDone();
else { heroImg.addEventListener('load', heroDone, { once: true }); heroImg.addEventListener('error', heroDone, { once: true }); }
let motion = null;
const storyReady = import('./story.js');
const motionReady = import('./motion.js').then((m) => { motion = m; tick('code'); return m; });

function finish() {
  if (done) return; done = true;
  pctRoll(100);
  // if the opening is not ready in time, the visitor gets the version 3 page rather than a wait
  const settled = Promise.race([filmReady, new Promise((r) => setTimeout(() => r('late'), 0))]);
  settled.then((r) => {
    if (r === 'late') { filmGiveUp = true; r = null; }
    film = r;
    if (!film) doc.classList.add('no-film');
    loader.classList.add('out');
    setTimeout(() => loader.classList.add('gone'), 850);
    // the pictures further down load in the background, two at a time in page order, but only once the
    // film has what it needs for the taxi chapter and the coast, so they never compete with it on a slow connection
    // (a picture the visitor scrolls near is still loaded at once by the browser itself)
    const warm = () => {
      const lazy = [...document.querySelectorAll('img[loading="lazy"]')];
      let i = 0;
      const next = () => {
        while (i < lazy.length) {
          const img = lazy[i++];
          if (img.complete && img.naturalWidth) continue;
          const go = () => next();
          img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true });
          img.loading = 'eager';
          return;
        }
      };
      next(); next();
    };
    const after = r && r.f.rest ? r.f.rest.catch(() => {}) : Promise.resolve();
    after.then(() => setTimeout(warm, 400));
    motionReady.then((m) => {
      m.start({ reduced, lite, film: !!film });
      if (film) {
        // version 6: the story in the middle of the page reads the scroll with the film
        doc.classList.add('gl');
        storyReady.then((sm) => { const st = sm.startStory(); film.m.run(film.f, { story: st }); revealHeadline(); import('./page-reveal.js').then((m) => m.startPageReveal(st)); });
      }
    });
  });
}
(function frame(now) {
  if (done) return;
  const elapsed = now - t0;
  // the opening's share of the counter follows the real loading of the film layer
  const t = wantFilm && parts.hero > 0 ? target + 0.65 * Math.min(1, filmProgress * 5) * 0.98 : target;
  // the counter eases towards the real progress, and is allowed at most CAP ms in total
  const goal = elapsed > CAP ? 1 : Math.min(t, Math.max(0.12, elapsed / 700) * t + 0.0001);
  shown += (goal - shown) * 0.18;
  pctRoll(Math.round(shown * 100));
  if ((target >= 0.999 && shown > 0.985 && elapsed > 600) || elapsed > CAP) return finish();
  requestAnimationFrame(frame);
})(t0);

/* the headline of the opening rises line by line from behind its own edge (a real mask) */
function revealHeadline() {
  const h = document.querySelector('.hero h1');
  if (!h || h.dataset.split) return;
  h.dataset.split = '1';
  const lines = h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML = lines.map((l, i) => `<span class="ln"><span style="transition-delay:${0.12 + i * 0.09}s">${l}</span></span>`).join(' ');
  // the new introduction options time the headline themselves (gl/site.js, introDirect)
  if (!doc.classList.contains('intro-new')) requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in')));
}

/* ---------- header: hides going down, returns going up, follows the section colour ---------- */
const bar = document.querySelector('[data-bar]');
let menuOpen = false, closeTimer = 0, navigating = false;
let lastY = scrollY;
// scrollHide: what the scroll wants (hidden going down); peek: the mouse is near the top of the screen
let scrollHide = false, peek = false, peekTimer = 0;
const setBar = () => bar.classList.toggle('hide', scrollHide && !peek && !menuOpen && !navigating);
function onScroll() {
  const y = scrollY;
  bar.classList.toggle('solid', y > 40);
  if (Math.abs(y - lastY) > 6) { scrollHide = y > lastY && y > 120; lastY = y; setBar(); }
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
/* Sami, 10 December 2026: with a mouse, the header comes down as soon as the pointer enters the top tenth
   of the screen (never less than the header's own height), and stays while the pointer is in that band or
   on the header. Leaving, it waits a moment (so a pass through the band does not make it flicker) and goes
   back up only if the scroll had hidden it. Touch screens keep the scroll behaviour alone. */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const zone = () => Math.max(innerHeight * 0.1, bar.offsetHeight + 8);
  const peekOn = () => { clearTimeout(peekTimer); if (!peek) { peek = true; setBar(); } };
  const peekOff = (ms) => { if (!peek) return; clearTimeout(peekTimer); peekTimer = setTimeout(() => { peek = false; setBar(); }, ms); };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    // a little extra room on the way out, so the edge of the band is not a tripwire
    if (e.clientY <= zone() || (peek && e.clientY <= zone() + 24) || bar.contains(e.target)) peekOn();
    else peekOff(320);
  }, { passive: true });
  // the pointer leaving the window through the top (towards the tabs) keeps it; through any other side lets it go
  document.documentElement.addEventListener('mouseleave', (e) => { if (e.clientY > 0) peekOff(320); });
}
// the header follows the colour of whatever sits under its own middle line
const themed = [...document.querySelectorAll('[data-theme]')];
let themeIO;
function watchTheme() {
  themeIO?.disconnect();
  const mid = Math.round(bar.offsetHeight / 2);
  themeIO = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) bar.classList.toggle('is-light', e.target.dataset.theme === 'light');
  }, { rootMargin: `-${mid}px 0px -${Math.max(0, innerHeight - mid - 1)}px 0px` });
  themed.forEach((s) => themeIO.observe(s));
}
watchTheme();
/* the "Scroll down" cue stays on screen all the way down, takes the colour of the section under it,
   and leaves only at the very end of the page (it returns on the way back up) */
const cue = document.querySelector('.hero-cue');
let cueIO;
function watchCue() {
  if (!cue) return;
  cueIO?.disconnect();
  const y = innerHeight - 56;
  cueIO = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) cue.classList.toggle('on-light', e.target.dataset.theme === 'light');
  }, { rootMargin: `-${y}px 0px -${Math.max(0, innerHeight - y - 1)}px 0px` });
  themed.forEach((s) => cueIO.observe(s));
}
watchCue();
const cueEnd = () => cue?.classList.toggle('at-end', scrollY > document.documentElement.scrollHeight - innerHeight * 1.12);
// version 5: the cue steps aside while words pass under it (it never covers text), and returns once the space is clear
let cueText = null, cueRaf = 0;
const cueClear = () => {
  cueRaf = 0;
  if (!cue) return;
  cueText = cueText || [...document.querySelectorAll('main h1, main h2, main h3, main p:not(.hero-cue), main figcaption, main .how-num, main label, main li, main input, main textarea, main .btn, .foot p, .foot a')];
  const c = cue.getBoundingClientRect(), pad = 10;
  const hit = cueText.some((e) => {
    const r = e.getBoundingClientRect();
    if (r.bottom < c.top - pad || r.top > c.bottom + pad || r.right < c.left - pad || r.left > c.right + pad || !r.width) return false;
    for (let p = e; p && p !== document.body; p = p.parentElement) { const st = getComputedStyle(p); if (st.visibility === 'hidden' || +st.opacity <= 0.02) return false; } return true;
  });
  cue.classList.toggle('veiled', hit);
};
addEventListener('scroll', () => { if (!cueRaf) cueRaf = requestAnimationFrame(cueClear); }, { passive: true });
// words also arrive in time after the scroll stops (a title rising, a heading fading in): a light check five times a second
setInterval(() => { if (!document.hidden && !cueRaf) cueRaf = requestAnimationFrame(cueClear); }, 200);
addEventListener('resize', () => { cueText = null; });
addEventListener('scroll', cueEnd, { passive: true }); cueEnd();
let lastW = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; watchTheme(); watchCue(); } });

/* ---------- full-screen menu ---------- */
const menu = document.getElementById('menu');
const openBtn = document.querySelector('[data-menu-open]');
const closeBtn = document.querySelector('[data-menu-close]');
function openMenu() {
  clearTimeout(closeTimer); menuOpen = true;
  // the panel grows out of the Menu button, wherever it sits
  const b = openBtn.getBoundingClientRect();
  menu.style.setProperty('--cx', `${Math.round(b.left + b.width / 2)}px`); menu.style.setProperty('--cy', `${Math.round(b.top + b.height / 2)}px`);
  menu.querySelectorAll('.menu-links a').forEach((a) => { a.classList.remove('lit'); a.querySelectorAll('.mq, .mq-in').forEach((e) => { e.style.transition = 'none'; e.style.transform = ''; }); });
  menu.classList.remove('closing'); menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
  doc.style.overflow = 'hidden';   // touch devices have no Lenis to stop
  doc.classList.add('menu-is-open');
  requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open')));
  motion?.lenis?.stop(); closeBtn.focus();
}
function closeMenu(go) {
  if (!menuOpen) return;
  menuOpen = false;
  menu.classList.remove('open'); menu.classList.add('closing'); openBtn.setAttribute('aria-expanded', 'false');
  doc.style.overflow = ''; doc.classList.remove('menu-is-open');
  motion?.lenis?.start();
  closeTimer = setTimeout(() => { menu.hidden = true; menu.classList.remove('closing'); if (!go) openBtn.focus(); }, 620);
}
openBtn.addEventListener('click', openMenu);
closeBtn.addEventListener('click', () => closeMenu());
menu.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
  if (e.key === 'Tab') { // keep focus inside the menu
    const f = [...menu.querySelectorAll('a,button')];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
});
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeMenu(true)));
// each row: the hairline and the word arrive in turn, and a lit band runs the word past like a rooftop screen
menu.querySelectorAll('.menu-links li').forEach((li, n) => li.style.setProperty('--d', `${(0.38 + n * 0.07).toFixed(2)}s`));
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
menu.querySelectorAll('.menu-links a').forEach((a) => {
  const label = a.querySelector('.ml').textContent;
  const mq = document.createElement('span'); mq.className = 'mq'; mq.setAttribute('aria-hidden', 'true');
  const inner = document.createElement('span'); inner.className = 'mq-in';
  const track = document.createElement('span'); track.className = 'mq-track';
  // enough repeats to cover twice the widest row, so the loop at half its length is seamless
  for (let k = 0; k < 12; k++) {
    const w = document.createElement('span'); w.textContent = label;
    const sym = document.createElement('img'); sym.src = symbolBlack; sym.alt = '';
    track.append(w, sym);
  }
  inner.append(track); mq.append(inner); a.append(mq);
  if (!fine) {
    // on a touch screen the tapped row lights up from below while the menu closes
    a.addEventListener('pointerdown', () => { mq.style.transition = inner.style.transition = 'transform .45s cubic-bezier(.76, 0, .24, 1)'; mq.style.transform = inner.style.transform = 'none'; a.classList.add('lit'); });
    return;
  }
  // Round 3 (10 December 2026): back to the lit band of 4 December, at Sami's request (the trail under the mouse of
  // version 6 is gone). The band comes in from the edge the pointer crossed, and leaves through the edge it crosses
  // on the way out.
  const edge = (e) => { const r = a.getBoundingClientRect(); return e.clientY - r.top < r.height / 2 ? -1 : 1; };
  const place = (d, animate) => {
    const t = animate ? 'transform .55s cubic-bezier(.76, 0, .24, 1)' : 'none';
    mq.style.transition = t; inner.style.transition = t;
    mq.style.transform = d ? `translate3d(0, ${d * 101}%, 0)` : 'none';
    inner.style.transform = d ? `translate3d(0, ${-d * 101}%, 0)` : 'none';
  };
  a.addEventListener('mouseenter', (e) => { place(edge(e), false); mq.getBoundingClientRect(); place(0, true); a.classList.add('lit'); });
  a.addEventListener('mouseleave', (e) => { place(edge(e), true); setTimeout(() => { if (!a.matches(':hover')) a.classList.remove('lit'); }, 600); });
});

/* ---------- anchor links go through the smooth scroll when it runs ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  const top = el.getBoundingClientRect().top + scrollY;
  const dist = Math.abs(top - scrollY);
  // the header stays in view during and after a jump the visitor asked for
  navigating = true; bar.classList.remove('hide');
  const arrived = () => { navigating = false; scrollHide = false; lastY = scrollY; };
  if (motion?.lenis) motion.lenis.scrollTo(top, { duration: Math.min(2.2, 0.9 + dist / 9000), force: true, onComplete: arrived });
  else if (reduced) { scrollTo(0, top); arrived(); }
  else glide(el, Math.min(1600, 700 + dist / 12), arrived);
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
});

/* Touch devices scroll natively (no Lenis). A jump is driven frame by frame, re-reading the target
   each frame, so pictures loading on the way or a scroll-trigger refresh cannot stop it short. */
function glide(el, ms, done) {
  const from = scrollY, t0 = performance.now();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  (function step(now) {
    const t = Math.min(1, (now - t0) / ms);
    const to = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(step); else { scrollTo(0, el.getBoundingClientRect().top + scrollY); done(); }
  })(t0);
}

/* ---------- screens change on a steady 10-second clock, all in step ---------- */
const clocks = [...document.querySelectorAll('[data-clock]')];
setInterval(() => {
  const slot = Math.floor(Date.now() / 10000);
  for (const c of clocks) {
    const ps = c.querySelectorAll('picture');
    ps.forEach((p, i) => p.classList.toggle('on', i === slot % ps.length));
  }
}, 500);

/* ---------- the one filmed loop: loaded near the screen, played only on screen ---------- */
document.querySelectorAll('[data-video]').forEach((box) => {
  const v = box.querySelector('video');
  if (lite) return; // Save-Data or a slow connection: the still poster stays
  let loaded = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !loaded) {
      loaded = true;
      const [webm, mp4] = VIDEO[portrait() ? 'tall' : 'wide'];
      for (const [type, src] of [['video/webm', webm], ['video/mp4', mp4]]) {
        const s = document.createElement('source'); s.type = type; s.src = src; v.appendChild(s);
      }
      v.load();
      v.addEventListener('playing', () => v.classList.add('ready'), { once: true });
    }
  }, { rootMargin: '60% 0px' }).observe(box);
  new IntersectionObserver(([e]) => {
    if (!loaded || reduced) return;
    if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
  }, { threshold: 0.15 }).observe(box);
});

/* ---------- contact form: validation, then the visitor's email app or a copy ---------- */
const form = document.querySelector('[data-form]');
const EMAIL = 'contact@example.com'; // placeholder, to be replaced
const status = form.querySelector('.status');
function check() {
  let ok = true, first = null;
  const rules = [
    // Sami, 11 December: the company name comes first and is required (it is what lights up on the screen),
    // then the visitor's name and email; only "About your campaign" is optional
    ['f-company', 'e-company', (v) => v.trim().length > 0, 'Please enter your company name.'],
    ['f-name', 'e-name', (v) => v.trim().length > 1, 'Please enter your name.'],
    ['f-email', 'e-email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), 'Please enter a valid email address.'],
  ];
  for (const [id, eid, test, msg] of rules) {
    const el = document.getElementById(id), err = document.getElementById(eid);
    const good = test(el.value);
    el.setAttribute('aria-invalid', String(!good));
    el.setAttribute('aria-describedby', eid);
    err.textContent = good ? '' : msg;
    if (!good) { ok = false; first ??= el; }
  }
  first?.focus();
  return ok;
}
function body() {
  const f = new FormData(form);
  const msg = String(f.get('message') || '').trim();
  return `Company: ${f.get('company')}\nName: ${f.get('name')}\nEmail: ${f.get('email')}` + (msg ? `\n\n${msg}` : '');
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!check()) { status.textContent = ''; return; }
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Campaign enquiry')}&body=${encodeURIComponent(body())}`;
  status.textContent = 'Your email app should open with the message ready. If it does not, use "Copy message".';
  form.dispatchEvent(new CustomEvent('mm:sent'));   // the screen in Contact thanks the visitor (contact.js)
});
form.querySelector('[data-copy]').addEventListener('click', async () => {
  if (!check()) return;
  try { await navigator.clipboard.writeText(body()); status.textContent = 'Message copied. Paste it into an email to us.'; }
  catch { status.textContent = 'Copying is not available here. Please select the text and copy it.'; }
});
form.querySelectorAll('input,textarea').forEach((el) => el.addEventListener('input', () => {
  if (el.getAttribute('aria-invalid') === 'true') { el.removeAttribute('aria-invalid'); const err = document.getElementById(el.getAttribute('aria-describedby')); if (err) err.textContent = ''; }
}));
