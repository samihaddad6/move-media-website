// Scroll scenes. One Lenis instance on gsap.ticker; every scene is scrubbed by ScrollTrigger.
// Only transform and opacity move (the one exception, allowed by the brief: one line drawing itself).
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { roller } from './roll.js';
import { howState, DIR } from './how-state.js';
gsap.registerPlugin(ScrollTrigger, SplitText);

export let lenis = null;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const inOut = gsap.parseEase('power2.inOut');

export function start({ reduced, film = false }) {
  const doc = document.documentElement;
  if (reduced) { doc.classList.add('no-motion'); fades(true); return; }

  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches || new URLSearchParams(location.search).has('capture');
  if (!touch) {
    // version 5: a light, immediate glide (a high lerp follows the wheel closely, with no long tail after it stops)
    lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
  }
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });   // the phone's address bar showing or hiding must not move the pins
  const mm = gsap.matchMedia();
  const phone = () => matchMedia('(max-width: 700px)').matches;

  /* opening: a slow push-in, like a camera on a slider; the line and the cue let go */
  if (!film) gsap.to('.hero-media', { scale: 1.08, yPercent: 3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // (with the film, the opening draws the headline itself)
  if (!film) gsap.fromTo(['.hero-text', '.hero-cap'], { opacity: 1, y: 0 }, { opacity: 0, y: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '22% top', scrub: true } });
  const drift = $('.drift');
  if (!film) new IntersectionObserver(([e]) => { drift.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }).observe($('.hero'));

  /* taxi chapter: from the street to the roof, a push-in and a soft cross-fade */
  if (!film) mm.add({ d: '(min-width: 701px)', m: '(max-width: 700px)' }, (c) => {
    const f1 = $('.taxi-frame.f1'), f2 = $('.taxi-frame.f2');
    gsap.set(f1, { transformOrigin: c.conditions.d ? '47% 41%' : '50% 40%' });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.taxi', start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.fromTo(f1, { scale: 1, opacity: 1 }, { scale: c.conditions.d ? 1.15 : 1.08, duration: 0.46 }, 0)
      .fromTo('.taxi-text.t1', { opacity: 1, y: 0 }, { opacity: 0, y: -10, duration: 0.08 }, 0.34)
      .to(f1, { opacity: 0, duration: 0.06 }, 0.44)
      .fromTo(f2, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.07 }, 0.5)
      .fromTo('.taxi-text.t2', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.08 }, 0.58)
      .to(f2, { scale: 1.04, duration: 0.42 }, 0.58);
  });

  /* pictures that grow: the frame scales open while the picture inside is counter-scaled */
  $$('[data-grow]').filter((g) => !(film && g.closest('.about'))).forEach((g) => {
    const frame = $('.grow-frame', g), inner = $('.grow-inner', g), figs = $('.figures', g), cap = $('[data-grow-cap]', g);
    const apply = (p) => {
      const cs = getComputedStyle(g);
      const x0 = parseFloat(cs.getPropertyValue('--x0')) || 1, y0 = parseFloat(cs.getPropertyValue('--y0')) || 1;
      const ty = parseFloat(cs.getPropertyValue('--ty')) || 0;
      const e = inOut(clamp01(p / 0.78));
      const sx = lerp(x0, 1, e), sy = lerp(y0, 1, e), z = lerp(1.18, 1, e);
      frame.style.transform = `scale(${sx}, ${sy})`;
      inner.style.transform = `translateY(${(ty * (1 - e)) / sy}%) scale(${z / sx}, ${z / sy})`;
      figs?.classList.toggle('on', p > 0.82);
      cap?.classList.toggle('on', p > 0.82);
    };
    const st = ScrollTrigger.create({ trigger: g, start: 'top top', end: 'bottom bottom', onUpdate: (s) => apply(s.progress), onRefresh: (s) => apply(s.progress) });
    apply(st.progress);
  });

  if (film) setupHow5(); else setupHow(false);

  /* close-ups: pictures of different sizes drift at different speeds */
  $$('[data-speed]').forEach((f) => {
    const sp = parseFloat(f.dataset.speed);
    gsap.fromTo(f, { y: () => -sp * innerHeight }, { y: () => sp * innerHeight, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });

  /* the route draws itself, once, as one thin line */
  gsap.to('.route-line', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.route', start: 'top 78%', once: true } });

  setupWho(film);
  entrances();

  /* the bookend: the opening picture returns and the camera pulls back to rest */
  if (!film) gsap.fromTo('.foot-inner', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.fromTo('.foot-mark', { opacity: 0, y: 18 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 55%', end: 'top 10%', scrub: true } });

  fades(false);
  const refresh = () => ScrollTrigger.refresh();
  document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
  $$('img[loading="lazy"]').forEach((i) => i.addEventListener('load', debounce(refresh, 300), { once: true }));
}

/* ---------- how it works ----------
   One pinned stage, four equal quarters, as in version 2: the advertisement arrives on the face of a real
   rooftop screen (its rows light from the top), the loop runs in real time with a 10-second timer, the
   screen shrinks into one light among the taxis in the city, and that light travels a route through it. */
const range = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
function setupHow(film = false) {
  const el = $('.how');
  if (!el) return;
  const stage = $('.how-stage', el), shot = $('.shot-box', el), shotWrap = $('.how-shot', el);
  const cityBox = $('.city-box', el), cityWrap = $('.how-city', el), wipe = $('.wipe', el);
  const shots = $$('.shots picture', el), nums = $$('.how-num', el), steps = $$('.how-step', el), fills = $$('.how-bar i', el);
  const timer = $('.how-timer', el), ring = $('.how-timer .t', el), sec = $('.how-sec', el);
  const secRoll = film ? roller(sec, 2) : null;
  let geo = null;

  const measure = () => {
    const f = $(matchMedia('(max-width: 700px) and (orientation: portrait)').matches ? '.fleet-m' : '.fleet-d', el);
    const cs = getComputedStyle(shot);
    const v = (k) => parseFloat(cs.getPropertyValue(k));
    const [pl, pt, pw, ph] = ['--pl', '--pt', '--pw', '--ph'].map(v);
    const ty = parseFloat(cs.transform === 'none' ? '-64' : '0');
    const vw = innerWidth, vh = stage.offsetHeight, sw = shot.offsetWidth, sh = shot.offsetHeight;
    const yShift = matchMedia('(max-width: 700px) and (orientation: portrait)').matches ? 0.56 : 0.64;
    const pcx = vw / 2 - sw / 2 + (sw * (pl + pw / 2)) / 100;
    const pcy = vh / 2 - yShift * sh + (sh * (pt + ph / 2)) / 100;
    const [tx, ty2] = f.dataset.target.split(',').map(Number);
    const cw = cityBox.offsetWidth, ch = cityBox.offsetHeight;
    const path = $('.trail', f);
    geo = { dx: vw / 2 + (tx / 100 - 0.5) * cw - pcx, dy: vh / 2 + (ty2 / 100 - 0.5) * ch - pcy, yShift,
      dots: $$('i', f), path, len: path.getTotalLength(), light: $('.taxi-light', f) };
    shot.style.transformOrigin = `${pl + pw / 2}% ${pt + ph / 2}%`;
    cityBox.style.transformOrigin = `${tx}% ${ty2}%`;
  };

  let loopOn = false, lastPop = '', raf = 0;
  const render = (p) => {
    if (!film && !geo) measure();
    const seg = p * 4;
    // the copy: each step holds the middle of its quarter and hands over at the joins
    for (let i = 0; i < 4; i++) {
      const d = seg - (i + 0.5);
      const o = (i === 0 && seg < 0.5) || (i === 3 && seg > 3.5) ? 1 : clamp01(1 - (Math.abs(d) - 0.36) / 0.12);
      const y = o < 1 ? d * -26 : 0;
      nums[i].style.opacity = steps[i].style.opacity = String(o);
      nums[i].style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      steps[i].style.transform = `translate3d(0, ${(y * 0.6).toFixed(1)}px, 0)`;
      steps[i].style.visibility = o < 0.01 ? 'hidden' : '';
      fills[i].style.transform = `scaleX(${clamp01(seg - i).toFixed(4)})`;
    }
    const tOn0 = smooth(range(p, 0.25, 0.29)) * (1 - smooth(range(p, 0.48, 0.52)));
    if (film) {
      timer.style.opacity = tOn0.toFixed(3);
      const on = seg >= 0.95 && seg < 2.1;
      if (on !== loopOn) { loopOn = on; if (on) tick(); else cancelAnimationFrame(raf); }
      return;
    }
    // 1. the advertisement arrives: the face lights row by row, from the top
    wipe.style.transform = `translate3d(0, ${(easeOut(range(p, 0.03, 0.18)) * 101).toFixed(2)}%, 0)`;
    // 2. the loop: a 10-second timer, the messages change on the clock
    const tOn = smooth(range(p, 0.25, 0.29)) * (1 - smooth(range(p, 0.48, 0.52)));
    timer.style.opacity = tOn.toFixed(3);
    const on = seg >= 0.95 && seg < 2.1;
    if (on !== loopOn) { loopOn = on; if (on) tick(); else { cancelAnimationFrame(raf); show(0); } }
    // 3. one screen becomes one light among the fleet
    const s3 = smooth(range(p, 0.5, 0.64));
    shot.style.transform = `translate(calc(-50% + ${(geo.dx * s3).toFixed(1)}px), calc(-${geo.yShift * 100}% + ${(geo.dy * s3).toFixed(1)}px)) scale(${(1 - s3 * 0.985).toFixed(4)})`;
    shotWrap.style.opacity = String(1 - range(p, 0.6, 0.66));
    const cityIn = smooth(range(p, 0.5, 0.6));
    const z = smooth(range(p, 0.75, 1));
    cityWrap.style.opacity = cityIn.toFixed(3);
    cityBox.style.transform = `translate(-50%, -50%) scale(${(1.12 - 0.12 * cityIn + 0.1 * z).toFixed(4)})`;
    const pop = range(p, 0.56, 0.74);
    const key = pop.toFixed(3);
    if (key !== lastPop) {
      lastPop = key;
      geo.dots.forEach((d, i) => { d.style.opacity = pop * 1.5 - (i / geo.dots.length) * 0.5 > 0 ? '0.95' : '0'; });
    }
    // 4. that light travels the city, drawing its route as it goes
    const r = range(p, 0.77, 0.97);
    geo.path.style.strokeDashoffset = String(1 - r);
    const pt = geo.path.getPointAtLength(r * geo.len);
    geo.light.style.opacity = String(range(p, 0.75, 0.77));
    geo.light.style.transform = `translate3d(${(pt.x / 100) * cityBox.offsetWidth}px, ${(pt.y / 100) * cityBox.offsetHeight}px, 0)`;
  };
  // the loop runs in real time, in step with every other screen on the page
  const show = (k) => shots.forEach((s, i) => s.classList.toggle('on', i === k));
  const tick = () => {
    const now = Date.now(), f = (now % 10000) / 10000;
    ring.style.strokeDashoffset = String(1 - f);
    if (secRoll) secRoll(10 - Math.floor(f * 10)); else sec.textContent = String(10 - Math.floor(f * 10));
    show(Math.floor(now / 10000) % shots.length);
    raf = requestAnimationFrame(tick);
  };
  ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => render(s.progress), onRefresh: (s) => { if (!film) measure(); render(s.progress); } });
  render(0);
}

/* ---------- version 5: How it works, with the film ----------
   The film (gl/site.js) follows howState.step; each change plays by itself in time. What moves the step on
   depends on the direction of the concept round:
   a: four rows scroll past at the normal speed of the page while the film stays in place behind them
   b: a short pinned stage (under 150vh); each quarter of it is one step, arriving as a quick cut
   c: the steps play by themselves on a short timer once the section is on screen; each step can be clicked */
function setupHow5() {
  const el = $('.how');
  if (!el) return;
  const items = $$('.how-item', el), btns = $$('.how-bar button', el);
  const timer = $('.how-timer', el), ring = $('.how-timer .t', el), sec = $('.how-sec', el);
  const secRoll = roller(sec, 2);
  let raf = 0, cur = -2;
  const tick = () => {
    const f = (Date.now() % 10000) / 10000;
    ring.style.strokeDashoffset = String(1 - f);
    secRoll(10 - Math.floor(f * 10));
    raf = requestAnimationFrame(tick);
  };
  const set = (i) => {
    if (i === cur) return;
    cur = i; howState.step = i; el.dataset.step = String(i);
    items.forEach((it, k) => { it.classList.toggle('on', k === i); it.classList.toggle('past', k < i); });
    btns.forEach((b, k) => { b.classList.toggle('on', k <= i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    cancelAnimationFrame(raf); if (i === 1) tick();
  };
  set(-1);
  if (DIR === 'a') {
    items.forEach((it, i) => ScrollTrigger.create({ trigger: it, start: 'top 62%', onEnter: () => set(i), onLeaveBack: () => set(i - 1) }));
    btns.forEach((b, i) => b.addEventListener('click', () => { const y = items[i].getBoundingClientRect().top + scrollY - innerHeight * 0.38; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); }));
    return;
  }
  if (DIR === 'b') {
    const st = ScrollTrigger.create({ trigger: el, start: 'top 30%', end: 'bottom bottom',
      onUpdate: (s) => set(s.progress <= 0 ? -1 : Math.min(3, Math.floor(s.progress * 4))), onLeaveBack: () => set(-1) });
    btns.forEach((b, i) => b.addEventListener('click', () => { const y = st.start + ((i + 0.5) / 4) * (st.end - st.start); lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); }));
    return;
  }
  // c: a short reel that plays by itself while the section is on screen
  let timerId = 0;
  const STEP = 3.4;
  const play = (from) => {
    clearTimeout(timerId); set(from);
    const next = () => { if (cur < 3) { set(cur + 1); timerId = setTimeout(next, STEP * 1000); } };
    timerId = setTimeout(next, (from === 2 ? STEP + 0.6 : STEP) * 1000);
  };
  ScrollTrigger.create({ trigger: el, start: 'top 45%', end: 'bottom 30%',
    onEnter: () => { if (cur < 0) play(0); }, onEnterBack: () => { if (cur < 0) play(0); },
    onLeaveBack: () => { clearTimeout(timerId); set(-1); } });
  btns.forEach((b, i) => b.addEventListener('click', () => play(i)));
}

/* ---------- version 5: who it is for ----------
   a: a row of five pictures; one opens wide with its line, the others stand as tall slices with their names
   b: five rows; as each one arrives, an orange band runs across it like a rooftop screen and leaves the words behind
   c: a contact sheet of five pictures that develop one after another, each with its name and line */
function setupWho(film) {
  const list = $('.who-list'), rows = $$('.who-row');
  if (!list) return;
  if (DIR === 'b') {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }), { threshold: 0.55 });
    rows.forEach((r) => io.observe(r));
    return;
  }
  rows.forEach((r, i) => r.style.setProperty('--i', i));
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { list.classList.add('in'); io.disconnect(); } }, { threshold: 0.3 });
  io.observe(list);
  if (DIR !== 'a') return;
  let cur = -1, auto = 0, inView = false, held = false;
  const set = (i) => {
    if (i === cur) return; cur = i;
    rows.forEach((r, k) => {
      r.classList.toggle('is-open', k === i);
      const v = $('video', r);
      if (v && v.querySelector('source')) { if (k === i) v.play().catch(() => {}); else v.pause(); }
    });
  };
  set(0);
  const run = () => { clearInterval(auto); if (inView && !held) auto = setInterval(() => set((cur + 1) % rows.length), 3200); };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; run(); }, { threshold: 0.4 }).observe(list);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  rows.forEach((r, i) => {
    if (fine) r.addEventListener('pointerenter', () => { held = true; run(); set(i); });
    r.addEventListener('click', () => { held = true; run(); set(i); });
    r.addEventListener('focusin', () => { held = true; run(); set(i); });
  });
  list.addEventListener('pointerleave', () => { held = false; run(); });
}

/* ---------- version 5: pictures develop as they arrive (played in time, not tied to the scroll) ---------- */
function entrances() {
  const els = $$('.close-grid figure, .contact-fig, .why-figures');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 });
  els.forEach((e) => { e.classList.add('dev'); io.observe(e); });
}

/* headings and statements rise into place once, on an expo ease */
function fades(still) {
  const els = $$('.display, .statement, .idea, .lead, .close-grid figcaption, .why-list .idea-fig');
  if (still) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.style.opacity = 1; io.unobserve(e.target); } }));
    els.forEach((el) => { el.style.opacity = 0; el.style.transition = 'opacity .3s'; io.observe(el); });
    return;
  }
  els.forEach((el) => {
    if (el.matches('.display') && !el.closest('.about')) {
      const st = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'mline', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1.25, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) });
      return st;
    }
    gsap.from(el, { opacity: 0, y: 28, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }
