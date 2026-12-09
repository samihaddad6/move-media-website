// Scroll. One Lenis instance on the GSAP ticker (native scrolling on touch screens). Version 6: the middle of the page
// is the story (story.js and the film), so this file keeps only the smooth scroll, the version 3 page's own scenes
// and the entrances of Contact and the footer.
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger, SplitText);

export let lenis = null;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function start({ reduced, film = false }) {
  const doc = document.documentElement;
  if (reduced) { doc.classList.add('no-motion'); fades(true); return; }

  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches || new URLSearchParams(location.search).has('capture');
  if (!touch) {
    // light and immediate: the page follows the wheel closely, with a short, soft settle after it stops
    lenis = new Lenis({ lerp: 0.13, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
  }
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* the version 3 page (no film): the opening is a photograph with a slow push-in */
  if (!film) {
    gsap.to('.hero-media', { scale: 1.08, yPercent: 3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo(['.hero-text'], { opacity: 1, y: 0 }, { opacity: 0, y: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '22% top', scrub: true } });
    const drift = $('.drift');
    if (drift) new IntersectionObserver(([e]) => { drift.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; }).observe($('.hero'));
    gsap.fromTo('.foot-inner', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
  gsap.fromTo('.foot-mark', { opacity: 0, y: 18 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 55%', end: 'top 10%', scrub: true } });

  fades(false, film);
  const refresh = () => ScrollTrigger.refresh();
  document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
  $$('img[loading="lazy"]').forEach((i) => i.addEventListener('load', debounce(refresh, 300), { once: true }));
}

/* headings and statements rise into place once, on an expo ease (the story does its own in film mode) */
function fades(still, film = false) {
  const els = $$('.contact .display, .contact .lead, .contact-fig' + (film ? '' : ', .story .b-title, .story .b-text, .story .b-pic, .story .figs, .story .who-row'));
  if (still) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.style.opacity = 1; io.unobserve(e.target); } }));
    els.forEach((el) => { el.style.opacity = 0; el.style.transition = 'opacity .3s'; io.observe(el); });
    return;
  }
  els.forEach((el) => {
    if (el.matches('.display')) {
      SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'mline', autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1.25, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) });
      return;
    }
    gsap.from(el, { opacity: 0, y: 28, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }
