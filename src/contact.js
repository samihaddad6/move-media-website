// Contact (10 December 2026, prompt claude/website-v6-contact-prompt.md): "Your name, on the screen."
// The window of the story, the exact shape of the rooftop screen, holds the top of the screen while the visitor fills
// in the form, and the film frames the real screen of the taxi in it (gl/site.js). The screen plays its own loop
// until the visitor types their company's name (or their own name while Company is empty): then it goes dark and
// their words light up row by row, like a new advertisement arriving, and follow every key after that. On the way
// out, the page opens in the arc at the top of the screen, like every passage off the white page, while the camera
// pulls back to the roof of the taxi; the footer's city then comes back into focus (the match cut of How it works).
// Only with the film; without it the window shows the photograph of the taxi and the form works the same.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => clamp((x - a) / (b - a));
const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));

export function startContact() {
  const sec = document.querySelector('#contact'), A = sec?.querySelector('.cx-a'), Bl = sec?.querySelector('.cx-b');
  const scr = sec?.querySelector('[data-cx-screen]'), grid = sec?.querySelector('.contact-grid'), form = sec?.querySelector('[data-form]');
  if (!sec || !A || !Bl || !scr || !grid || !form) return null;
  const bar = document.querySelector('[data-bar]'), cue = document.querySelector('.hero-cue');
  const fName = form.querySelector('#f-name'), fCo = form.querySelector('#f-company');
  const state = { on: false, win: null, arc: 0, wipe: 2, say: '', v: 0 };
  let wipeFrom = -1, lastClipA = '', lastClipB = '', themed = false, thanksUntil = 0;

  // what the screen should show: the company, else the visitor's name, else the screen's own loop
  const wanted = () => {
    if (performance.now() < thanksUntil) return state.say;
    return (fCo.value.trim() || fName.value.trim()).slice(0, 48);
  };
  const relight = () => { wipeFrom = performance.now(); };
  const onType = () => {
    const w = wanted();
    // from the loop to their words, or back: the screen goes dark and the new words light row by row
    if (!!w !== !!state.say) relight();
    state.say = w; state.v++;
  };
  fName.addEventListener('input', onType); fCo.addEventListener('input', onType);
  // after "Open in email app" (main.js tells us the form was valid), the screen thanks them by their first name
  form.addEventListener('mm:sent', () => {
    const first = fName.value.trim().split(/\s+/)[0] || '';
    state.say = first ? `Thank you, ${first}.` : 'Thank you.';
    thanksUntil = performance.now() + 5000; relight(); state.v++;
    setTimeout(() => { thanksUntil = 0; const w = wanted(); if (w !== state.say) { state.say = w; relight(); } state.v++; }, 5000);
  });
  // the browser may fill the fields in by itself (autofill, back button)
  setTimeout(onType, 600);

  const path = (W, H, hole) => `path(evenodd, "M0 0H${W}V${H}H0Z ${hole}")`;
  // called by the film's loop every frame: measures the window and the way out, cuts the page, colours the header
  state.update = () => {
    const W = innerWidth, H = innerHeight;
    const a = A.getBoundingClientRect();
    if (a.top > H || a.bottom < 0) { state.on = false; return state.v; }
    const r = scr.getBoundingClientRect(), g = grid.getBoundingClientRect();
    // the window, in px of the browser window, while any of it is on screen
    const inView = r.bottom > 0 && r.top < H && r.height > 2;
    state.win = inView ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
    // the way out: the arc opens over 0.9 screens once the end of the form has passed 85 % of the height
    const u = (H * 0.85 - g.bottom) / H;
    state.arc = ease(seg(u, 0, 0.9));
    state.on = inView || state.arc > 0;
    // the page around the window (.cx-a), and the arc at the top (.cx-b), in each layer's own px
    const x = r.left - a.left, y = r.top - a.top, rr = 4;
    const clipA = inView ? path(Math.ceil(a.width), Math.ceil(a.height), `M${(x + rr).toFixed(1)} ${y.toFixed(1)}h${(r.width - 2 * rr).toFixed(1)}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${(r.height - 2 * rr).toFixed(1)}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${(-(r.width - 2 * rr)).toFixed(1)}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}v${(-(r.height - 2 * rr)).toFixed(1)}a${rr} ${rr} 0 0 1 ${rr} ${-rr}Z`) : 'none';
    if (clipA !== lastClipA) { lastClipA = clipA; A.style.clipPath = clipA; }
    const R0 = Math.hypot(W / 2, H) + 2, ir = R0 * state.arc, b = Bl.getBoundingClientRect();
    const cy = -b.top;
    const clipB = ir < 0.5 ? 'none' : state.arc >= 1 && b.bottom <= H + 1 ? 'inset(0 0 100% 0)' : path(Math.ceil(b.width), Math.ceil(b.height), `M${(W / 2 - ir).toFixed(1)} ${cy.toFixed(1)}a${ir.toFixed(1)} ${ir.toFixed(1)} 0 1 0 ${(2 * ir).toFixed(1)} 0a${ir.toFixed(1)} ${ir.toFixed(1)} 0 1 0 ${(-2 * ir).toFixed(1)} 0Z`);
    if (clipB !== lastClipB) { lastClipB = clipB; Bl.style.clipPath = clipB; }
    // the header and the scroll cue follow the arc: dark while the white is under them, light on the film
    if (state.arc > 0 || themed) {
      themed = state.arc > 0;
      bar?.classList.toggle('is-light', ir < Math.hypot(W / 2 - 70, 36));
      cue?.classList.toggle('on-light', ir < H - 80);
    }
    // the rows light from the top over 0.6 s
    if (wipeFrom >= 0) {
      const k = (performance.now() - wipeFrom) / 600;
      state.wipe = k >= 1 ? 2 : Math.max(0, k * 1.08 - 0.08);
      if (k >= 1) wipeFrom = -1;
      state.v++;
    }
    return `${state.v}|${state.arc.toFixed(4)}`;
  };
  window.__mmContact = state;
  return state;
}
