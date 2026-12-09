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
export const CONCEPTS = {
  b: {
    len: 18.5,
    beats: {
      statement: [0.4, 2.4],
      detail: [2.4, 4.7],
      step1: [4.7, 6.55],
      step2: [6.55, 8.15],
      step3: [8.45, 10.25],
      step4: [10.25, 12.05],
      faces: [12.05, 13.85],
      figures: [14.35, 16.1],
      who: [16.45, 18.5],
    },
    anchors: { about: 0.4, how: 4.7, who: 16.45 },
    timer: [6.7, 8.0],
    who: null,
    // the names of the parts, printed at the foot of the paper
    parts: [[0, 'About'], [4.6, 'How it works'], [12.0, 'Two faces'], [16.3, 'Who it is for']],
  },
};

// the window in the page, the shape of the rooftop screen (384 by 68 LEDs, the same proportion as the screen in the
// photograph), in px of the window of the browser
export function screenWindow() {
  const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
  const w = phone ? W * 0.9 : Math.min(W * 0.86, 1280), h = w / 5.65;
  const cy = H * 0.36;
  return { x: (W - w) / 2, y: cy - h / 2, w, h, cx: W / 2, cy };
}
