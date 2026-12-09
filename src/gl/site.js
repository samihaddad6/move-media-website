// Version 4: the film layer. One fixed WebGL canvas behind the page draws the opening, the taxi chapter,
// About, How it works and the bookend from real photographs (moved through their own depth) and real footage.
// Direction A (a camera on a slider, chapters joined by focus pulls) with two moments of direction C
// (a cut on movement in the taxi chapter, and the match cut from the screen to a light in the city).
import { Stage, PhotoShot, FilmShot, composite, loadImage, softness } from './gl.js';
import { makeContent, loopAt } from './screen.js';
import gsap from 'gsap';
import { howState } from '../how-state.js';

const M = (f) => new URL(`../media4/${f}`, import.meta.url).href;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const keys = (x, ks) => {
  if (x <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (x <= ks[i][0]) { const [x0, v0] = ks[i - 1], [x1, v1] = ks[i]; return lerp(v0, v1, inout((x - x0) / (x1 - x0))); }
  return ks[ks.length - 1][1];
};
const $ = (s) => document.querySelector(s);

// these URLs are written out in full so the build gives each file its hashed name
const MEDIA = {
  'city-3840.jpg': new URL('../media4/city-3840.jpg', import.meta.url).href,
  'city-2560.jpg': new URL('../media4/city-2560.jpg', import.meta.url).href,
  'city-tall-1200.jpg': new URL('../media4/city-tall-1200.jpg', import.meta.url).href,
  'city-depth.png': new URL('../media4/city-depth.png', import.meta.url).href,
  'city-front.png': new URL('../media4/city-front.png', import.meta.url).href,
  'city-tall-front.png': new URL('../media4/city-tall-front.png', import.meta.url).href,
  'city-tall-depth.png': new URL('../media4/city-tall-depth.png', import.meta.url).href,
  'roof-plate-3840.jpg': new URL('../media4/roof-plate-3840.jpg', import.meta.url).href,
  'roof-plate-2400.jpg': new URL('../media4/roof-plate-2400.jpg', import.meta.url).href,
  'roof-depth8.png': new URL('../media4/roof-depth8.png', import.meta.url).href,
  'roof-tall-1000.jpg': new URL('../media4/roof-tall-1000.jpg', import.meta.url).href,
  'roof-tall-depth.png': new URL('../media4/roof-tall-depth.png', import.meta.url).href,
  'roof-geo.json': new URL('../media4/roof-geo.json', import.meta.url).href,
  'roof-tall-geo.json': new URL('../media4/roof-tall-geo.json', import.meta.url).href,
  'side-plate-2400.jpg': new URL('../media4/side-plate-2400.jpg', import.meta.url).href,
  'side-depth.png': new URL('../media4/side-depth.png', import.meta.url).href,
  'coast-highway-1080.mp4': new URL('../media4/coast-highway-1080.mp4', import.meta.url).href,
  'coast-highway-720.mp4': new URL('../media4/coast-highway-720.mp4', import.meta.url).href,
  'coast-poster.jpg': new URL('../media4/coast-poster.jpg', import.meta.url).href,
  'logo-h-dark.svg': new URL('../media4/logo-h-dark.svg', import.meta.url).href,
  'symbol-orange.svg': new URL('../media4/symbol-orange.svg', import.meta.url).href,
};
const url = (f) => MEDIA[f] || M(f);

export function supported() {
  try { const c = document.createElement('canvas').getContext('webgl2'); return !!c; } catch (e) { return false; }
}

// Only a genuinely weak graphics chip gets the lighter film. A phone or tablet with a capable chip (an iPhone,
// a recent Android) draws at full sharpness: drawing at a fraction of the screen made the opening and its words
// blurry on phones. The adaptive quality below still steps down a little if frames run long.
function weakGpu(Q) {
  if (Q.has('weak')) return true;
  if (Q.has('capture') || Q.has('strong')) return false;
  const c = document.createElement('canvas').getContext('webgl2');
  const ext = c && c.getExtension('WEBGL_debug_renderer_info');
  const r = ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  return /intel(?!.*(iris xe|arc))|mali-[gt][0-6]\d\b|mali-4|adreno \(tm\) [1-5]\d\d|adreno [1-5]\d\d|powervr|swiftshader|llvmpipe/i.test(r);
}

/* Prepares everything the opening needs (with real progress for the loader), then the rest in the background. */
export async function prepare(onProgress) {
  const Q = new URLSearchParams(location.search);
  const capture = Q.has('capture');
  const portrait = innerWidth / innerHeight < 0.8;
  const canvas = document.createElement('canvas');
  canvas.className = 'film'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const stage = new Stage(canvas, { weak: weakGpu(Q), capture });
  const big = !portrait && !stage.weak && (innerWidth * Math.min(2, devicePixelRatio) > 2200 || Q.has('big'));
  let done = 0; const total = 10;
  const step = (p) => p.then((v) => { done++; onProgress?.(done / total); return v; });
  // the opening first: its picture and depth
  const [cc, cd] = await Promise.all([
    step(loadImage(url(portrait ? 'city-tall-1200.jpg' : 'city-2560.jpg'))),
    step(loadImage(url(portrait ? 'city-tall-depth.png' : 'city-depth.png'))),
  ]);
  // on a phone the opening keeps the top of the picture (more sky above the horizon, so the words clear the bar)
  const city = new PhotoShot(stage, { color: cc, depth: cd, name: 'city', focal: portrait ? [0.5, 0.12] : [1, 0.5] });
  city.cam.maxDepth = 0.62;   // the nearest thing in each picture: the lens never gathers further than it needs
  // the opening: Beirut inside the word MOVE, a flight into the O, then the words rise out of the sea
  const hero = 'ad';
  {
    const fr = await loadImage(url(portrait ? 'city-tall-front.png' : 'city-front.png'));
    city.words = { tex: null, front: stage.texture(fr, { mip: false }), k: 0, drop: 0.3, water: portrait ? 0.506 : 0.474 };
  }
  const film = { stage, portrait, capture, hero, shots: { city }, ready: false, skyTop: portrait ? 0.387 : 0.397 };
  // the rest
  const rest = Promise.all([
    // the lighter roof plate first, so the taxi chapter is ready early even on a slow connection; the 3840 one is swapped in later
    step(loadImage(url(portrait ? 'roof-tall-1000.jpg' : 'roof-plate-2400.jpg'))),
    step(loadImage(url(portrait ? 'roof-tall-depth.png' : 'roof-depth8.png'))),
    step(loadImage(url('side-plate-2400.jpg'))), step(loadImage(url('side-depth.png'))),
    step(fetch(url(portrait ? 'roof-tall-geo.json' : 'roof-geo.json')).then((r) => r.json())),
    step(document.fonts.ready.then(() => makeContent(stage, { logoUrl: url('logo-h-dark.svg'), symbolUrl: url('symbol-orange.svg') }))),
  ]).then(async ([rc, rd, sc, sd, rgeo, content]) => {
    rgeo.reflEnd = rgeo.reflEnd || 1;
    film.content = content;
    film.shots.roof = new PhotoShot(stage, { color: rc, depth: rd, name: 'roof', focal: [0.5, portrait ? 0.62 : 0.6], screen: { geo: rgeo, power: 0, dots: 0.8, content } });
    // the side shot is the taxi on the corniche at night: its screen already shows the Move Media logo in the photograph
    film.shots.side = new PhotoShot(stage, { color: sc, depth: sd, name: 'side', focal: portrait ? [0.73, 0.4] : [0.62, 0.45] });
    film.shots.roof.cam.maxDepth = 0.68; film.shots.side.cam.maxDepth = 0.6;
    film.shots.roof.cam.subject = 0.44; film.shots.side.cam.subject = 0.34;
    const fc = (g, u, v) => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = g.face; const t = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], b = [x3 + (x2 - x3) * u, y3 + (y2 - y3) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
    film.faceAt = fc(rgeo, 0.5, 0.5); film.symbolAt = fc(rgeo, 0.5, 0.49);
    film.sideAt = [0.66, 0.4];   // just below the rooftop screen
    // the taxi chapter can play from here; the coast clip (About) and the sharper plates follow, one after another
    film.taxiReady = true;
    const poster = await loadImage(url('coast-poster.jpg')).catch(() => null);
    const video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto' });
    video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
    // phones and slow connections get the lighter copy of the clip; both start playing before they finish loading
    const nc = navigator.connection, light = innerWidth < 900 || nc?.saveData || /(^|-)2g|3g/.test(nc?.effectiveType || '');
    video.className = 'film-src'; video.src = url(light ? 'coast-highway-720.mp4' : 'coast-highway-1080.mp4');
    document.body.append(video); video.load();
    // a browser may refuse to start a video by itself (power saving, strict settings): try again at the visitor's first touch, click or key
    const retry = () => { if (film.wantVideo && video.paused) video.play().catch(() => {}); };
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((e) => addEventListener(e, retry, { passive: true }));
    window.__mmVideo = () => ({ src: video.currentSrc.split('/').pop(), ready: video.readyState, paused: video.paused, time: +video.currentTime.toFixed(2), buffered: video.buffered.length ? +video.buffered.end(0).toFixed(1) : 0, error: video.error?.code ?? null });
    film.video = video;
    film.shots.coast = new FilmShot(stage, { video, poster, name: 'coast', focal: [0.5, 0.5] });
    film.ready = true;
    if (big) {
      await loadImage(url('city-3840.jpg')).then((im) => { stage.update(city.color, im); city.img = [im.width, im.height]; film.sharpened = true; }).catch(() => {});
      await loadImage(url('roof-plate-3840.jpg')).then((im) => { const r = film.shots.roof; stage.update(r.color, im); r.img = [im.width, im.height]; film.sharpened = 2; }).catch(() => {});
    }
  });
  film.rest = rest;
  if (capture) await rest;
  return film;
}

/* The director: reads where each chapter is on the page and sets the camera, the lens and the edit. */
export function run(film, { lenisRaf } = {}) {
  const { stage, portrait, capture } = film;
  const doc = document.documentElement;
  doc.classList.add('gl');
  document.querySelector('.about')?.setAttribute('data-theme', 'dark');
  const el = { hero: $('.hero'), taxi: $('.taxi'), about: $('.about'), how: $('.how'), foot: $('.foot') };
  const t1 = $('.taxi-text.t1'), t2 = $('.taxi-text.t2'), aboutHead = $('.about-head');
  const heroText = $('.hero-text'), heroH1 = $('.hero h1');
  // the opening: D, a window into Beirut through the word MOVE, plays by itself; then A, the words rising out of the sea
  if (film.hero) doc.classList.add('hero-' + film.hero);
  if (film.hero === 'ad') doc.classList.add('hero-a');
  const FONT = (px) => `700 ${px.toFixed(1)}px "Inter Display", system-ui, sans-serif`;
  const spaced = (x, px, em) => { if ('letterSpacing' in x) x.letterSpacing = `${(px * em).toFixed(2)}px`; };
  const drawWords = () => {
    const c = film.shots.city, wd = c.words; if (!wd) return;
    const ia = c.img[0] / c.img[1], va = innerWidth / innerHeight;
    const fit = va > ia ? [1, ia / va] : [va / ia, 1], off = [(1 - fit[0]) * c.focal[0], (1 - fit[1]) * c.focal[1]];
    const cw = 2048, ch = Math.round(cw / ia);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#fff';
    // on a phone the big words stand on two lines, so they stay huge on a narrow screen
    const lines = portrait ? ['on the', 'move'] : ['on the move'], small = 'Digital advertising';
    // the widest line fills most of what the visitor sees across
    let fs = 200;
    const widest = () => Math.max(...lines.map((l) => x.measureText(l).width));
    for (let i = 0; i < 3; i++) { x.font = FONT(fs); spaced(x, fs, -0.035); fs *= (fit[0] * cw * (portrait ? 0.84 : 0.86)) / widest(); }
    // the whole block (the small line included) must stay below the bar at the top of the screen: on a short
    // phone screen the words get a little smaller rather than run into the logo and the menu
    const limit = (off[1] + (Math.min(130, innerHeight * 0.16) / innerHeight) * fit[1] / 1.04) * ch;
    for (let i = 0; i < 3; i++) {
      const b = wd.water * ch + fs * 0.11, sfi = Math.max(fs * 0.14, fit[0] * cw * 0.05);
      const topOf = b - (lines.length - 1) * fs * 0.9 - fs * 0.86 - sfi;
      if (topOf >= limit) break;
      fs *= Math.max(0.5, (b - limit) / (b - topOf));
    }
    x.font = FONT(fs); spaced(x, fs, -0.035);
    const left = (off[0] + fit[0] * (portrait ? 0.07 : 0.075)) * cw, base = wd.water * ch + fs * 0.11, lh = fs * 0.9;
    lines.forEach((l, i) => x.fillText(l, left, base - (lines.length - 1 - i) * lh));
    const top = base - (lines.length - 1) * lh;
    const sf = Math.max(fs * 0.14, fit[0] * cw * 0.05); x.font = FONT(sf); spaced(x, sf, -0.02);
    x.fillText(small, left + fs * 0.03, top - fs * 0.86);
    // how far the words must sink to be gone under the water, the small line included
    wd.dropMax = wd.water - (top - fs * 0.86 - sf) / ch + 0.02;
    if (wd.tex) stage.update(wd.tex, cv); else wd.tex = stage.texture(cv, { mip: true });
    film.wordsCanvas = cv;
    film.wordsV = (film.wordsV || 0) + 1;
  };
  const knock = { tex: null, k: 0, cx: 0.5, cy: 0.5, s: 1, o: [0.5, 0.5] };
  film.knock = knock;
  const drawKnock = () => {
    const cw = Math.min(2560, Math.round(innerWidth * Math.min(3, devicePixelRatio || 1))), ch = Math.round(cw * innerHeight / innerWidth);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#fff';
    // on a phone the word stands on two lines (MO over VE), so its letters stay huge
    const rows = portrait ? ['MO', 'VE'] : ['MOVE'];
    let fs = 300;
    const widest = () => Math.max(...rows.map((r) => x.measureText(r).width));
    for (let i = 0; i < 3; i++) { x.font = FONT(fs); spaced(x, fs, -0.03); fs *= (cw * (portrait ? 0.84 : 0.86)) / widest(); }
    x.font = FONT(fs); spaced(x, fs, -0.03);
    const capH = x.measureText('M').actualBoundingBoxAscent, gap = capH * 0.14;
    const block = rows.length * capH + (rows.length - 1) * gap;
    const baseOf = (i) => ch * 0.5 - block / 2 + capH + i * (capH + gap);
    rows.forEach((r, i) => x.fillText(r, (cw - x.measureText(r).width) / 2, baseOf(i)));
    // the O is in the first row
    const left = (cw - x.measureText(rows[0]).width) / 2, base = baseOf(0);
    // the middle of the O: the camera flies through it
    // the camera flies into the ring of the O (the letter itself, full of the city), on its left side: find
    // that stroke on the canvas, along the middle row of the word
    const wM = x.measureText('M').width, wO = x.measureText('O').width;
    const row = Math.round(base - capH / 2), x0 = Math.floor(left + wM), x1 = Math.ceil(left + wM + wO);
    const px = x.getImageData(x0, row, Math.max(1, x1 - x0), 1).data;
    let a0 = -1, a1 = -1;
    for (let i = 0; i < px.length / 4; i++) { const on = px[i * 4] > 127; if (on && a0 < 0) a0 = i; if (!on && a0 >= 0) { a1 = i; break; } }
    const sx = a0 >= 0 ? x0 + (a0 + (a1 > a0 ? a1 : a0 + 1)) / 2 : left + wM + wO * 0.1;
    knock.o = [sx / cw, row / ch];
    if (knock.tex) stage.update(knock.tex, cv); else knock.tex = stage.texture(cv, { mip: true });
    film.wordsV = (film.wordsV || 0) + 1;
  };
  const drawHero = () => { drawWords(); drawKnock(); };
  if (film.hero) { drawHero(); document.fonts?.ready.then(drawHero); addEventListener('resize', () => setTimeout(drawHero, 60)); }
  let heroIn = null;
  // where the screen settles in the roof close-up: higher on wide screens, so the title below it has the dark roof to itself
  const roofTo = portrait ? [0.5, 0.42] : [0.5, 0.33];
  let geo = null;
  const measure = () => {
    const vh = innerHeight, g = { vh };
    for (const k in el) { const r = el[k].getBoundingClientRect(); g[k] = { top: r.top + scrollY, h: r.height }; }
    geo = g;
  };
  measure();
  addEventListener('resize', () => { measure(); stage.resize(); });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  new ResizeObserver(() => measure()).observe(document.body);

  // (the wide picture has its coast straightened, see tools/flatten_coast.py, which moved the port up a little)
  const portAt = portrait ? [0.2953, 0.5118] : [0.7798, 0.4748];
  const routePts = portrait
    ? [[0.2953, 0.5118], [0.3826, 0.5125], [0.5023, 0.5186], [0.5420, 0.5800], [0.6400, 0.6100], [0.7284, 0.6300]]
    : [[0.7798, 0.5118], [0.6707, 0.5055], [0.5500, 0.5600], [0.4197, 0.5906], [0.3000, 0.6400], [0.1889, 0.6801]];
  // where the travelling light is on the picture (image uv), for a route progress p, as the shader draws it
  const routeHead = (pts, p, img) => {
    const P = pts.map(([u, v]) => [u * img[0], v * img[1]]);
    let total = 0; for (let i = 0; i < P.length - 1; i++) total += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
    let want = total * p;
    for (let i = 0; i < P.length - 1; i++) {
      const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      if (want <= L || i === P.length - 2) { const k = clamp(want / Math.max(L, 1e-4)); return [(P[i][0] + (P[i + 1][0] - P[i][0]) * k) / img[0], (P[i][1] + (P[i + 1][1] - P[i][1]) * k) / img[1]]; }
      want -= L;
    }
    return pts[pts.length - 1];
  };
  const cityCam = { shift: null, pivot: 0, x: 0, y: 0, toK: 0, steps: 1, at: portrait ? [0.45, 0.55] : [0.7, 0.52], focus: 0.05, aperture: 0, maxR: 0 };
  // a title in the film: its lines rise out of their masks in turn as the visitor scrolls (into: 0 to 1), then the
  // sentence under it; on the way out the whole block lifts a little and fades (out: 0 to 1)
  const reveal = (e, into, out = 0) => {
    if (!e) return;
    const lines = e.__ln || (e.__ln = [...e.querySelectorAll('.ln > span')]), para = e.__p || (e.__p = e.querySelector('p'));
    const on = into > 0.001 && out < 0.999;
    e.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    const n = lines.length;
    lines.forEach((l, i) => { const v = inout(seg(into, i * 0.18, 0.62 + i * 0.18)); l.style.transform = `translate3d(0, ${((1 - v) * 108).toFixed(2)}%, 0)`; });
    const pv = smooth(seg(into, 0.55 + n * 0.1, 1));
    if (para) { para.style.opacity = pv.toFixed(3); para.style.transform = `translate3d(0, ${((1 - pv) * 14).toFixed(1)}px, 0)`; }
    const o = smooth(out);
    e.style.opacity = (1 - o).toFixed(3); e.style.transform = `translate3d(0, ${(-o * 28).toFixed(1)}px, 0)`;
  };
  const setOpacity = (e, v, y = 0) => { if (!e) return; e.style.opacity = v.toFixed(3); e.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`; e.style.visibility = v < 0.005 ? 'hidden' : 'visible'; };

  // Version 5: a beat is a short move that plays by itself in time (and back again, when the visitor scrolls back)
  // once the scroll passes its point, instead of being stretched over screens of scrolling
  const BT = {};
  const beat = (name, on, t, dIn, dOut = dIn) => {
    let b = BT[name];
    if (!b) { b = BT[name] = { v: on ? 1 : 0, t }; return b.v; }
    const dt = clamp(t - b.t, 0, 0.1); b.t = t;
    const g = on ? 1 : 0;
    if (b.v !== g) { b.v = g > b.v ? Math.min(1, b.v + dt / dIn) : Math.max(0, b.v - dt / dOut); film.busyUntil = t + 0.12; }
    return b.v;
  };
  // the rhythm of the film chapters: how long each move takes when it plays
  const R5 = { pull: 1.1, cut: true, lens: true, title: 0.9 };

  // which shots to draw and how they are joined, for a scroll position y (px) and a time t (s)
  function direct(y, t) {
    const vh = geo.vh, { city } = film.shots, S = film.shots, ok = film.taxiReady;
    const R = { a: city, b: null, mix: 0, mode: 0, on: true };
    film.forceSymbol = false; city.route = null; film.scrimL = 0;
    const T0 = geo.taxi.top, T1 = geo.taxi.top + geo.taxi.h - vh;
    const A0 = T1, A1 = geo.about.top + geo.about.h - vh;
    const W0 = geo.how.top, Ws = W0 - vh * 0.35, Wend = geo.how.top + geo.how.h;
    const F0 = geo.foot.top - vh;
    film.scrimH = portrait && y > geo.about.top - vh * 0.3 && y < Ws ? 1 : 0;
    film.scrim = y > F0 ? 0.78 : y > Ws ? 0.82 : y > geo.about.top - vh * 0.3 ? 0.74 : y > geo.taxi.top ? (portrait ? 0.62 : 0.45) : 0.3;
    // every beat is updated on every frame, wherever the visitor is, so none is ever left half way
    const k = seg(y, T0, T1);
    const inTaxi = y >= T0 && y < A0 + 1;
    const bPull = beat('pull', y >= T0, t, R5.pull, R5.pull * 0.7);
    const bT1 = beat('t1', inTaxi && bPull > 0.5 && k < 0.5, t, R5.title, 0.35);
    const bT2 = beat('t2', inTaxi && k >= 0.52 && y < T1 + vh * 0.05, t, R5.title, 0.35);
    const bCut = R5.cut ? (k >= 0.5 ? 1 : 0) : beat('cut', k >= 0.5, t, 0.5);
    const bCoast = beat('coast', y > A0 + vh * 0.04, t, R5.pull, R5.pull * 0.7);
    const bHead = beat('head', y > A0 + vh * 0.04 && bCoast > 0.55 && y < Ws, t, 0.8, 0.4);
    const bHowIn = beat('howIn', y >= Ws, t, R5.pull, R5.pull * 0.7);
    const st = howState.step;
    // leaving How it works: the camera follows the travelling light and the lens lets it go soft, just before
    // the cut to the LED pixels of Up close (motion.js settles that picture into its place)
    const bOut = beat('out', y > Wend - vh * 0.85 && st >= 3, t, 0.75, 0.5);
    const h4 = beat('h4', st >= 3 || bOut > 0, t, 2.0, 0.8);
    const h3 = beat('h3', st >= 2 || h4 > 0, t, 1.3, 0.7);
    const h2 = beat('h2', st >= 1 || h3 > 0, t, 0.9, 0.5);
    const h1 = beat('h1', st >= 0 || h2 > 0, t, 1.0, 0.5);
    // 1. the opening: the camera slides forward by itself for a few seconds, and on with the scroll
    if (city.words) city.words.k = 0;
    film.knock.k = 0;
    if (y < T0) {
      const o = clamp(y / geo.hero.h), auto = inout(clamp(t / 16));
      reveal(t1, 0); reveal(t2, 0);
      if (heroIn === null && heroH1?.classList.contains('in')) { heroIn = t; film.animUntil = t + 9; }
      Object.assign(city.cam, cityCam, { dolly: 0.03 * auto + 0.10 * o, zoom: 1.035 + 0.012 * auto + 0.05 * o });
      film.openingDone = heroIn !== null && t - heroIn > 6.9;
      // the picture drifts very slightly against the mouse (at most 14 px across and 8 px up or down), slowly,
      // and only at the very top; the words and the city move with it, since they are drawn in the same camera
      const P = film.pointer, D = film.drift || (film.drift = { x: 0, y: 0, t });
      const want = P && P.on && film.openingDone && y <= 1 ? [-(P.x - 0.5) * 28, -(P.y - 0.5) * 16] : [0, 0];
      const e = 1 - Math.pow(0.94, clamp((t - D.t) * 60, 0, 6)); D.t = t;
      D.x += (want[0] - D.x) * e; D.y += (want[1] - D.y) * e;
      if (Math.abs(want[0] - D.x) + Math.abs(want[1] - D.y) > 0.05) film.busyUntil = t + 0.12;
      const ia = city.img[0] / city.img[1], va = innerWidth / innerHeight, fit = va > ia ? [1, ia / va] : [va / ia, 1];
      city.cam.shift = [(D.x / innerWidth) * fit[0], (D.y / innerHeight) * fit[1]];
      if (film.hero === 'ad') {
        // the opening plays by itself: MOVE holds a moment, the camera flies slowly into the ring of the O while
        // the city inside pulls back to the full view, the black frame lets go, and the words rise out of the sea
        const ti = heroIn === null ? 0 : t - heroIn;
        const fly = inout(clamp((ti - 1.0) / 4.6));
        film.knock.k = 1 - smooth(clamp((ti - 4.3) / 0.6));
        film.knock.s = Math.exp(fly * Math.log(60)) * (1 + 0.04 * (1 - inout(clamp(ti / 1.8))));
        film.knock.cx = film.knock.o[0]; film.knock.cy = film.knock.o[1];
        Object.assign(city.cam, { zoom: 1.035 + 0.012 * auto + 0.05 * o + 0.32 * (1 - fly) });
        const dm = city.words.dropMax || 0.34, rise = inout(clamp((ti - 4.4) / 2.4));
        city.words.k = 1; city.words.drop = (1 - rise) * dm + dm * inout(clamp((y - vh * 0.15) / (geo.hero.h - vh * 0.15)));
      }
      return R;
    }
    if (!ok) { Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.1 }); return R; }
    const { roof, side, coast } = S;
    const roofEnd = { at: film.faceAt, to: roofTo, toK: 1, pivot: 0, x: 0, y: 0, dolly: 0.16, zoom: 1.15 + (portrait ? 0.25 : 1.0), focus: 0.44, aperture: 0, maxR: 30 };
    // 2. the taxi chapter: from the city to the street (a focus pull, played as the chapter arrives); beside the
    //    moving taxi with a gentle push-in that follows the scroll; a cut on the movement to its roof; a push-in to the screen
    if (inTaxi) {
      const q = inout(bPull);
      const sideCam = { pivot: 0.34, at: film.sideAt, x: 0, y: 0, toK: 0, zoom: (portrait ? 1 : 1.05) + (portrait ? 0.06 : 0.2) * inout(seg(k, 0, 0.5)), dolly: 0.08 * seg(k, 0, 0.5), focus: 0.34, aperture: 0, maxR: 0 };
      const p2 = seg(k, 0.5, 1);
      roof.screen.power = 1; roof.screen.wipe = 2;
      Object.assign(roof.cam, { at: film.faceAt, to: roofTo, toK: inout(p2), pivot: 0, x: 0, y: 0, dolly: 0.04 + 0.12 * inout(p2), zoom: 1.15 + (portrait ? 0.25 : 1.0) * inout(p2), focus: 0.44, aperture: 0, maxR: 30 });
      reveal(t1, inout(bT1)); reveal(t2, inout(bT2));
      film.scrimL = portrait ? 0 : 0.55 * Math.max(smooth(bT1), smooth(bT2) * 0.82);
      if (bCut >= 1 || (bCut > 0 && !R5.cut)) {
        Object.assign(side.cam, sideCam);
        return bCut >= 1 ? { a: roof, mix: 0, mode: 0 } : { a: side, b: roof, mix: smooth(bCut), mode: 0 };
      }
      Object.assign(side.cam, sideCam);
      if (q < 1) {
        if (R5.lens) {
          Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.097, focus: keys(q, [[0, 0.05], [0.5, 0.95]]), aperture: keys(q, [[0, 0], [0.2, 46]]), maxR: 34 });
          Object.assign(side.cam, { focus: keys(q, [[0.5, 0.0], [1, 0.34]]), aperture: keys(q, [[0.5, 46], [1, 0]]), maxR: 30 });
          return { a: city, b: side, mix: smooth(seg(q, 0.42, 0.62)), mode: 0 };
        }
        Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.097 });
        return { a: city, b: side, mix: q, mode: 0 };
      }
      return { a: side, mix: 0, mode: 0 };
    }
    reveal(t1, 0); reveal(t2, 0);
    // 3. About: from the roof to the coast road by day, played as About arrives; its words follow at once
    if (y < Ws) {
      roof.screen.power = 1; roof.screen.wipe = 2;
      const q = inout(bCoast), a = seg(y, A0, Ws);
      Object.assign(roof.cam, roofEnd);
      setOpacity(aboutHead, smooth(bHead), (1 - smooth(bHead)) * 14);
      if (!coast) return { a: roof, mix: 0, mode: 0 };
      coast.cam.zoom = 1.07 - 0.05 * a;
      if (q >= 1) { coast.cam.flat = 0; return { a: coast, mix: 0, mode: 0 }; }
      if (R5.lens) {
        Object.assign(roof.cam, { focus: keys(q, [[0, 0.44], [0.5, 1.0]]), aperture: keys(q, [[0, 0], [0.4, 46]]) });
        coast.cam.flat = keys(q, [[0.45, 26], [1, 0]]);
        return { a: roof, b: coast, mix: smooth(seg(q, 0.4, 0.6)), mode: 0 };
      }
      coast.cam.flat = 0;
      return { a: roof, b: coast, mix: q, mode: 0 };
    }
    setOpacity(aboutHead, smooth(bHead));
    // 4. How it works: the film follows the step that is showing; each change plays by itself in time
    if (y < F0) {
      if (y > Wend) return { ...R, on: false };   // the next sections cover the canvas
      // the steps scroll past over the film, so the film darkens a little where the words run
      if (portrait) film.scrimH = 1; else film.scrimL = 0.55 * smooth(bHowIn);
      // the four steps as one virtual timeline (the version 4 moves): the face lights, the loop runs, the camera
      // closes on the symbol and finds the same light in the city, and that light travels its route
      const w = h4 > 0 ? 0.75 + 0.25 * h4 : h3 > 0 ? 0.5 + 0.25 * h3 : 0.18 * h1 + 0.3 * h2;
      const base = { at: film.faceAt, to: [0.5, 0.45], toK: 1, pivot: 0, x: 0, y: 0, focus: 0.44, aperture: 0, maxR: 30 };
      let r;
      if (w < 0.5) {
        roof.screen.power = 1; roof.screen.wipe = inout(seg(w, 0.03, 0.18));
        Object.assign(roof.cam, base, { dolly: 0.06 + 0.06 * w, zoom: (portrait ? 1.25 : 1.7) + (portrait ? 0.1 : 0.25) * w });
        r = { a: roof, mix: 0, mode: 0 };
      } else if (w < 0.57) {
        film.forceSymbol = true;
        roof.screen.power = 1; roof.screen.wipe = 2;
        const zin = inout(seg(w, 0.5, 0.57));
        Object.assign(roof.cam, base, { at: film.symbolAt, toK: 1, to: [0.5, 0.5], dolly: 0.09, zoom: (portrait ? 1.35 : 1.82) + (portrait ? 2.4 : 3.0) * zin,
          aperture: lerp(0, 60, seg(w, 0.53, 0.57)), maxR: lerp(30, 44, seg(w, 0.53, 0.57)), focus: lerp(0.44, 0.0, seg(w, 0.53, 0.57)) });
        r = { a: roof, mix: 0, mode: 0 };
      } else {
        const zout = inout(seg(w, 0.57, 0.67));
        Object.assign(city.cam, cityCam, { at: portAt, to: [0.5, 0.5], toK: 1 - zout, dolly: 0.02 * zout + 0.02 * seg(w, 0.67, 0.75), zoom: lerp(9, 1.15, zout),
          focus: lerp(0.9, 0.05, seg(w, 0.58, 0.67)), aperture: lerp(60, 0, seg(w, 0.62, 0.68)), maxR: 44 });
        const s4 = seg(w, 0.75, 1);
        if (w > 0.75) Object.assign(city.cam, { x: -0.025 * inout(s4), zoom: 1.15 - 0.03 * s4 });
        city.route = { pts: routePts, p: seg(w, 0.77, 0.97), k: seg(w, 0.75, 0.78) };
        if (bOut > 0) {
          const o = inout(bOut), head = routeHead(routePts, city.route.p, city.img);
          Object.assign(city.cam, { at: head, to: [0.5, 0.5], toK: o, zoom: lerp(1.12, 2.4, o), focus: lerp(0.05, 0.9, o), aperture: lerp(0, 60, smooth(seg(bOut, 0.25, 1))), maxR: 44 });
        }
        r = { a: city, mix: 0, mode: 0 };
      }
      // arriving from About: the coast hands over to the roof (a focus pull or a dissolve), played in time
      const q = inout(bHowIn);
      if (q < 1 && coast && r.a === roof) {
        if (R5.lens) {
          coast.cam.flat = keys(q, [[0, 0], [0.5, 26]]);
          Object.assign(roof.cam, { focus: keys(q, [[0.5, 0.0], [1, 0.44]]), aperture: keys(q, [[0.5, 46], [1, 0]]) });
          return { a: coast, b: roof, mix: smooth(seg(q, 0.4, 0.6)), mode: 0 };
        }
        coast.cam.flat = 0;
        return { a: coast, b: roof, mix: q, mode: 0 };
      }
      return r;
    }
    // 5. the bookend: the opening picture returns and the camera comes back to rest, in full focus
    city.route = null;
    const f = seg(y, F0, geo.foot.top + geo.foot.h - vh);
    Object.assign(city.cam, cityCam, { dolly: 0.1 * (1 - inout(f)), zoom: 1.0 + 0.1 * (1 - inout(f)),
      aperture: 0 });   // the skyline stays sharp to the very end
    return R;
  }

  // version 5: after the opening, while nothing moves, each shot is drawn once out of sight, sharp and soft, at full
  // and half resolution, so that no chapter costs a long frame the first time it appears (How it works cost
  // about 0.3 s on first sight in version 4). One shot per quiet frame.
  let warmQ = null, lastMove = 0;
  const warmStep = (t) => {
    if (warmQ === null) warmQ = ['city', 'side', 'roof', 'coast'];
    const name = warmQ.shift(), sh = film.shots[name];
    if (!sh) return;
    const keep = { ...sh.cam };
    Object.assign(sh.cam, { aperture: 46, maxR: 44, focus: 0.9 });
    for (const n of ['A', 'B']) { sh.render(stage.fbo(n + 'h', Math.ceil(stage.W / 2), Math.ceil(stage.H / 2)), t); }
    Object.assign(sh.cam, { aperture: 0, maxR: 0, focus: keep.focus });
    for (const n of ['A', 'B']) sh.render(stage.fbo(n, stage.W, stage.H), t);
    Object.assign(sh.cam, keep);
    lastKey = '';   // the screen is drawn again this frame, as it was
  };
  let t0 = null, lastKey = '', slow = 0, fast = 0, last = 0, base = 16.7;
  function render(y, t) {
    const r = direct(y, t);
    if (r.on === false) return;
    stage.resize();
    if (film.taxiReady) {
      const m = loopAt(t);
      if (film.forceSymbol) film.content.set(2, 0); else film.content.set(m.index, m.k);
    }
    // a frame that is softly out of focus all over is drawn at half resolution: the difference cannot be seen
    const tgt = (name, sh) => (softness(sh) > 12 ? stage.fbo(name + 'h', Math.ceil(stage.W / 2), Math.ceil(stage.H / 2)) : stage.fbo(name, stage.W, stage.H));
    const A_ = tgt('A', r.a), B_ = r.b && r.mix > 0 ? tgt('B', r.b) : null;
    r.a.render(A_, t);
    if (B_) r.b.render(B_, t);
    composite(stage, A_, B_, { mix: r.mix, mode: r.mode, scrimB: film.scrim ?? 0.3, scrimT: 0.4, scrimH: film.scrimH || 0, scrimL: film.scrimL || 0, knock: film.knock });
    if (film.video && !capture) {
      const near = y > geo.taxi.top - geo.vh * 0.5 && y < geo.how.top + geo.vh * 0.5;
      const on = near || r.a === film.shots.coast || (r.b === film.shots.coast && r.mix > 0);
      film.wantVideo = on;
      if (on && film.video.paused && !film.video.seeking) film.video.play().catch(() => {});
      if (!on && !film.video.paused) film.video.pause();
    }
  }
  if (capture) {
    window.__frame = async (y, t) => {
      window.scrollTo(0, y);
      const v = film.video;
      if (v && v.duration) { const vt = t % (v.duration - 0.1); if (Math.abs(v.currentTime - vt) > 0.01) await new Promise((res) => { v.addEventListener('seeked', res, { once: true }); v.currentTime = vt; setTimeout(res, 1500); }); }
      render(y, t); stage.gl.finish(); return true;
    };
    window.__ready = true; window.__film = film; window.__geo = () => geo;
    return;
  }
  // draw only when something has changed: the scroll, the opening's own slow move, the screen's clock, the film
  function loop(nowS) {
    const now = nowS * 1000;
    if (t0 === null) t0 = now;
    const t = (now - t0) / 1000, y = Math.round(scrollY);
    const clock = film.taxiReady ? loopAt(t) : { index: 0, k: 0 };
    const vid = film.video && !film.video.paused ? Math.floor(film.video.currentTime * 30) : -1;
    const key = `${y}|${t < Math.max(16.5, film.animUntil || 0, film.busyUntil || 0) ? Math.round(t * 60) : 'r'}|${clock.index}|${Math.round(clock.k * 8)}|${vid}|${film.ready}|${film.taxiReady}|${film.sharpened}|${film.wordsV || 0}|${howState.step}|${film.pointer && film.pointer.on && y <= 1 ? Math.round(film.pointer.x * 300) + ',' + Math.round(film.pointer.y * 300) : ''}|${film.drift ? Math.round(film.drift.x * 10) + ',' + Math.round(film.drift.y * 10) : ''}|${innerWidth}x${innerHeight}`;
    const dt = now - last; last = now;
    if (key === lastKey) { if (dt > 4 && dt < 200) base += (dt - base) * 0.05; return; }   // the display's own pace, measured on idle frames
    lastKey = key;
    // only when our own frames run clearly longer than the display's pace (not when the browser slows a
    // hidden page down) does the canvas draw fewer pixels, in small steps, and never below 0.8
    if (dt > base * 1.45 + 3 && dt < 200) { slow++; fast = 0; } else { slow = Math.max(0, slow - 1); fast++; }
    if (slow > 50 && stage.quality > 0.8) { stage.quality = Math.max(0.8, stage.quality - 0.05); slow = 0; }
    if (fast > 600 && stage.quality < 1) { stage.quality = Math.min(1, stage.quality + 0.05); fast = 0; }
    render(y, t);
    if (y !== film.lastY || film.pointerMoved) { film.lastY = y; film.pointerMoved = false; lastMove = t; }
    if (film.ready && (warmQ === null || warmQ.length) && t > Math.max(9.5, film.animUntil || 0) && t - lastMove > 0.6) { warmStep(t); render(y, t); }
  }
  window.__mmCost = (y, t = 20) => { const a = performance.now(); render(y, t); const px = new Uint8Array(4); stage.gl.readPixels(0, 0, 1, 1, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px); return +(performance.now() - a).toFixed(2); };
  window.__mmGeo = () => geo;
  gsap.ticker.add(loop);
}
