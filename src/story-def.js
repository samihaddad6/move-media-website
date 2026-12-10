// Version 6: where each part of the story sits on the scroll, in screens from the top of the story (one screen is
// the height of the window). Each part stays on screen for about 1.8 screens: at an ordinary pace (0.75 screens a
// second) about 2.4 seconds, of which about 2 seconds with every line fully risen and readable.
// The film (gl/film-b.js) and the page (story-b.js) use the same numbers.
//
// "The window" (concept B of the concept round, chosen by Sami on 9 December 2026): a white page, printed like a
// feature (after landonorris.com). A statement lights word by word, photographs of the screen drift past at different
// speeds, then a window the exact shape of the rooftop screen opens in the page and the screen itself shows how it
// works; the window grows to the whole frame and the camera pulls back to the taxi and out to the city at night; the
// page returns for the two faces; the window opens once more onto the traffic of Beirut for the figures; the page
// returns for a row of cards, Who it is for.
// Round 4 (10 December 2026): every passage to or from the white page is the same arc at the top of the screen, and
// slower, so it shows at an ordinary pace. To leave room for the arcs without any words being half covered, the
// statement starts at 0.6 (was 0.4), Two faces 0.4 screens later and the figures and Who it is for 0.65 later.
const BASE = {
  len: 19.4,
  beats: {
    statement: [0.6, 2.4],
    detail: [2.4, 4.7],
    step1: [4.7, 6.55],
    step2: [6.55, 8.4],
    step3: [8.7, 10.5],
    step4: [10.5, 12.3],
    faces: [12.7, 14.5],
    figures: [15.25, 17.0],
    who: [17.35, 19.4],
  },
  // Round 3: the menu and footer links land where their part is fully in, not where it starts: About when every word of
  // the statement is lit, How it works when the window is fully open in the page, Who it is for when the paper is up
  // and the cards stand at their place
  anchors: { about: 1.9, how: 5.0, who: 17.75 },
  timer: [6.7, 8.25],
  who: null,
  // the names of the parts, printed at the foot of the paper
  parts: [[0, 'About'], [4.6, 'How it works'], [12.65, 'Two faces'], [17.2, 'Who it is for']],
};

// Round 2 (10 December 2026): the photographs of "The screen, in detail." are about 20 percent bigger, and each
// caption must stay readable for about two seconds at an ordinary pace (0.75 screens a second). On a laptop the
// photographs travel in two lanes, one each side of the title, so that part is 0.3 screens longer; on a phone they
// travel one after another under the title, so it is 1.4 screens longer there. Everything after it moves along.
export const PHONE_STORY = typeof innerWidth !== 'undefined' && innerWidth / innerHeight < 0.8;
function build(base, longer) {
  const end = base.beats.detail[1], mv = (x) => (x >= end - 0.11 ? +(x + longer).toFixed(3) : x);
  const beats = {};
  for (const [k, [a, b]] of Object.entries(base.beats)) beats[k] = k === 'detail' ? [a, b + longer] : [mv(a), mv(b)];
  const anchors = {};
  for (const [k, v] of Object.entries(base.anchors)) anchors[k] = mv(v);
  return { ...base, len: +(base.len + longer).toFixed(3), beats, anchors, timer: base.timer.map(mv), parts: base.parts.map(([k, n]) => [mv(k), n]) };
}

export const CONCEPTS = { b: build(BASE, PHONE_STORY ? 1.4 : 0.3) };

// the window in the page, the shape of the rooftop screen (384 by 68 LEDs, the same proportion as the screen in the
// photograph), in px of the window of the browser
export function screenWindow() {
  const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
  const w = phone ? W * 0.9 : Math.min(W * 0.86, 1280), h = w / 5.65;
  const cy = H * 0.36;
  return { x: (W - w) / 2, y: cy - h / 2, w, h, cx: W / 2, cy };
}
