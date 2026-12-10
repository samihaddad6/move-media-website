// "The window": the film seen through the window in the page (story-b.js draws the paper and the window).
// While the window is the shape of the rooftop screen, the camera frames the screen of the taxi so that it fills the
// window exactly: the page shows the screen itself. The new advertisement lights row by row, the loop runs; then the
// page opens around the window in an arc from the top (round 4) while the camera pulls back to the roof of the taxi, closes on the symbol, and the
// same light is found in the city at night, where the fleet lights up; the light travels its route. Later the window
// opens once more, onto the traffic of Beirut by day, for the figures.
// s is the position in the story, in screens (see story-def.js).
import { CONCEPTS, screenWindow } from '../story-def.js';
import { paperAt } from '../story-b.js';
const D = CONCEPTS.b, B = D.beats;

export function filmB(c, s, t, R) {
  const { film, portrait, cityCam, roofTo, portAt, routePts, routeHead, fleetPts, seg, smooth, inout, lerp, clamp } = c;
  const { city, roof } = film.shots, traffic = film.shots.traffic;
  roof.screen.power = 1; roof.screen.wipe = 2;
  film.scrim = 0; film.scrimL = 0;
  // the traffic is fetched while the visitor reads the two faces, and plays from just before the window opens
  if (s > B.step4[0]) film.want.traffic = s > B.figures[0] - 0.9 && s < B.who[0] + 0.25 ? 2 : 1;
  // under the paper: the city as the opening left it (the paper rises over it), then nothing to draw
  if (s < B.step1[0] - 0.4) {
    if (s > B.statement[0]) return { ...R, on: false };
    Object.assign(city.cam, cityCam, { dolly: 0.13, zoom: 1.1 });
    return R;
  }
  // the traffic of Beirut, first through the window, then the whole frame, dimmed under the figures
  if (s > B.figures[0] - 0.75) {
    if (s > B.who[0] + 0.2 || !traffic) return { ...R, on: false };
    const P = paperAt(D, s), big = P.win ? P.win.big : 1;
    traffic.focal = [0.5, 0.55];
    traffic.cam.zoom = lerp(1.18, 1.04, inout(big)) + 0.06 * seg(s, B.figures[0], B.who[0]);
    film.scrim = 0.35 * big;
    return { a: traffic, mix: 0, mode: 0, fade: 1 - 0.46 * smooth(big) };
  }
  if (s > B.faces[0] + 0.3) return { ...R, on: false };
  // the screen of the taxi, framed to fill the window: its panel, in picture coordinates
  const g = film.rgeo, face = film.faceUv, [[x0], [x1]] = g.face;
  const pw = (x1 - x0) * 0.84;
  const ia = roof.img[0] / roof.img[1], va = innerWidth / innerHeight, fit = va > ia ? [1, ia / va] : [va / ia, 1];
  const win = screenWindow();
  const zWin = (win.w / innerWidth) * fit[0] / pw;
  const panelAt = face(0.5, 0.49), winTo = [0.5, win.cy / innerHeight];
  const m3 = B.step3[0] - 0.55, pull = B.step3[0] + 0.25, sym = B.step3[0] + 0.75, cut = B.step3[0] + 1.05;
  if (s < cut) {
    let z = zWin, at = panelAt, to = winTo;
    // step 1: the screen is dark as the window opens, then the new advertisement lights row by row
    const w0 = B.step1[0] + 0.15, w1 = B.step1[0] + 0.85;
    if (s < w1 + 0.02) roof.screen.wipe = s < w0 ? 0 : seg(s, w0, w1);
    // a slow drift as the visitor reads, so the scroll always moves something in the window
    z *= 1 + 0.04 * seg(s, B.step1[0], B.step2[1]);
    // step 3: the window grows to the whole frame and the camera pulls back to the roof of the taxi
    if (s > m3) {
      const e = inout(seg(s, m3, pull));
      z = Math.exp(lerp(Math.log(z), Math.log(1.15 + (portrait ? 0.25 : 0.7)), e));
      at = [lerp(panelAt[0], film.faceAt[0], e), lerp(panelAt[1], film.faceAt[1], e)];
      to = [lerp(winTo[0], roofTo[0], e), lerp(winTo[1], roofTo[1], e)];
    }
    Object.assign(roof.cam, { at, to, toK: 1, pivot: 0, x: 0, y: 0, dolly: 0.06, zoom: z, focus: 0.44, aperture: 0, maxR: 30 });
    // then it closes on the symbol and the lens lets it go soft, for the match cut
    if (s > sym) {
      film.forceSymbol = true;
      const k = seg(s, sym, cut), e = inout(k);
      Object.assign(roof.cam, { at: film.symbolAt, to: [0.5, 0.5], zoom: lerp(1.15 + (portrait ? 0.25 : 0.7), portrait ? 7 : 9, e), aperture: lerp(0, 60, e), maxR: 44, focus: lerp(0.44, 0, smooth(seg(k, 0.4, 1))) });
    }
    film.scrim = 0.5 * smooth(seg(s, m3, pull));
    return { a: roof, mix: 0, mode: 0 };
  }
  // the same light in the city: the camera pulls back as the focus returns; the fleet lights up; the route
  film.scrim = 0.62; film.scrimL = portrait ? 0 : 0.62; film.scrimH = portrait ? 1 : 0;
  const zout = inout(seg(s, cut, cut + 0.7));
  Object.assign(city.cam, cityCam, { at: portAt, to: [0.5, 0.5], toK: 1 - zout, dolly: 0.02 * zout, zoom: lerp(9, 1.15, zout),
    focus: lerp(0.9, 0.05, seg(s, cut, cut + 0.5)), aperture: lerp(60, 0, seg(s, cut + 0.2, cut + 0.65)), maxR: 44 });
  const lit = seg(s, cut + 0.3, B.step3[1]), n = fleetPts.length;
  city.fleet = { k: 1, pts: fleetPts.map(([u, v], i) => [u, v, smooth(clamp(lit * (n + 3) - i)) * (0.85 + 0.15 * Math.sin(t * 1.3 + i * 2.1))]) };
  if (s > B.step4[0] - 0.1) {
    const s4 = seg(s, B.step4[0], B.step4[1] - 0.2);
    city.route = { pts: routePts, p: s4, k: seg(s, B.step4[0] - 0.1, B.step4[0] + 0.15) };
    const head = routeHead(routePts, s4, city.img), f = 0.35 * inout(seg(s, B.step4[0], B.step4[1]));
    Object.assign(city.cam, { at: [lerp(cityCam.at[0], head[0], f), lerp(cityCam.at[1], head[1], f)], toK: 0, zoom: 1.15 + 0.2 * f });
  }
  return { a: city, mix: 0, mode: 0 };
}
