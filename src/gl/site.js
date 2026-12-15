// The film layer. One fixed WebGL canvas behind the page draws the opening, the story in the middle of the page and
// the bookend, from real photographs (moved through their own depth) and real footage of Lebanon.
// Version 6: the opening is exactly as approved on 7 December 2026; the middle is one continuous story whose camera
// is directed by the concept's own film (gl/film-a.js, gl/film-b.js), reading the same scroll position as the words.
import { Stage, PhotoShot, FilmShot, composite, loadImage, softness } from './gl.js';
import { makeContent, loopAt } from './screen.js';
import { filmB } from './film-b.js';
import { startContact } from '../contact.js';
import gsap from 'gsap';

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
  'traffic-day-1080.mp4': new URL('../media4/traffic-day-1080.mp4', import.meta.url).href,
  'traffic-day-720.mp4': new URL('../media4/traffic-day-720.mp4', import.meta.url).href,
  'traffic-day-poster.jpg': new URL('../media4/traffic-day-poster.jpg', import.meta.url).href,
  'logo-h-dark.svg': new URL('../media4/logo-h-dark.svg', import.meta.url).href,
  'symbol-orange.svg': new URL('../media4/symbol-orange.svg', import.meta.url).href,
};
const url = (f) => MEDIA[f] || M(f);
// Contact: each message of the screen's loop holds 6 s there (10 s in How it works, where the timer counts them)
const LOOP_CONTACT = 6;
// the footage: the traffic of Beirut by day, behind the figures
const CLIPS = { b: ['traffic'] };
const CLIP_FILE = { traffic: 'traffic-day' };
const CLIP_POSTER = { traffic: 'traffic-day-poster.jpg' };

export function supported() {
  try { const c = document.createElement('canvas').getContext('webgl2'); return !!c; } catch (e) { return false; }
}

// Only a genuinely weak graphics chip gets the lighter film (see the version 4 log, 4 December).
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
  const concept = document.querySelector('.story')?.dataset.concept || 'b';
  const canvas = document.createElement('canvas');
  canvas.className = 'film'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const stage = new Stage(canvas, { weak: weakGpu(Q), capture });
  const big = !portrait && !stage.weak && (innerWidth * Math.min(2, devicePixelRatio) > 2200 || Q.has('big'));
  let done = 0; const total = 10;
  const step = (p) => p.then((v) => { done++; onProgress?.(done / total); return v; });
  const [cc, cd] = await Promise.all([
    step(loadImage(url(portrait ? 'city-tall-1200.jpg' : 'city-2560.jpg'))),
    step(loadImage(url(portrait ? 'city-tall-depth.png' : 'city-depth.png'))),
  ]);
  const city = new PhotoShot(stage, { color: cc, depth: cd, name: 'city', focal: portrait ? [0.5, 0.12] : [1, 0.5] });
  city.cam.maxDepth = 0.62;
  // the introduction: the approved opening (MOVE, the flight into the O, the words out of the sea) unless the preview
  // asks for one of the options of 15 December 2026 (?intro=a "Lights on", b "The still", c "The window")
  const intro = ['a', 'b', 'c'].includes(Q.get('intro')) ? Q.get('intro') : 'old';
  const hero = intro === 'old' ? 'ad' : null;
  if (hero) {
    const fr = await loadImage(url(portrait ? 'city-tall-front.png' : 'city-front.png'));
    city.words = { tex: null, front: stage.texture(fr, { mip: false }), k: 0, drop: 0.3, water: portrait ? 0.506 : 0.474 };
  }
  const film = { stage, portrait, capture, hero, intro, concept, shots: { city }, clips: {}, ready: false };
  const rest = Promise.all([
    step(loadImage(url(portrait ? 'roof-tall-1000.jpg' : 'roof-plate-2400.jpg'))),
    step(loadImage(url(portrait ? 'roof-tall-depth.png' : 'roof-depth8.png'))),
    step(loadImage(url('side-plate-2400.jpg'))), step(loadImage(url('side-depth.png'))),
    step(fetch(url(portrait ? 'roof-tall-geo.json' : 'roof-geo.json')).then((r) => r.json())),
    step(document.fonts.ready.then(() => makeContent(stage, { logoUrl: url('logo-h-dark.svg'), symbolUrl: url('symbol-orange.svg') }))),
  ]).then(async ([rc, rd, sc, sd, rgeo, content]) => {
    rgeo.reflEnd = rgeo.reflEnd || 1;
    film.content = content; film.rgeo = rgeo;
    film.shots.roof = new PhotoShot(stage, { color: rc, depth: rd, name: 'roof', focal: [0.5, portrait ? 0.62 : 0.6], screen: { geo: rgeo, power: 0, dots: 0.8, content } });
    film.shots.side = new PhotoShot(stage, { color: sc, depth: sd, name: 'side', focal: portrait ? [0.73, 0.4] : [0.62, 0.45] });
    film.shots.roof.cam.maxDepth = 0.68; film.shots.side.cam.maxDepth = 0.6;
    film.shots.roof.cam.subject = 0.44; film.shots.side.cam.subject = 0.34;
    const fc = (g, u, v) => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = g.face; const t = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u], b = [x3 + (x2 - x3) * u, y3 + (y2 - y3) * u]; return [t[0] + (b[0] - t[0]) * v, t[1] + (b[1] - t[1]) * v]; };
    film.faceUv = (u, v) => fc(rgeo, u, v);
    film.faceAt = fc(rgeo, 0.5, 0.5); film.symbolAt = fc(rgeo, 0.5, 0.49);
    film.sideAt = [0.66, 0.4];
    film.taxiReady = true;
    // the footage: posters first (a still frame shows until each clip plays), the clips themselves when the
    // visitor comes near them (they are only fetched once needed, see want() in run)
    const nc = navigator.connection, light = innerWidth < 900 || nc?.saveData || /(^|-)2g|3g/.test(nc?.effectiveType || '');
    for (const name of CLIPS[concept] || []) {
      const poster = await loadImage(url(CLIP_POSTER[name])).catch(() => null);
      const video = document.createElement('video');
      Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none' });
      video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
      video.className = 'film-src';
      video.dataset.src = url(`${CLIP_FILE[name]}-${light ? 720 : 1080}.mp4`);
      document.body.append(video);
      film.clips[name] = video;
      film.shots[name] = new FilmShot(stage, { video, poster, name, focal: [0.5, 0.5] });
    }
    // a browser may refuse to start a video by itself: try again at the visitor's first touch, click or key
    const retry = () => { for (const v of Object.values(film.clips)) if (v.dataset.want === '1' && v.paused) v.play().catch(() => {}); };
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((e) => addEventListener(e, retry, { passive: true }));
    window.__mmVideo = () => Object.fromEntries(Object.entries(film.clips).map(([k, v]) => [k, { src: (v.currentSrc || '').split('/').pop(), ready: v.readyState, paused: v.paused, time: +v.currentTime.toFixed(2), error: v.error?.code ?? null }]));
    film.ready = true;
    if (big) {
      await loadImage(url('city-3840.jpg')).then((im) => { stage.update(city.color, im); city.img = [im.width, im.height]; film.sharpened = true; }).catch(() => {});
      await loadImage(url('roof-plate-3840.jpg')).then((im) => { const r = film.shots.roof; stage.update(r.color, im); r.img = [im.width, im.height]; film.sharpened = 2; }).catch(() => {});
    }
  });
  film.rest = rest;
  // "Lights on" and "The window" open on the screen of the taxi: the loader waits for it
  if (capture || intro === 'a' || intro === 'c') await rest;
  return film;
}

/* The director: reads where the visitor is and sets the camera, the lens and the edit. */
export function run(film, { story } = {}) {
  const { stage, portrait, capture } = film;
  const doc = document.documentElement;
  doc.classList.add('gl');
  film.story = story;
  const el = { hero: $('.hero'), story: $('.story'), foot: $('.foot') };
  const heroH1 = $('.hero h1');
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
    const lines = portrait ? ['on the', 'move'] : ['on the move'], small = 'Digital advertising';
    let fs = 200;
    const widest = () => Math.max(...lines.map((l) => x.measureText(l).width));
    for (let i = 0; i < 3; i++) { x.font = FONT(fs); spaced(x, fs, -0.035); fs *= (fit[0] * cw * (portrait ? 0.84 : 0.86)) / widest(); }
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
    wd.dropMax = wd.water - (top - fs * 0.86 - sf) / ch + 0.02;
    if (wd.tex) stage.update(wd.tex, cv); else wd.tex = stage.texture(cv, { mip: true });
    film.wordsV = (film.wordsV || 0) + 1;
  };
  const knock = { tex: null, k: 0, cx: 0.5, cy: 0.5, s: 1, o: [0.5, 0.5] };
  film.knock = knock;
  const drawKnock = () => {
    const cw = Math.min(2560, Math.round(innerWidth * Math.min(3, devicePixelRatio || 1))), ch = Math.round(cw * innerHeight / innerWidth);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#fff';
    const rows = portrait ? ['MO', 'VE'] : ['MOVE'];
    let fs = 300;
    const widest = () => Math.max(...rows.map((r) => x.measureText(r).width));
    for (let i = 0; i < 3; i++) { x.font = FONT(fs); spaced(x, fs, -0.03); fs *= (cw * (portrait ? 0.84 : 0.86)) / widest(); }
    x.font = FONT(fs); spaced(x, fs, -0.03);
    const capH = x.measureText('M').actualBoundingBoxAscent, gap = capH * 0.14;
    const block = rows.length * capH + (rows.length - 1) * gap;
    const baseOf = (i) => ch * 0.5 - block / 2 + capH + i * (capH + gap);
    rows.forEach((r, i) => x.fillText(r, (cw - x.measureText(r).width) / 2, baseOf(i)));
    const left = (cw - x.measureText(rows[0]).width) / 2, base = baseOf(0);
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
  let geo = null;
  const measure = () => {
    const vh = innerHeight, g = { vh };
    for (const k in el) { if (!el[k]) continue; const r = el[k].getBoundingClientRect(); g[k] = { top: r.top + scrollY, h: r.height }; }
    geo = g;
  };
  measure();
  addEventListener('resize', () => { measure(); stage.resize(); });
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  new ResizeObserver(() => measure()).observe(document.body);

  // the city at night, in picture coordinates (the wide picture has its coast straightened)
  const portAt = portrait ? [0.2953, 0.5118] : [0.7798, 0.4748];
  const routePts = portrait
    ? [[0.2953, 0.5118], [0.3826, 0.5125], [0.5023, 0.5186], [0.5420, 0.5800], [0.6400, 0.6100], [0.7284, 0.6300]]
    : [[0.7798, 0.5118], [0.6707, 0.5055], [0.5500, 0.5600], [0.4197, 0.5906], [0.3000, 0.6400], [0.1889, 0.6801]];
  // other taxis of the fleet: small warm lights on streets of the city (picture coordinates), lit one after another
  const fleetPts = portrait
    ? [[0.38, 0.55], [0.62, 0.57], [0.22, 0.6], [0.47, 0.62], [0.74, 0.6], [0.3, 0.66], [0.58, 0.67], [0.83, 0.65], [0.16, 0.7], [0.43, 0.71], [0.68, 0.72], [0.27, 0.75], [0.52, 0.77], [0.78, 0.76], [0.35, 0.53], [0.9, 0.58]]
    : [[0.2, 0.62], [0.33, 0.585], [0.42, 0.655], [0.52, 0.6], [0.58, 0.69], [0.665, 0.565], [0.73, 0.625], [0.81, 0.58], [0.88, 0.655], [0.27, 0.71], [0.47, 0.735], [0.63, 0.765], [0.11, 0.665], [0.36, 0.525], [0.56, 0.545], [0.77, 0.705], [0.92, 0.595], [0.06, 0.585], [0.7, 0.53], [0.15, 0.745]];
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
  // where the screen settles in the roof close-up: higher on wide screens, so the words below it have the dark roof
  const roofTo = portrait ? [0.5, 0.42] : [0.5, 0.33];
  const ctx = { film, portrait, cityCam, roofTo, portAt, routePts, routeHead, fleetPts, seg, smooth, inout, lerp, keys, clamp };
  const director = filmB;
  // Contact: the window onto the screen of the taxi, where the visitor's company name lights up (contact.js)
  const contact = startContact();
  film.contact = contact;
  // the camera frames the screen of the taxi so that its panel fills a window given in px of the browser window
  // (the same framing as step 1 of How it works, film-b.js)
  const frameScreen = (win) => {
    const roof = film.shots.roof, g = film.rgeo, [[x0], [x1]] = g.face;
    const pw = (x1 - x0) * 0.84;
    const ia = roof.img[0] / roof.img[1], va = innerWidth / innerHeight, fit = va > ia ? [1, ia / va] : [va / ia, 1];
    return { z: (win.w / innerWidth) * fit[0] / pw, at: film.faceUv(0.5, 0.49), to: [(win.x + win.w / 2) / innerWidth, (win.y + win.h / 2) / innerHeight] };
  };

  // ---------- the introduction options (15 December 2026, prompt claude/website-v6-intro-prompt.md) ----------
  // Every option shows the whole headline, never cut, with one plain sentence under it; any scroll skips straight to
  // the end of the opening move; the camera moves like a real camera and nothing else moves.
  const INTRO = film.intro;
  const heroText = $('.hero-text'), introPaper = $('.intro-paper'), introWin = $('[data-intro-win]'), introHole = $('.intro-hole'), introDots = $('.intro-dots');
  const bar = $('[data-bar]'), cue = $('.hero-cue');
  const END = { a: 4.4, b: 1.6, c: 1.2 }[INTRO] || 0;
  const TEXT_AT = { a: 1.5, b: 0.35, c: 0.25 }[INTRO] || 0;
  let introT0 = null, textIn = false, lastText = '', lastClip = '';
  // A: the screen of the taxi, close, a little above the middle of the window of the browser
  const centreWin = () => {
    const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
    const w = phone ? W * 0.92 : Math.min(W * 0.74, 1120), h = w / 5.65;
    return { x: (W - w) / 2, y: H * (phone ? 0.5 : 0.42) - h / 2, w, h };
  };
  // A and C end on the whole photograph of the roof (the screen in the lower part of the frame, the city lights
  // above it); any tighter framing with the screen higher would show past the bottom edge of the photograph
  const roofEnd = () => ({ z: 1.02, at: [0.5, 0.5], to: [0.5, 0.5] });
  const shotOf = (shot, cam) => { Object.assign(shot.cam, { pivot: 0, x: 0, y: 0, toK: 1, dolly: 0.06, focus: 0.44, aperture: 0, maxR: 30 }, cam); return shot; };
  function introDirect(y, t, R) {
    const vh = geo.vh, { city } = film.shots, roof = film.shots.roof;
    if (introT0 === null) introT0 = t;
    // any scroll before the move has finished takes it straight to its end
    if (y > 4 && t - introT0 < END) introT0 = t - END;
    const ti = t - introT0, o = y / vh;
    film.animUntil = Math.max(film.animUntil || 0, introT0 + END + 1.5);
    if (!textIn && ti >= TEXT_AT) { textIn = true; $('.hero h1')?.classList.add('in'); }
    // the headline leaves with the first screen of scroll: it lifts a little and fades
    const tk = INTRO === 'c' ? seg(o, 0.01, 0.14) : seg(o, 0.08, 0.5), tStyle = `${(-o * vh * 0.18).toFixed(1)}|${(1 - smooth(tk)).toFixed(3)}`;
    if (tStyle !== lastText && heroText) {
      lastText = tStyle;
      heroText.style.transform = `translate3d(0, ${(-o * vh * 0.18).toFixed(1)}px, 0)`;
      heroText.style.opacity = (1 - smooth(tk)).toFixed(3);
      heroText.style.visibility = tk >= 1 ? 'hidden' : 'visible';
    }
    // from the taxi to the city, before the white page rises over it (story-b.js, from 0.9 screens before the story)
    const toCity = smooth(seg(o, 0.2, 0.62));
    const cityCam0 = () => Object.assign(city.cam, cityCam, { dolly: 0.13 * toCity, zoom: lerp(1.04, 1.1, toCity) });
    film.scrim = 0.3;
    if (INTRO === 'a') {
      if (!roof) { cityCam0(); return R; }
      // the screen in the dark: it turns on row by row with the logo, then the camera pulls back to the roof
      const win = centreWin(), fr = frameScreen(win);
      film.forceIndex = 0;
      roof.screen.power = 1;
      roof.screen.wipe = ti < 0.45 ? 0 : ti < 1.45 ? seg(ti, 0.45, 1.45) : 2;
      const pb = inout(seg(ti, 1.9, 4.4)), E = roofEnd();
      const z = Math.exp(lerp(Math.log(fr.z), Math.log(E.z), pb)) * (1 + 0.035 * smooth(seg(o, 0, 0.6)));
      shotOf(roof, { at: [lerp(fr.at[0], E.at[0], pb), lerp(fr.at[1], E.at[1], pb)], to: [lerp(fr.to[0], E.to[0], pb), lerp(fr.to[1], E.to[1], pb)], zoom: z });
      // out of black in half a second; the dark face of the screen, then its light
      const fade = smooth(seg(ti, 0, 0.5));
      film.scrim = (portrait ? 0.92 : 0.5) * smooth(seg(ti, 2.2, 3.2));   // on a phone the tall photograph ends soon below the roof
      if (toCity <= 0) return { a: roof, mix: 0, mode: 0, fade };
      cityCam0();
      return { a: roof, b: city, mix: toCity, mode: 0, fade };
    }
    if (INTRO === 'b') {
      // the city at once: a short focus pull and a gentle settle of the lens, nothing else
      const k = seg(ti, 0, 1.6), e = 1 - Math.pow(1 - k, 3);
      Object.assign(city.cam, cityCam, { dolly: 0.13 * toCity, zoom: lerp(1.07, 1.035, e) + (1.1 - 1.035) * toCity, aperture: lerp(26, 0, e), maxR: 30, focus: 0.05 });
      film.scrim = 0.36;
      return R;
    }
    // C: the white page with the window; the window grows to the whole frame as the camera pulls back to the roof
    const W = innerWidth, H = innerHeight;
    const q = introWin.getBoundingClientRect();
    const g = inout(seg(o, 0.04, 0.5));
    const x = lerp(q.left, 0, g), yy = lerp(q.top, 0, g), w = lerp(q.width, W, g), h = lerp(q.height, H, g), rr = 4 * (1 - g);
    // the white page is the shadow of the hole; the faint dots are cut around the hole
    const clip = g >= 0.999 ? 'hidden' : `${x.toFixed(1)}|${yy.toFixed(1)}|${w.toFixed(1)}|${h.toFixed(1)}`;
    if (clip !== lastClip && introPaper) {
      lastClip = clip;
      if (clip === 'hidden') introPaper.style.visibility = 'hidden';
      else {
        introPaper.style.visibility = 'visible';
        Object.assign(introHole.style, { transform: `translate3d(${x.toFixed(1)}px, ${yy.toFixed(1)}px, 0)`, width: `${w.toFixed(1)}px`, height: `${h.toFixed(1)}px`, borderRadius: `${rr.toFixed(1)}px` });
        introDots.style.clipPath = `path(evenodd, "M0 0H${W}V${H + 14}H0Z M${x.toFixed(1)} ${yy.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}Z")`;
      }
    }
    // the header and the cue are dark while the white page is under them
    if (o < 0.6) { bar?.classList.toggle('is-light', g < 0.35); cue?.classList.toggle('on-light', g < 0.8); }
    if (!roof) { cityCam0(); return R; }
    const fr = frameScreen({ x: q.left, y: q.top, w: q.width, h: q.height });
    film.forceIndex = ti < 2.2 ? 0 : null;
    roof.screen.power = 1;
    roof.screen.wipe = ti < 0.2 ? 0 : ti < 1.1 ? seg(ti, 0.2, 1.1) : 2;
    const pb = inout(seg(o, 0.04, 0.5)), E = roofEnd();
    shotOf(roof, { at: [lerp(fr.at[0], E.at[0], pb), lerp(fr.at[1], E.at[1], pb)], to: [lerp(fr.to[0], E.to[0], pb), lerp(fr.to[1], E.to[1], pb)], zoom: Math.exp(lerp(Math.log(fr.z), Math.log(E.z), pb)) });
    film.scrim = 0.4 * pb;
    const tc = smooth(seg(o, 0.45, 0.75));
    if (tc <= 0) return { a: roof, mix: 0, mode: 0 };
    Object.assign(city.cam, cityCam, { dolly: 0.13 * tc, zoom: 1.1 });
    return { a: roof, b: city, mix: tc, mode: 0 };
  }

  function direct(y, t) {
    const vh = geo.vh, { city } = film.shots;
    const R = { a: city, b: null, mix: 0, mode: 0, on: true };
    film.forceSymbol = false; film.forceIndex = null; film.say = ''; city.route = null; city.fleet = null; film.scrimL = 0; film.scrimH = 0; film.want = {};
    film.scrim = 0.3;
    if (city.words) city.words.k = 0;
    film.knock.k = 0;
    const S0 = geo.story ? geo.story.top : Infinity;
    // 1. the opening, exactly as approved on 7 December: MOVE holds, the camera flies into the ring of the O, the
    //    black frame lets go, and the words rise out of the sea; then they sink back into it with the scroll
    if (y < S0 && film.intro !== 'old') return introDirect(y, t, R);
    if (y < S0) {
      const o = clamp(y / geo.hero.h), auto = inout(clamp(t / 16));
      if (heroIn === null && heroH1?.classList.contains('in')) { heroIn = t; film.animUntil = t + 9; }
      Object.assign(city.cam, cityCam, { dolly: 0.03 * auto + 0.10 * o, zoom: 1.035 + 0.012 * auto + 0.05 * o });
      film.openingDone = heroIn !== null && t - heroIn > 6.9;
      if (film.hero === 'ad') {
        const ti = heroIn === null ? 0 : t - heroIn;
        const fly = inout(clamp((ti - 1.0) / 4.6));
        film.knock.k = 1 - smooth(clamp((ti - 4.3) / 0.6));
        film.knock.s = Math.exp(fly * Math.log(60)) * (1 + 0.04 * (1 - inout(clamp(ti / 1.8))));
        film.knock.cx = film.knock.o[0]; film.knock.cy = film.knock.o[1];
        Object.assign(city.cam, { zoom: 1.035 + 0.012 * auto + 0.05 * o + 0.32 * (1 - fly) });
        const dm = city.words.dropMax || 0.34, rise = inout(clamp((ti - 4.4) / 2.4));
        city.words.k = 1; city.words.drop = (1 - rise) * dm + dm * inout(clamp((y - vh * 0.15) / (geo.hero.h - vh * 0.15)));
      }
      // the first clips are fetched while the visitor reads the opening, so the story never waits for them
      return R;
    }
    if (!film.taxiReady) { Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.1 }); return R; }
    const S = story ? story.S : vh, len = story ? story.def.len : 0;
    const s = (y - S0) / S;
    // 3. Contact: the screen of the taxi through the window, which moves with the page
    const F0 = geo.foot.top - vh, C = contact;
    const atScreen = () => {
      const roof = film.shots.roof, fr = frameScreen(C.win);
      roof.screen.power = 1; roof.screen.wipe = C.wipe;
      film.say = C.say; film.sayColour = C.colour;
      Object.assign(roof.cam, { at: fr.at, to: fr.to, toK: 1, pivot: 0, x: 0, y: 0, dolly: 0.06, zoom: fr.z, focus: 0.44, aperture: 0, maxR: 30 });
      return roof;
    };
    if (y < F0 && C && C.on) { film.scrim = 0; return { a: atScreen(), mix: 0, mode: 0 }; }
    // 2. the story: the concept's own film
    if (s < len + 0.02) return director(ctx, s, t, R);
    if (y < F0) return { ...R, on: false };
    // 4. the bookend: the opening picture returns, sharp, the camera at rest; while the window of Contact is still on
    //    screen, the screen of the taxi is drawn inside it (render(): inset)
    const f = seg(y, F0, geo.foot.top + geo.foot.h - vh);
    Object.assign(city.cam, cityCam, { dolly: 0.1 * (1 - inout(f)), zoom: 1.0 + 0.1 * (1 - inout(f)), aperture: 0 });
    film.scrim = 0.78;
    if (C && C.on && C.win) return { ...R, inset: { shot: atScreen(), rect: C.win } };
    return R;
  }

  // the footage plays only while it is on screen (or just about to be), and is fetched only when the visitor nears it
  const clipsOn = (r) => {
    for (const [name, v] of Object.entries(film.clips)) {
      const sh = film.shots[name];
      const seen = r.on !== false && (r.a === sh || (r.b === sh && r.mix > 0));
      const want = seen || film.want[name] === 2;
      if ((want || film.want[name] === 1) && !v.src) { v.src = v.dataset.src; v.preload = 'auto'; v.load(); }
      v.dataset.want = want ? '1' : '';
      if (capture) continue;
      if (want && v.paused && !v.seeking && v.src) v.play().catch(() => {});
      if (!want && !v.paused) v.pause();
    }
  };

  // after the opening, while nothing moves, each shot is drawn once out of sight, sharp and soft, so no part of the
  // story costs a long frame the first time it appears (one shot per quiet frame)
  let warmQ = null, lastMove = 0;
  const warmStep = (t) => {
    if (warmQ === null) warmQ = ['city', 'side', 'roof', ...Object.keys(film.clips)];
    const name = warmQ.shift(), sh = film.shots[name];
    if (!sh) return;
    const keep = { ...sh.cam };
    Object.assign(sh.cam, { aperture: 46, maxR: 44, focus: 0.9, flat: 20 });
    for (const n of ['A', 'B']) { sh.render(stage.fbo(n + 'h', Math.ceil(stage.W / 2), Math.ceil(stage.H / 2)), t); }
    Object.assign(sh.cam, { aperture: 0, maxR: 0, focus: keep.focus, flat: 0 });
    for (const n of ['A', 'B']) sh.render(stage.fbo(n, stage.W, stage.H), t);
    Object.assign(sh.cam, keep);
    lastKey = '';
  };
  let t0 = null, lastKey = '', slow = 0, fast = 0, last = 0, base = 16.7;
  function render(y, t) {
    const r = direct(y, t);
    clipsOn(r);
    if (r.on === false) return;
    stage.resize();
    if (film.taxiReady) {
      // in Contact the screen's loop turns a little faster, so a visitor who stops there sees it change (Sami, 11 December)
      const m = loopAt(t, contact && contact.on ? LOOP_CONTACT : 10);
      if (film.forceSymbol) film.content.set(2, 0); else if (film.forceIndex != null) film.content.set(film.forceIndex, 0); else if (film.say) film.content.say(film.say, film.sayColour); else film.content.set(m.index, m.k);
    }
    const tgt = (name, sh) => (softness(sh) > 12 ? stage.fbo(name + 'h', Math.ceil(stage.W / 2), Math.ceil(stage.H / 2)) : stage.fbo(name, stage.W, stage.H));
    const A_ = tgt('A', r.a), B_ = r.b && r.mix > 0 ? tgt('B', r.b) : null;
    r.a.render(A_, t);
    if (B_) r.b.render(B_, t);
    composite(stage, A_, B_, { mix: r.mix, mode: r.mode, fade: r.fade ?? 1, scrimB: film.scrim ?? 0.3, scrimT: 0.4, scrimH: film.scrimH || 0, scrimL: film.scrimL || 0, knock: film.knock });
    // a second shot drawn only inside a rectangle of the page (the window of Contact while the footer comes in)
    if (r.inset) {
      const C_ = stage.fbo('C', stage.W, stage.H), q = r.inset.rect, gl = stage.gl, k = stage.W / innerWidth;
      r.inset.shot.render(C_, t);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.floor(q.x * k), Math.floor((innerHeight - q.y - q.h) * k), Math.ceil(q.w * k), Math.ceil(q.h * k));
      composite(stage, C_, null, { mix: 0, mode: 0, fade: 1, scrimB: 0, scrimT: 0.4, knock: null });
      gl.disable(gl.SCISSOR_TEST);
    }
  }
  if (capture) {
    window.__frame = async (y, t) => {
      window.scrollTo(0, y);
      story?.update(y, t);
      contact?.update();
      // every clip that is wanted is set to the time of the recording, so the recording is frame-exact
      const r = direct(y, t); clipsOn(r);
      for (const v of Object.values(film.clips)) {
        if (!v.src || !v.dataset.want) continue;
        if (v.readyState < 1) await new Promise((res) => { v.addEventListener('loadedmetadata', res, { once: true }); setTimeout(res, 4000); });
        if (v.duration) { const vt = t % (v.duration - 0.1); if (Math.abs(v.currentTime - vt) > 0.01) await new Promise((res) => { v.addEventListener('seeked', res, { once: true }); v.currentTime = vt; setTimeout(res, 2500); }); }
      }
      render(y, t); stage.gl.finish(); return true;
    };
    window.__ready = true; window.__film = film; window.__geo = () => geo;
    return;
  }
  // draw only when something has changed: the scroll, the opening's own move, the screen's clock, the footage
  function loop(nowS) {
    const now = nowS * 1000;
    if (t0 === null) t0 = now;
    const t = (now - t0) / 1000, y = Math.round(scrollY);
    const busy = story ? story.update(y, t) : false;
    const cx = contact && film.taxiReady ? contact.update() : '';
    if (busy) film.busyUntil = t + 0.1;
    const clock = film.taxiReady ? loopAt(t, contact && contact.on ? LOOP_CONTACT : 10) : { index: 0, k: 0 };
    let vid = '';
    for (const v of Object.values(film.clips)) if (!v.paused) vid += Math.floor(v.currentTime * 30) + ',';
    const key = `${y}|${t < Math.max(16.5, film.animUntil || 0, film.busyUntil || 0) ? Math.round(t * 60) : 'r'}|${clock.index}|${Math.round(clock.k * 8)}|${vid}|${film.ready}|${film.taxiReady}|${film.sharpened}|${film.wordsV || 0}|${story ? story.whoRow : ''}|${cx}|${innerWidth}x${innerHeight}`;
    const dt = now - last; last = now;
    if (key === lastKey) { if (dt > 4 && dt < 200) base += (dt - base) * 0.05; return; }
    lastKey = key;
    if (dt > base * 1.45 + 3 && dt < 200) { slow++; fast = 0; } else { slow = Math.max(0, slow - 1); fast++; }
    if (slow > 50 && stage.quality > 0.8) { stage.quality = Math.max(0.8, stage.quality - 0.05); slow = 0; }
    if (fast > 600 && stage.quality < 1) { stage.quality = Math.min(1, stage.quality + 0.05); fast = 0; }
    render(y, t);
    if (y !== film.lastY) { film.lastY = y; lastMove = t; }
    if (film.ready && (warmQ === null || warmQ.length) && t > Math.max(9.5, film.animUntil || 0) && t - lastMove > 0.6) { warmStep(t); render(y, t); }
  }
  window.__mmCost = (y, t = 20) => { const a = performance.now(); render(y, t); const px = new Uint8Array(4); stage.gl.readPixels(0, 0, 1, 1, stage.gl.RGBA, stage.gl.UNSIGNED_BYTE, px); return +(performance.now() - a).toFixed(2); };
  window.__mmGeo = () => geo;
  gsap.ticker.add(loop);
}
