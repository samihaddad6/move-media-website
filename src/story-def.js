// Version 6: where each part of the story sits on the scroll, in screens from the top of the story (one screen is
// the height of the window). Each beat stays on screen for about 1.85 screens: at an ordinary pace (0.75 screens
// a second) that is about 2.5 seconds, of which about 2 seconds with every line fully risen and readable.
// The film director of each concept (gl/film-*.js) uses the same numbers.
export const CONCEPTS = {
  // Concept A, "One shot": the camera never stops, from the taxi into the pixels of its screen, out into the city
  // at night, and on into the day. Three acts: the screen, how it works, across the city.
  a: {
    len: 17.4,
    beats: {
      about: [0.12, 2.0],
      roof: [2.0, 3.85],
      step1: [3.85, 5.7],
      step2: [5.7, 7.55],
      step3: [7.55, 9.4],
      step4: [9.4, 11.25],
      bright: [11.25, 13.1],
      figures: [13.1, 14.95],
      who: [14.95, 17.4],
    },
    anchors: { about: 0.12, how: 3.85, who: 14.95 },
    timer: [5.85, 7.45],
    who: [15.3, 17.1],
  },
  // Concept B, "The window": a white page, like a printed feature (after landonorris.com). A statement lights word by
  // word, photographs of the screen drift past at different speeds, then a window the exact shape of the rooftop
  // screen opens in the page and the screen itself shows how it works; the window grows to the whole screen and the
  // camera pulls back to the taxi and out to the city at night; the page returns for the two faces, the figures and
  // a row of cards for Who it is for.
  b: {
    len: 17.9,
    beats: {
      statement: [0.4, 2.4],
      detail: [2.4, 4.85],
      step1: [4.85, 6.7],
      step2: [6.7, 8.3],
      step3: [8.6, 10.4],
      step4: [10.4, 12.25],
      faces: [12.25, 14.1],
      figures: [14.1, 15.8],
      who: [15.8, 17.9],
    },
    anchors: { about: 0.4, how: 4.85, who: 15.8 },
    timer: [6.85, 8.2],
    who: null,
  },
};

// Concept B: the window in the page, the shape of the rooftop screen (384 by 68 LEDs, the same proportion as the
// screen in the photograph), in px of the window of the browser
export function screenWindow() {
  const W = innerWidth, H = innerHeight, phone = W / H < 0.8;
  const w = phone ? W * 0.9 : Math.min(W * 0.86, 1280), h = w / 5.65;
  const cy = H * (phone ? 0.36 : 0.36);
  return { x: (W - w) / 2, y: cy - h / 2, w, h, cx: W / 2, cy };
}
