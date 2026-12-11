// Contact (10 December 2026, prompt claude/website-v6-contact-prompt.md): "Your name, on the screen."
// The window of the story, the exact shape of the rooftop screen, sits under the heading and moves with the page
// (Sami, 10 December: it must not hold the top of the screen), and the film frames the real screen of the taxi in it
// (gl/site.js). The screen plays its own loop
// until the visitor types their company's name (or their own name while Company is empty): then it goes dark and
// their words light up row by row, like a new advertisement arriving, and follow every key after that. The page has
// the matrix of dots of the white pages, and the "Screen on" reveal under the mouse (page-reveal.js). The way out into
// the footer is as before (the arc and the pull-back to the taxi were tried and removed at Sami's request).
// Only with the film; without it the window shows the photograph of the taxi and the form works the same.

export function startContact() {
  const sec = document.querySelector('#contact'), A = sec?.querySelector('.cx-a');
  const scr = sec?.querySelector('[data-cx-screen]'), grid = sec?.querySelector('.contact-grid'), form = sec?.querySelector('[data-form]');
  if (!sec || !A || !scr || !grid || !form) return null;
  const fName = form.querySelector('#f-name'), fCo = form.querySelector('#f-company');
  const state = { on: false, win: null, wipe: 2, say: '', colour: '#FF5A1F', v: 0 };
  let wipeFrom = -1, lastClipA = '', thanksUntil = 0;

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
    // what they type lights up in Move Media's orange (Sami, 11 December)
    state.say = w; state.colour = '#FF5A1F'; state.v++;
  };
  fName.addEventListener('input', onType); fCo.addEventListener('input', onType);
  // after "Open in email app" (main.js tells us the form was valid), the screen thanks them by their first name
  form.addEventListener('mm:sent', () => {
    const first = fName.value.trim().split(/\s+/)[0] || '';
    state.say = first ? `Thank you, ${first}.` : 'Thank you.'; state.colour = '#FFFFFF';
    thanksUntil = performance.now() + 5000; relight(); state.v++;
    setTimeout(() => { thanksUntil = 0; const w = wanted(); if (w !== state.say) { state.say = w; state.colour = '#FF5A1F'; relight(); } state.v++; }, 5000);
  });
  // the browser may fill the fields in by itself (autofill, back button)
  setTimeout(onType, 600);

  const path = (W, H, hole) => `path(evenodd, "M0 0H${W}V${H}H0Z ${hole}")`;
  const dots = sec.querySelector('.cx-dots');
  // called by the film's loop every frame: measures the window, cuts the page around it, moves the dots
  state.update = () => {
    const H = innerHeight;
    const a = A.getBoundingClientRect();
    if (a.top > H || a.bottom < 0) { state.on = false; state.win = null; return state.v; }
    // the matrix of dots moves at a third of the scroll, as on the white pages of the story
    if (dots) dots.style.transform = `translate3d(0, ${((-a.top * 0.67) % 14).toFixed(1)}px, 0)`;
    const r = scr.getBoundingClientRect();
    // the window, in px of the browser window, while any of it is on screen
    const inView = r.bottom > 0 && r.top < H && r.height > 2;
    state.win = inView ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
    state.on = inView;
    const x = r.left - a.left, y = r.top - a.top, rr = 4;
    const clipA = inView ? path(Math.ceil(a.width), Math.ceil(a.height), `M${(x + rr).toFixed(1)} ${y.toFixed(1)}h${(r.width - 2 * rr).toFixed(1)}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${(r.height - 2 * rr).toFixed(1)}a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${(-(r.width - 2 * rr)).toFixed(1)}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}v${(-(r.height - 2 * rr)).toFixed(1)}a${rr} ${rr} 0 0 1 ${rr} ${-rr}Z`) : 'none';
    if (clipA !== lastClipA) { lastClipA = clipA; A.style.clipPath = clipA; }
    // the rows light from the top over 0.6 s
    if (wipeFrom >= 0) {
      const k = (performance.now() - wipeFrom) / 600;
      state.wipe = k >= 1 ? 2 : Math.max(0, k * 1.08 - 0.08);
      if (k >= 1) wipeFrom = -1;
      state.v++;
    }
    return `${state.v}|${inView ? r.top.toFixed(1) : '-'}`;
  };
  window.__mmContact = state;
  return state;
}
