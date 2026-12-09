// Concept A, "One shot": the film of the story, as one continuous camera.
// Act I, the screen: from the city at night the lens finds the taxi on the corniche, a slider moves along it, a cut
// on the movement lands on its roof, and the camera pushes in until the screen's LEDs are each a dot of light.
// Act II, how it works: inside the screen the new advertisement lights row by row and the loop runs; the camera
// closes on the symbol and the same light is found in the city, where the other screens of the fleet light up one
// after another; the light travels its route.
// Act III, across the city: the camera lifts to the sky and the night turns into day over the bay, then the real
// traffic of Beirut; the parts of Who it is for each have their picture.
// s is the position in the story, in screens (see story-def.js). Every value follows the scroll; nothing waits.
import { CONCEPTS } from '../story-def.js';
const B = CONCEPTS.a.beats;

export function filmA(c, s, t, R) {
  const { film, portrait, cityCam, roofTo, portAt, routePts, routeHead, fleetPts, seg, smooth, inout, lerp, keys, clamp } = c;
  const { city, side, roof } = film.shots, bay = film.shots.bay, traffic = film.shots.traffic;
  const want = film.want;
  // the footage is fetched about four screens before it is needed, and starts playing just before it is seen
  if (s > B.step3[0]) want.bay = s > B.step4[1] - 0.6 ? 2 : 1;
  if (s > B.step4[0]) want.traffic = s > B.figures[0] - 0.6 ? 2 : 1;
  // a darker ground under the words, on the side where they stand
  film.scrimL = portrait ? 0 : 0.62; film.scrimH = portrait ? 1 : 0; film.scrim = portrait ? 0.7 : 0.62;
  roof.screen.power = 1; roof.screen.wipe = 2;

  // ---------- Act I: the screen ----------
  // 1. the city lets the taxi come into focus (a focus pull), and a slider moves along the taxi
  const cut = B.roof[0];
  if (s < cut) {
    const q = inout(seg(s, -0.05, 0.85)), k = seg(s, 0, cut);
    Object.assign(side.cam, { pivot: 0.34, at: film.sideAt, toK: 0, y: 0, x: lerp(-0.035, 0.03, inout(k)), zoom: (portrait ? 1.02 : 1.06) + (portrait ? 0.08 : 0.22) * inout(k), dolly: 0.1 * k, focus: 0.34, aperture: 0, maxR: 0 });
    if (q < 1) {
      Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.097, focus: keys(q, [[0, 0.05], [0.5, 0.95]]), aperture: keys(q, [[0, 0], [0.2, 46]]), maxR: 34 });
      Object.assign(side.cam, { focus: keys(q, [[0.5, 0.0], [1, 0.34]]), aperture: keys(q, [[0.5, 46], [1, 0]]), maxR: 30 });
      return { a: city, b: side, mix: smooth(seg(q, 0.42, 0.62)), mode: 0 };
    }
    return { a: side, mix: 0, mode: 0 };
  }
  // 2. a cut on the movement to its roof; the camera pushes in on the screen, then on into it, until each LED of
  //    the screen is a soft dot of light (the macro): the push grows faster as it goes, like a real zoom
  const face = film.faceUv;
  const macroAt = face(0.4, 0.5);
  const zMacro = portrait ? 9 : 12;
  const roofHi = portrait ? [0.5, 0.36] : [0.62, 0.3];   // the screen high in the frame, clear of the words
  const zRoof = 1.15 + (portrait ? 0.25 : 1.0);
  const w1a = B.roof[1] - 0.55, w1b = B.step1[0] + 0.3;   // the push into the pixels
  const wipe0 = B.step1[0] + 0.3, wipe1 = B.step1[0] + 0.95;
  const m3 = B.step3[0] + 0.15, cut2 = B.step3[0] + 0.55;   // the push into the symbol, and the match cut to the city
  if (s < cut2) {
    const p = seg(s, cut, w1a), m = seg(s, w1a, w1b);
    // the camera's zoom: the roof push, then the move into the LEDs (logarithmic, so it feels like one move)
    let z = lerp(1.15, zRoof, inout(p));
    let at = film.faceAt, to = roofHi, toK = 0.7 + 0.3 * inout(p);
    if (m > 0) { const e = inout(m); z = Math.exp(lerp(Math.log(zRoof), Math.log(zMacro), e)); at = [lerp(film.faceAt[0], macroAt[0], e), lerp(film.faceAt[1], macroAt[1], e)]; to = [lerp(roofHi[0], 0.56, e), lerp(roofHi[1], 0.36, e)]; toK = 1; }
    // inside the screen: a slow drift across the LEDs as the visitor reads (step 1), then a slow pull back so the
    // loop can be read (step 2)
    const d = seg(s, w1b, B.step2[0]), back = inout(seg(s, B.step2[0], B.step2[1]));
    if (s > w1b) {
      const wv = smooth(seg(s, wipe0 - 0.2, wipe0 + 0.15)) * (1 - smooth(seg(s, wipe1 - 0.2, wipe1 + 0.3)));
      at = [macroAt[0] + 0.035 * inout(d) - 0.02 * back, macroAt[1] + 0.004 * inout(d)];
      z = Math.exp(lerp(Math.log(zMacro), Math.log(portrait ? 3.2 : 4.4), back)) * (1 - 0.35 * wv);
    }
    // the lens: sharp on the screen, the street behind it goes soft as the camera comes close
    const soft = smooth(seg(s, w1a - 0.2, w1b));
    Object.assign(roof.cam, { at, to, toK, pivot: 0, x: 0, y: 0, dolly: 0.04 + 0.1 * inout(p), zoom: z, focus: 0.44, aperture: 40 * soft, maxR: 30 });
    // step 1, the advertisement comes to us: the screen goes dark for a moment, then lights row by row from the top
    if (s > wipe0 - 0.25 && s < wipe1 + 0.02) {
      roof.screen.wipe = s < wipe0 ? 2 : seg(s, wipe0, wipe1);
      roof.screen.power = s < wipe0 ? 1 - smooth(seg(s, wipe0 - 0.16, wipe0 - 0.02)) : 1;
    }
    // step 3 begins: the camera closes on the symbol of the screen and the lens lets it go soft
    if (s > m3) {
      film.forceSymbol = true;
      const k3 = seg(s, m3, cut2), e = inout(k3);
      Object.assign(roof.cam, { at: film.symbolAt, to: [0.5, 0.5], toK: 1, zoom: lerp(portrait ? 3.2 : 4.4, portrait ? 7 : 9, e), aperture: lerp(40, 60, e), maxR: lerp(30, 44, e), focus: lerp(0.44, 0.0, smooth(seg(k3, 0.4, 1))) });
    }
    return { a: roof, mix: 0, mode: 0 };
  }
  // ---------- Act II continues in the city ----------
  // 3. the match cut: the same light, now one light in the city at night; the camera pulls back to the whole city as
  //    the focus returns, and the other screens of the fleet light up one after another
  const bright0 = B.bright[0];
  const w3a = B.step4[1] - 0.35, w3b = B.step4[1] + 0.35;   // the night turns into day
  if (s < w3b) {
    const zout = inout(seg(s, cut2, B.step3[0] + 1.35));
    Object.assign(city.cam, cityCam, { at: portAt, to: [0.5, 0.5], toK: 1 - zout, dolly: 0.02 * zout, zoom: lerp(9, 1.15, zout),
      focus: lerp(0.9, 0.05, seg(s, cut2, cut2 + 0.55)), aperture: lerp(60, 0, seg(s, cut2 + 0.25, cut2 + 0.75)), maxR: 44 });
    const lit = seg(s, cut2 + 0.35, B.step3[1] - 0.1);
    const n = fleetPts.length;
    city.fleet = { k: 1, pts: fleetPts.map(([u, v], i) => { const z = smooth(clamp(lit * (n + 3) - i * 1.0)); return [u, v, z * (0.85 + 0.15 * Math.sin(t * 1.3 + i * 2.1))]; }) };
    // 4. the light travels its route through the city; the camera follows it a little
    const s4 = seg(s, B.step4[0], B.step4[1] - 0.2);
    if (s > B.step4[0] - 0.1) {
      city.route = { pts: routePts, p: s4, k: seg(s, B.step4[0] - 0.1, B.step4[0] + 0.15) };
      const head = routeHead(routePts, s4, city.img), f = 0.35 * inout(seg(s, B.step4[0], B.step4[1]));
      Object.assign(city.cam, { at: [lerp(cityCam.at[0], head[0], f), lerp(cityCam.at[1], head[1], f)], toK: 0, zoom: 1.15 + 0.2 * f });
    }
    // the camera lifts towards the sky as the night gives way to the day over the bay
    if (s > w3a) {
      const u = inout(seg(s, w3a, w3b));
      city.cam.y = -0.05 * u; city.cam.zoom += 0.08 * u; city.fleet.k = 1 - u; if (city.route) city.route.k *= 1 - u;
      if (bay) { bay.cam.zoom = 1.18; bay.focal = [0.5, 0.15]; return { a: city, b: bay, mix: smooth(seg(u, 0.25, 1)), mode: 0 }; }
    }
    return { a: city, mix: 0, mode: 0 };
  }
  // ---------- Act III: across the city ----------
  if (!bay || !traffic) return { a: city, mix: 0, mode: 0 };
  // 5. the bay by day: the camera settles from the sky down onto the coast as the visitor reads
  const fig0 = B.figures[0];
  if (s < fig0 + 0.3) {
    const u = inout(seg(s, w3b - 0.2, fig0));
    bay.cam.zoom = lerp(1.18, 1.04, u); bay.focal = [0.5, lerp(0.15, 0.62, u)];
    traffic.cam.zoom = 1.0; traffic.focal = [0.5, 0.5];
    const x = seg(s, fig0 - 0.25, fig0 + 0.3);
    return x > 0 ? { a: bay, b: traffic, mix: smooth(x), mode: 0 } : { a: bay, mix: 0, mode: 0 };
  }
  // 6. the traffic of Beirut by day: a slow push as the figures stand over it
  const who0 = B.who[0];
  traffic.cam.zoom = lerp(1.0, 1.12, inout(seg(s, fig0, who0 + 0.4))); traffic.focal = [0.5, 0.55];
  film.scrim = 0.7;
  // the figures stand over the traffic: the whole frame dims a little so they read clearly
  const dim = 1 - 0.42 * smooth(seg(s, fig0 - 0.1, fig0 + 0.3));
  if (s < who0) return { a: traffic, mix: 0, mode: 0, fade: dim };
  // 7. Who it is for: each line has its picture, and the film changes with the line the visitor is reading
  film.scrimL = portrait ? 0 : 0.7; film.scrim = 0.8;
  // Brands: the taxi on the corniche; Retailers: the traffic; Restaurants and cafes: the bay; Events: the city at
  // night; Launches and campaigns: the roof, its screen showing the symbol only (no words behind the words)
  const pick = [side, traffic, bay, city, roof][film.story?.whoRow ?? 0];
  if (pick === roof || film.whoFade?.from === roof) film.forceSymbol = true;
  const W = film.whoFade || (film.whoFade = { from: traffic, to: traffic, t: 0 });
  if (pick !== W.to) { W.from = W.to; W.to = pick; W.t = t; }
  const mix = smooth(seg(t - W.t, 0, 0.7));
  if (mix < 1) film.busyUntil = t + 0.1;
  for (const sh of [W.from, W.to]) {
    if (sh === roof) Object.assign(roof.cam, { at: film.faceAt, to: portrait ? [0.5, 0.2] : [0.78, 0.22], toK: 1, pivot: 0, x: 0, y: 0, dolly: 0.1, zoom: zRoof * 0.92, focus: 0.44, aperture: 0, maxR: 0 });
    if (sh === city) Object.assign(city.cam, cityCam, { zoom: 1.12 });
    if (sh === side) Object.assign(side.cam, { pivot: 0.34, at: film.sideAt, toK: 0, x: 0, y: 0, zoom: 1.12, dolly: 0.08, focus: 0.34, aperture: 0, maxR: 0 });
    if (sh === bay) { bay.cam.zoom = 1.04; bay.focal = [0.5, 0.62]; }
  }
  // under the list the picture stays dim, so every line reads clearly
  const fade = 0.5;
  if (W.from === W.to || mix >= 1) return { a: W.to, mix: 0, mode: 0, fade };
  return { a: W.from, b: W.to, mix, mode: 0, fade };
}
