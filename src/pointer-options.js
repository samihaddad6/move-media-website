// Round 4 (10 December 2026): the study page of the five new pointer ideas (pointer-lab.js). It changes the pointer on
// this page only; the website keeps the usual pointer unless its address asks for an idea (?pointer=1 to 5).
import { startPointer } from './pointer-lab.js';

const DESC = {
  1: 'A tiny rooftop screen rides with the pointer. A small point marks the exact tip; beside it, a black screen shows the Move Media symbol, and over anything that can be clicked it runs the name of what you point at in lit orange pixels, like the screens on the taxis.',
  2: 'A disc that turns what lies beneath it to its negative, the "Screen on" effect you liked, everywhere: white words on black on the white page, black on white over the dark parts. It opens wide over anything that can be clicked, and over photographs and the film it becomes a fine ring, so pictures are never turned to their negative.',
  3: 'After the iPad pointer: a soft round point that, near anything that can be clicked, lets go of the exact position and settles around the link as a rounded frame lit in orange, leaning slightly towards the mouse.',
  4: 'The site is a film, so the pointer is a camera’s focus frame: four fine corners around a point. Over anything that can be clicked the frame locks onto it; over photographs and the film it opens wider, like a lens finding focus.',
  5: 'A fine point that opens, over anything that can be clicked, into a round label saying what a click will do: Menu, Close, Send, or the name of the section. Ink on the white page, white over the film and the menu.',
};
const opt = Math.min(5, Math.max(1, +new URLSearchParams(location.search).get('opt') || 1));
const buttons = [...document.querySelectorAll('.po-switch [data-opt]')];
buttons.forEach((b) => {
  b.setAttribute('aria-pressed', String(+b.dataset.opt === opt));
  b.addEventListener('click', () => { location.search = `?opt=${b.dataset.opt}`; });
});
document.querySelector('[data-desc]').textContent = DESC[opt];
document.querySelector('[data-try]').href = `./?pointer=${opt}`;
const zone = (t) => (t.closest('[data-surface]')?.dataset.surface) || 'light';
window.__po = startPointer(opt, (t) => (t.closest('video, img, picture') ? 'media' : zone(t)));
