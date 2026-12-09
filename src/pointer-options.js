// Round 2 (10 December 2026): a study of pointer options for Sami. It changes the pointer on this page only; the
// website keeps the usual pointer. Each custom pointer is moved inside the pointer event itself, to the exact
// position the browser reports, with no smoothing, so it never trails behind the mouse.
const DESC = {
  a: 'The usual pointer of the computer, as on the website today. The site moves around it (the menu, the white pages), the pointer itself never changes. Nothing to pay in smoothness, and nothing to lose for visitors who rely on their own pointer settings.',
  b: 'A small point of Sunset Orange replaces the arrow, exactly on its tip. Over anything that can be clicked, a thin orange ring opens around it. In text fields the usual text cursor comes back.',
  c: 'A small point with a thin ring around it, both inverted against what lies beneath, so they read as ink on the white page and as white on the film. Over anything that can be clicked, the point disappears and the ring opens.',
  d: 'The usual arrow stays. Over anything that can be clicked, one small orange pixel lights up beside its tip, like a single lit LED of the screen. Everywhere else nothing is added.',
  e: 'Nine small points in a square of three by three, like a few pixels of the screen, centred on the tip of the arrow. Ink on the white page, white on the film and the menu; over anything that can be clicked they spread a little and light up in orange.',
};
const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const rec = new URLSearchParams(location.search).has('rec');
if (fine) root.classList.add('po-fine');
if (rec) root.classList.add('po-rec');
const cur = document.querySelector('.po-cursor'), arrow = document.querySelector('.po-arrow'), desc = document.querySelector('[data-desc]');
const buttons = [...document.querySelectorAll('[data-opt]')];
let opt = 'a';
const set = (o) => {
  opt = o; root.dataset.opt = o;
  root.classList.toggle('po-hide-native', ['b', 'c', 'e'].includes(o));
  buttons.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.opt === o)));
  desc.textContent = DESC[o];
};
buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.opt)));
const start = new URLSearchParams(location.search).get('opt');
set(DESC[start] ? start : 'a');

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const x = e.clientX, y = e.clientY, t = e.target;
  // straight to the reported position, in the same frame: no easing, no catching up
  cur.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  const field = !!t.closest('input, textarea, select');
  cur.classList.toggle('link', !field && !!t.closest('a, button, [role="radio"]'));
  cur.classList.toggle('dark', !!t.closest('.po-menu, .po-film'));
  cur.classList.toggle('off', field && opt !== 'd');
  if (rec) {
    const native = opt === 'a' || opt === 'd' || field;
    arrow.classList.toggle('show', native);
    arrow.style.transform = `translate3d(${x - 1}px, ${y - 1}px, 0)`;
  }
}, { passive: true });
document.documentElement.addEventListener('mouseleave', () => { cur.classList.add('off'); });
document.documentElement.addEventListener('mouseenter', () => { cur.classList.remove('off'); });
window.__po = { set };
