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
};
