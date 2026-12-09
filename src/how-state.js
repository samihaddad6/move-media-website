// Shared between the scroll scenes (motion.js) and the film director (gl/site.js): which step of How it works
// is showing (-1 before the first), and the version 5 direction of the concept round (a, b or c).
export const howState = { step: -1 };
export const DIR = document.documentElement.dataset.dir || 'a';
