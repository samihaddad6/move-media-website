// Move Media v4 concept engine: one shared WebGL2 canvas.
// Real photographs are moved by a camera through their own depth map (a slider, a crane, a push-in),
// focus is a real depth of field, the rooftop screen is lit live from the master logo files,
// and chapters are joined by film edits (focus pull, dissolve through black, match cut).

const VS = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const COMMON = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
vec3 lin(vec3 c){ return pow(max(c, 0.0), vec3(2.2)); }
vec3 srgb(vec3 c){ return pow(max(c, 0.0), vec3(1.0/2.2)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;

// 2. The camera: a real camera moving a little through the picture's depth (parallax, never a cut-out).
const FS_PHOTO = COMMON + `
uniform sampler2D uColor, uDepth;
uniform vec2 uView, uImg;    // viewport and image aspect inputs (px)
uniform vec2 uFocal;         // point of the picture that stays in view when cropping (0..1)
uniform float uZoom;         // base zoom, >= 1
uniform vec2 uZoomAt;        // image uv the zoom is centred on
uniform vec2 uZoomTo;        // where that point lands (image uv of the unzoomed frame)
uniform vec3 uCam;           // x, y shift per unit depth, dolly per unit depth
uniform float uPivot;        // depth that does not move
uniform float uSteps;
// the live screen (when uScreen = 1)
uniform float uScreen;
uniform sampler2D uLed;
uniform mat3 uHinv;          // image uv -> face uv (0..1 across the housing face)
uniform vec4 uPanel;         // panel rect inside the face
uniform vec2 uLedRes, uLedPad;
uniform float uPower, uReflAxis, uReflK, uReflEnd, uHblur, uDots;
uniform vec3 uAvg;
uniform vec4 uSpill;
uniform float uWipe;         // 0..1: how far down the face the rows are lit
uniform vec2 uRoute[8];      // a taxi's route through the city (image uv)
uniform float uRouteN, uRouteP, uRouteK;
// version 6: the fleet, other lit screens seen from far above as small warm lights in the city (z: how lit, 0 to 1)
uniform vec3 uFleet[24];
uniform float uFleetN, uFleetK;
// the opening's words: standing in the sea, behind the city (uWordsK = 0 when off)
uniform sampler2D uWords, uFront;
uniform float uWordsK, uWordsDrop, uWater;
vec2 faceUv(vec2 uv){ vec3 q = uHinv * vec3(uv, 1.0); return q.xy / q.z; }
vec2 panelUv(vec2 f){ return (f - uPanel.xy) / uPanel.zw; }
vec2 texUv(vec2 pu){ return (pu + uLedPad) / (1.0 + 2.0 * uLedPad); }
vec3 ledAt(vec2 pu, float lod){ return lin(textureLod(uLed, texUv(pu), lod).rgb); }
float inPanel(vec2 pu){
  vec2 e = 0.6 / uLedRes;
  vec2 a = smoothstep(vec2(0.0), e, pu) * (1.0 - smoothstep(1.0 - e, vec2(1.0), pu));
  return a.x * a.y;
}
vec3 emission(vec2 uv){
  vec2 pu0 = panelUv(faceUv(uv));
  // how many LEDs fall in one pixel of the screen: dots show only when each LED is large enough to see
  float per = length(fwidth(pu0 * uLedRes));
  float dots = uDots * (1.0 - smoothstep(0.2, 0.36, per));
  vec3 E = vec3(0.0);
  float taps = uHblur > 0.0 ? 7.0 : 1.0;
  for (float i = 0.0; i < 7.0; i++) {
    if (i >= taps) break;
    vec2 uvi = uv + vec2((i - (taps - 1.0) * 0.5) / max(taps - 1.0, 1.0) * uHblur, 0.0);
    vec2 pu = panelUv(faceUv(uvi));
    vec2 cellId = floor(pu * uLedRes);
    vec2 cell = pu * uLedRes - cellId - 0.5;
    // each LED is one colour (its own pixel of the advertisement); far away, the colours blend
    vec3 cSharp = ledAt((cellId + 0.5) / uLedRes, 0.0);
    vec3 cSoft = ledAt(pu, 0.0);
    vec3 c = mix(cSoft, cSharp, dots);
    float d = exp(-dot(cell, cell) / (2.0 * 0.24 * 0.24));
    // normalised so the dots keep the same brightness on average; hotter at the core of each LED
    float shape = mix(1.0, d * 2.2, dots);
    vec3 hot = c * 0.92 + 0.08 * step(0.03, max(c.r, max(c.g, c.b)));
    float row = (cellId.y + 0.5) / uLedRes.y;
    float lit = 1.0 - smoothstep(uWipe * 1.04 - 0.02, uWipe * 1.04, row);
    E += hot * shape * inPanel(pu) * lit;
    // an LED that is off is still a faint dark-grey dot, as on a real screen seen close
    E += vec3(0.010, 0.010, 0.011) * d * 2.2 * dots * inPanel(pu) * (1.0 - lit) / max(uPower, 0.25);
  }
  E /= taps;
  vec2 pu = pu0;
  vec3 H1 = ledAt(pu, 3.4), H2 = ledAt(pu, 5.6);
  float litAll = clamp(uWipe, 0.0, 1.0);
  vec3 L = (E * 1.05 + (H1 * 0.16 + H2 * 0.05) * litAll) * uPower;
  if (uv.y > uReflAxis && uv.y < uReflEnd) {
    vec2 m = vec2(uv.x, 2.0 * uReflAxis - uv.y);
    vec2 pm = panelUv(faceUv(m));
    vec3 R = ledAt(pm, 2.2) * inPanel(pm) + ledAt(pm, 4.2) * 0.3;
    L += R * uReflK * exp(-(uv.y - uReflAxis) * 26.0) * uPower * 0.75;
  }
  vec2 dd = (uv - uSpill.xy) / uSpill.zw;
  L += exp(-0.5 * dot(dd, dd)) * uAvg * 0.18 * uPower;
  return L;
}
// the route: a thin line drawn behind a small warm light, like a car's lights seen from far above
vec3 route(vec2 uv, vec3 col){
  float pxPerImg = 1.0 / max(fwidth(uv.x) * uImg.x, 1e-4);   // screen px per image px
  vec2 P = uv * uImg;
  float total = 0.0;
  for (int i = 0; i < 7; i++) { if (float(i) >= uRouteN - 1.0) break; total += length((uRoute[i + 1] - uRoute[i]) * uImg); }
  float want = total * uRouteP, run = 0.0, d = 1e9, s = 0.0; vec2 head = uRoute[0] * uImg;
  for (int i = 0; i < 7; i++) {
    if (float(i) >= uRouteN - 1.0) break;
    vec2 a = uRoute[i] * uImg, b = uRoute[i + 1] * uImg; float L = length(b - a);
    if (run >= want) break;
    float lim = clamp((want - run) / max(L, 1e-4), 0.0, 1.0);
    vec2 ab = b - a; float h = clamp(dot(P - a, ab) / max(dot(ab, ab), 1e-4), 0.0, lim);
    float dd = length(P - a - ab * h);
    if (dd < d) { d = dd; s = run + L * h; }
    head = a + ab * lim; run += L;
  }
  // the trail is the light of a lit screen: a warm orange line a few pixels wide, brightest near the taxi
  float dpx = d * pxPerImg;
  float trail = mix(0.6, 1.0, smoothstep(want - total * 0.4, want, s));
  float core = (1.0 - smoothstep(1.6, 3.2, dpx)) * trail * uRouteK;
  float edge = exp(-dpx * dpx / 90.0) * 0.22 * trail * uRouteK;
  vec3 warm = vec3(1.0, 0.52, 0.22);
  vec3 c = mix(col, warm, edge);
  c = mix(c, mix(warm, vec3(1.0, 0.86, 0.72), 0.35), core * 0.95);
  float r = length(P - head) * pxPerImg;
  vec3 L = lin(c) + lin(vec3(1.0, 0.76, 0.6)) * (exp(-r * r / 24.0) * 2.2 + exp(-r * r / 320.0) * 0.22) * uRouteK;
  return srgb(L);
}
vec3 fleet(vec2 uv, vec3 col){
  float pxPerImg = 1.0 / max(fwidth(uv.x) * uImg.x, 1e-4);
  vec2 P = uv * uImg;
  vec3 L = lin(col), warm = lin(vec3(1.0, 0.72, 0.52));
  for (int i = 0; i < 24; i++) {
    if (float(i) >= uFleetN) break;
    float z = uFleet[i].z * uFleetK;
    if (z < 0.002) continue;
    float r = length(P - uFleet[i].xy * uImg) * pxPerImg;
    L += warm * (exp(-r * r / 4.0) * 2.0 + exp(-r * r / 40.0) * 0.12) * z;
  }
  return srgb(L);
}
vec2 cover(vec2 s){
  float va = uView.x / uView.y, ia = uImg.x / uImg.y;
  vec2 sc = va > ia ? vec2(1.0, ia / va) : vec2(va / ia, 1.0);
  vec2 off = (1.0 - sc) * uFocal;
  return off + s * sc;
}
vec2 project(vec2 out_, float l){
  float S = 1.0 + uCam.z * (l - uPivot);
  vec2 O = uCam.xy * (l - uPivot) * vec2(1.0, uImg.x / uImg.y);
  return uZoomAt + (out_ - uZoomAt - O) / S;
}
void main(){
  vec2 base = cover(vec2(vUv.x, 1.0 - vUv.y));
  vec2 out_ = uZoomAt + (base - uZoomTo) / uZoom;
  // march from the nearest layer to the farthest, stop where the picture's surface is met
  float n = uSteps, prevL = 1.0;
  vec2 uv = project(out_, 0.0);
  float hitL = 0.0;
  for (float i = 0.0; i <= 48.0; i++) {
    if (i > n) break;
    float l = 1.0 - i / n;
    vec2 c = project(out_, l);
    float d = texture(uDepth, c).r;
    if (d >= l) {
      // refine between the previous layer and this one
      float a = l, b = prevL;
      for (int k = 0; k < 5; k++) {
        float m = 0.5 * (a + b);
        vec2 cm = project(out_, m);
        if (texture(uDepth, cm).r >= m) a = m; else b = m;
      }
      hitL = a; uv = project(out_, a); break;
    }
    prevL = l;
  }
  uv = clamp(uv, vec2(0.0005), vec2(0.9995));
  vec3 col = texture(uColor, uv, -0.6).rgb;
  if (uScreen > 0.5 && uPower > 0.001) col = srgb(lin(col) + emission(uv));
  if (uFleetK > 0.001) col = fleet(uv, col);
  if (uRouteK > 0.001) col = route(uv, col);
  if (uWordsK > 0.001) {
    // the words stand in the sea: the water is behind them, the city in front of them, and below the waterline
    // they are under the surface (so they rise out of the sea and sink back into it). Everything is read at the
    // depth of the far water, where the words are, so the edges stay clean (the stepped depth ray made them ragged)
    vec2 far_ = project(out_, 0.0), wuv = far_ - vec2(0.0, uWordsDrop);
    float city = texture(uFront, far_).r;
    float w = texture(uWords, wuv).r * step(0.0, wuv.y) * step(wuv.y, 1.0);
    // the letters meet the surface softly, not with a cut
    float above = smoothstep(uWater + 0.0015, uWater - 0.0035, far_.y);
    float a = w * above * (1.0 - city) * uWordsK;
    // a little darker and hazier close to the water, as far things are
    float shade = mix(0.74, 1.0, smoothstep(uWater, uWater - 0.14, far_.y));
    vec3 ink = vec3(0.97, 0.96, 0.95) * shade;
    // their reflection on the water below them: faint, soft and broken by the small waves
    float below = far_.y - uWater;
    if (below > 0.0 && below < 0.04) {
      float wave = sin(far_.y * 1400.0 + sin(far_.x * 37.0) * 2.0) * 0.0016;
      vec2 r = vec2(far_.x + wave, uWater - below * 1.15) - vec2(0.0, uWordsDrop);
      float rw = texture(uWords, r, 2.2).r * step(0.0, r.y) * step(r.y, 1.0);
      float ra = rw * (1.0 - city) * uWordsK * 0.17 * smoothstep(0.04, 0.0, below);
      col = mix(col, ink * 0.62, ra);
    }
    col = mix(col, ink, a);
  }
  o = vec4(col, texture(uDepth, uv).r);
}`;

// 3. The lens: depth of field gathered from the scene, with round highlights like a real aperture.
const FS_DOF = COMMON + `
uniform sampler2D uSrc;
uniform vec2 uRes;
uniform float uFocus, uAperture, uMaxR, uFlat;   // uFlat: same blur everywhere (for film)
void main(){
  vec4 c0 = texture(uSrc, vUv);
  float coc0 = uFlat > 0.0 ? uFlat : min(abs(c0.a - uFocus) * uAperture, uMaxR);
  float R = uFlat > 0.0 ? uFlat : uMaxR;
  if (R < 0.6) { o = vec4(c0.rgb, 1.0); return; }

  const float GA = 2.39996323;
  float N = R > 24.0 ? 40.0 : R > 12.0 ? 28.0 : 18.0;
  // each tap reads a pre-blurred level as wide as the gap between taps, so circles are smooth, never dotted
  // (pre-blurred levels are only refreshed for wide circles, so only wide circles read them)
  float lod = R > 4.0 ? max(0.0, log2(R * sqrt(3.1416 / N)) + 0.55) : 0.0;
  // the centre is read from the same softened level, or every light would keep a sharp point in its circle
  float cw = clamp(1.0 - coc0 / 3.0, 0.0, 1.0);
  vec3 cc = mix(lin(textureLod(uSrc, vUv, min(lod, log2(max(coc0, 1.0)))).rgb), lin(c0.rgb), lod > 0.0 ? cw : 1.0);
  vec3 acc = cc * 0.5; float wsum = 0.5;
  for (float i = 1.0; i <= 40.0; i++) {
    if (i > N) break;
    float r = sqrt((i - 0.5) / N) * R;
    float a = i * GA;
    vec2 off = vec2(cos(a), sin(a)) * r / uRes;
    vec4 s = textureLod(uSrc, vUv + off, lod);
    float coc = uFlat > 0.0 ? uFlat : min(abs(s.a - uFocus) * uAperture, uMaxR);
    float w = clamp(coc - r + 1.0, 0.0, 1.0);
    // a tap behind the focus plane cannot bleed over a sharp tap in front of it
    w *= uFlat > 0.0 ? 1.0 : mix(1.0, clamp(coc0 - r + 1.0, 0.0, 1.0), step(s.a, c0.a));
    vec3 l = lin(s.rgb);
    float hl = 1.0 + 1.6 * smoothstep(0.55, 0.95, max(l.r, max(l.g, l.b)));
    acc += l * w * hl; wsum += w * hl;
  }
  o = vec4(srgb(acc / wsum), 1.0 - clamp((coc0 - 0.5) / 2.5, 0.0, 1.0));
}`;

// 4. Film: a video frame, cover-fitted, with a slow push-in.
const FS_VIDEO = COMMON + `
uniform sampler2D uTex; uniform vec2 uView, uImg, uFocal; uniform float uZoom; uniform float uDepthConst;
void main(){
  float va = uView.x / uView.y, ia = uImg.x / uImg.y;
  vec2 sc = va > ia ? vec2(1.0, ia / va) : vec2(va / ia, 1.0);
  vec2 uv = (1.0 - sc) * uFocal + vUv * sc;
  uv = uFocal + (uv - uFocal) / uZoom;
  o = vec4(texture(uTex, vec2(uv.x, 1.0 - uv.y)).rgb, uDepthConst);
}`;

// 5. The edit: two shots, how they are joined, and the grain of the film over everything.
const FS_COMP = COMMON + `
uniform sampler2D uA, uB;
uniform float uMix, uMode, uFade, uTime, uGrain, uSharpen, uScrimB, uScrimT, uScrimH, uScrimL;
uniform vec2 uRes;
// hero option D: a black frame with a word cut out of it, scaled about a point of the word (uKnockK = 0 when off)
uniform sampler2D uKnock; uniform float uKnockK; uniform vec3 uKnockT;
// the opening lab (16 December 2026, ?lab only): 1 a drawn layer over the city, 2 the city switches on, 3 LED dots
uniform sampler2D uOver; uniform float uLabM, uLabP, uLabH, uLabCell; uniform vec2 uLabPort;
// the picture under a point of the screen (top down), with the same graduated filters as the frame
vec3 under(vec2 cu){
  vec2 cv = vec2(cu.x, 1.0 - cu.y);
  float sgb = pow(smoothstep(0.58 + 0.3 * uScrimH, 0.0, cv.y), 1.25), stp = smoothstep(0.80, 1.0, cv.y), slf = pow(smoothstep(0.62, 0.0, cv.x), 1.2);
  return srgb(lin(texture(uA, cv).rgb * uFade) * (1.0 - uScrimB * sgb) * (1.0 - uScrimT * stp) * (1.0 - uScrimL * slf));
}
vec2 hash2(vec2 v){ return vec2(hash(v), hash(v + 19.19)); }
// one scale opening: it grows from its middle in the colour of the picture under it, the picture comes in, and the
// joints close (rel: 0 at the middle of the scale, 1 at its edge; L: how far this scale is, 0 to 1)
vec3 scale(vec3 c, vec3 fl, float rel, float L, float aa, float shade){
  float k = 0.9 * (1.0 - pow(1.0 - clamp(L / 0.6, 0.0, 1.0), 3.0));
  float cl = clamp((L - 0.6) / 0.3, 0.0, 1.0); k += 0.4 * cl * cl * (3.0 - 2.0 * cl);
  float inside = smoothstep(k + aa, k - aa, rel);
  float m = smoothstep(0.4, 0.8, L);
  return mix(vec3(0.043, 0.043, 0.047), mix(fl * shade, c, m), inside);
}
vec3 sharp(sampler2D t, vec2 uv){
  vec2 e = 1.0 / uRes;
  vec4 c4 = texture(t, uv); vec3 c = c4.rgb;
  vec3 n = texture(t, uv + vec2(e.x, 0.0)).rgb + texture(t, uv - vec2(e.x, 0.0)).rgb + texture(t, uv + vec2(0.0, e.y)).rgb + texture(t, uv - vec2(0.0, e.y)).rgb;
  return clamp(c + (c - n * 0.25) * uSharpen * c4.a, 0.0, 1.0);
}
void main(){
  vec3 a = sharp(uA, vUv), b = sharp(uB, vUv), c;
  if (uMode < 0.5) c = mix(a, b, uMix);                                    // cross-dissolve
  else if (uMode < 1.5) {                                                   // through black
    float ka = clamp(1.0 - uMix * 2.0, 0.0, 1.0), kb = clamp(uMix * 2.0 - 1.0, 0.0, 1.0);
    c = srgb(lin(a) * ka * ka + lin(b) * kb * kb);
  } else c = uMix < 0.5 ? a : b;                                            // a cut
  c *= uFade;
  // a darker ground under the type, like a graduated filter on the lens (fixed to the frame, not the page)
  float gb = pow(smoothstep(0.58 + 0.3 * uScrimH, 0.0, vUv.y), 1.25);
  float tp = smoothstep(0.80, 1.0, vUv.y);
  float lf = pow(smoothstep(0.62, 0.0, vUv.x), 1.2);
  c = srgb(lin(c) * (1.0 - uScrimB * gb) * (1.0 - uScrimT * tp) * (1.0 - uScrimL * lf));
  if (uLabM > 0.5) {
    vec2 sc = vec2(vUv.x, 1.0 - vUv.y);
    if (uLabM < 1.5) { vec4 ov = texture(uOver, sc); c = mix(c, ov.rgb, ov.a); }
    else if (uLabM < 2.5) {
      // every light of the city off, then on, in one wave from the port, block by block; the dusk comes up behind
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      float below = smoothstep(uLabH - 0.01, uLabH + 0.02, sc.y);
      float lightM = smoothstep(0.16, 0.48, lum) * below;
      vec2 d = (sc - uLabPort) * vec2(uRes.x / uRes.y, 1.0);
      float w = clamp(length(d) / 1.5, 0.0, 1.0) * 0.82 + hash(floor(sc * uRes / 9.0)) * 0.18;
      float lit = smoothstep(w, w + 0.02, uLabP * 1.6 - 0.02);
      float amb = smoothstep(0.5, 1.0, uLabP); amb = amb * amb * (3.0 - 2.0 * amb);
      float sky = smoothstep(0.3, 1.0, uLabP); sky = sky * sky * (3.0 - 2.0 * sky);
      float k = max(lightM * lit, mix(sky, amb, below));
      c = srgb(lin(c) * mix(0.012, 1.0, k));
    } else if (uLabM < 3.5) {
      // the city as an LED screen shows it: round dots the colour of the picture under them, growing until they
      // touch, and then the sharp picture
      vec2 px = sc * uRes; float cell = uLabCell;
      vec2 ctr = (floor(px / cell) + 0.5) * cell, cu = ctr / uRes;
      vec2 cv = vec2(cu.x, 1.0 - cu.y);
      float sgb = pow(smoothstep(0.58 + 0.3 * uScrimH, 0.0, cv.y), 1.25), stp = smoothstep(0.80, 1.0, cv.y), slf = pow(smoothstep(0.62, 0.0, cv.x), 1.2);
      vec3 dc = srgb(lin(texture(uA, cv).rgb * uFade) * (1.0 - uScrimB * sgb) * (1.0 - uScrimT * stp) * (1.0 - uScrimL * slf));
      float dd = clamp(length((cu - 0.5) * vec2(uRes.x / uRes.y, 1.0)) / 0.95, 0.0, 1.0);
      float pl = clamp(uLabP * 1.5 - dd * 0.5, 0.0, 1.0);
      float r = cell * 0.76 * (1.0 - pow(1.0 - pl, 3.0));
      float dt = smoothstep(r + 0.9, r - 0.9, length(px - ctr));
      float m = smoothstep(0.5, 0.74, r / cell);
      c = mix(mix(vec3(0.043, 0.043, 0.047), dc, dt), c, m);
    } else if (uLabM < 4.5) {
      // E1, hexagon scales, opening from the middle of the screen outwards
      vec2 px = sc * uRes / uLabCell, s3 = vec2(1.0, 1.7320508);
      vec4 hc = floor(vec4(px, px - vec2(0.5, 1.0)) / s3.xyxy) + 0.5;
      vec4 hh = vec4(px - hc.xy * s3, px - (hc.zw + 0.5) * s3);
      vec4 h = dot(hh.xy, hh.xy) < dot(hh.zw, hh.zw) ? vec4(hh.xy, hc.xy) : vec4(hh.zw, hc.zw + 0.5);
      vec2 ctr = h.zw * s3 * uLabCell, cu = ctr / uRes;
      vec2 q = abs(h.xy); float rel = max(dot(q, s3 * 0.5), q.x) / 0.5;
      float dd = clamp(length((cu - 0.5) * vec2(uRes.x / uRes.y, 1.0)) / 0.95, 0.0, 1.0);
      float L = clamp((uLabP + 0.04 - dd * 0.36 - hash(h.zw) * 0.08) / 0.5, 0.0, 1.0);
      c = scale(c, under(cu), rel, L, 1.4 / uLabCell, 1.06 - 0.12 * (h.y + 0.5));
    } else {
      // E2, scales like a crocodile's: irregular, set by chance, opening from the sea line up into the sky and down over the city
      vec2 px = sc * uRes / uLabCell, ip = floor(px), fp = fract(px);
      float d1 = 9.0, d2 = 9.0; vec2 best = vec2(0.0), bo = vec2(0.0);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j)), o = g + 0.12 + 0.76 * hash2(ip + g) - fp;
        float d = dot(o, o);
        if (d < d1) { d2 = d1; d1 = d; best = ip + g; bo = o; } else if (d < d2) d2 = d;
      }
      d1 = sqrt(d1); d2 = sqrt(d2);
      float rel = d1 / max(1e-4, d1 + (d2 - d1) * 0.5);
      vec2 cu = (px + bo) * uLabCell / uRes;
      float L = clamp((uLabP + 0.04 - clamp(abs(cu.y - uLabH) / 0.55, 0.0, 1.0) * 0.36 - hash(best) * 0.1) / 0.5, 0.0, 1.0);
      c = scale(c, under(cu), rel, L, 0.06, 1.05 + 0.1 * bo.y);
    }
  }
  if (uKnockK > 0.001) {
    vec2 sc = vec2(vUv.x, 1.0 - vUv.y);                       // frame position, top down, like the word's canvas
    vec2 q = (sc - uKnockT.xy) / uKnockT.z + uKnockT.xy;
    float m = (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) ? 0.0 : texture(uKnock, q).r;
    c = mix(c, vec3(0.043, 0.043, 0.047), (1.0 - m) * uKnockK);
  }
  // fine grain, strongest in the mid-tones, a new frame 24 times a second
  float f = floor(uTime * 24.0);
  float g = hash(vUv * uRes + f * 17.13) + hash(vUv * uRes * 1.37 - f * 9.7) - 1.0;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c += g * uGrain * (4.0 * lum * (1.0 - lum) + 0.18);
  o = vec4(c, 1.0);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => (i + 1) + ' ' + l).join('\n'));
  return s;
}
function program(gl, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

export function loadImage(src) {
  // decoded before it is used, so uploading it to the graphics card never stalls a frame
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = rej; i.src = src; });
}

// homography from the unit square to a quad (tl, tr, br, bl), then its inverse
function squareToQuad(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return [a, b, c, d, e, f, g, h, 1];
}
function inv3(m) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}
// row-major 3x3 to the column-major layout GLSL expects
const colMajor = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

export class Stage {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.capture });
    if (!gl) throw new Error('no-webgl2');
    this.gl = gl;
    this.weak = opts.weak || false;
    this.dprMax = opts.dprMax || (this.weak ? 1.25 : 3);   // a phone at 3x draws at 3x, so the words and the city stay crisp
    this.quality = this.weak ? 0.6 : 1;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.P = { photo: program(gl, FS_PHOTO), dof: program(gl, FS_DOF), video: program(gl, FS_VIDEO), comp: program(gl, FS_COMP) };
    this.fbos = {};
    this.resize();
  }
  texture(src, { mip = false, clamp = true } = {}) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const w = clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return { t, w: src.videoWidth || src.width, h: src.videoHeight || src.height, mip };
  }
  update(tex, src) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tex.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (tex.mip) gl.generateMipmap(gl.TEXTURE_2D);
  }
  fbo(name, w, h, mip = false) {
    const gl = this.gl; let f = this.fbos[name];
    if (f && f.w === w && f.h === h) return f;
    if (f) { gl.deleteTexture(f.tex); gl.deleteFramebuffer(f.fb); }
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    f = this.fbos[name] = { fb, tex, w, h, mip }; return f;
  }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, this.dprMax) * this.quality;
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.W = w; this.H = h; this.viewAspect = innerWidth / innerHeight;
  }
  draw(prog, target, setup) {
    const gl = this.gl;
    gl.useProgram(prog.p);
    if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); gl.viewport(0, 0, target.w, target.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.W, this.H); }
    let unit = 0;
    const T = (name, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex.t || tex); gl.uniform1i(prog.u[name], unit++); };
    setup(prog.u, T);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

// A photograph with its depth map, optionally carrying a live Move Media screen.
export class PhotoShot {
  constructor(stage, { color, depth, focal = [0.5, 0.5], screen = null, name }) {
    this.s = stage; this.name = name; this.focal = focal; this.screen = screen;
    this.color = stage.texture(color, { mip: true }); this.depth = stage.texture(depth);
    this.img = [color.width, color.height];
    this.cam = { x: 0, y: 0, dolly: 0, pivot: 0, zoom: 1, at: [0.5, 0.5], focus: 0.5, aperture: 0, maxR: 0 };
    if (screen) {
      const g = screen.geo;
      this.Hinv = colMajor(inv3(squareToQuad(g.face)));
    }
  }
  render(target, time) {
    const s = this.s, c = this.cam;
    const mid = s.fbo('midp', target.w, target.h, true);
    s.draw(s.P.photo, mid, (u, T) => {
      T('uColor', this.color); T('uDepth', this.depth);
      const sc = this.screen;
      s.gl.uniform1f(u.uScreen, sc ? 1 : 0);
      if (!sc) T('uLed', this.depth);   // every sampler points at something safe, never at the target
      if (sc) {
        const g = sc.geo, ct = sc.content;
        T('uLed', ct.tex);
        s.gl.uniformMatrix3fv(u.uHinv, false, this.Hinv);
        s.gl.uniform4fv(u.uPanel, g.panelInFace || [0.08, 0.13, 0.84, 0.72]);
        s.gl.uniform2fv(u.uLedRes, ct.res); s.gl.uniform2fv(u.uLedPad, ct.pad);
        s.gl.uniform1f(u.uPower, sc.power); s.gl.uniform3fv(u.uAvg, ct.avg);
        s.gl.uniform1f(u.uReflAxis, g.reflAxis || 2.0); s.gl.uniform1f(u.uReflK, g.reflStrength || 0); s.gl.uniform1f(u.uReflEnd, g.reflEnd || 1.0);
        s.gl.uniform4f(u.uSpill, g.spill.c[0], g.spill.c[1], g.spill.r[0], g.spill.r[1] * 3.0);
        s.gl.uniform1f(u.uHblur, g.hblur || 0); s.gl.uniform1f(u.uDots, sc.dots ?? 0.6);
        s.gl.uniform1f(u.uWipe, sc.wipe ?? 2.0);
      }
      // hero option A: the words and the horizon line (every sampler points at something safe when off)
      const wd = this.words;
      s.gl.uniform1f(u.uWordsK, wd && wd.k > 0 ? wd.k : 0);
      T('uWords', wd ? wd.tex : this.depth); T('uFront', wd ? wd.front : this.depth);
      s.gl.uniform1f(u.uWordsDrop, wd ? wd.drop : 0);
      s.gl.uniform1f(u.uWater, wd ? wd.water : 0.5);
      const fl = this.fleet;
      s.gl.uniform1f(u.uFleetK, fl && fl.k > 0 ? fl.k : 0);
      if (fl && fl.k > 0) {
        const flat = new Float32Array(72); fl.pts.forEach((p, i) => { flat[i * 3] = p[0]; flat[i * 3 + 1] = p[1]; flat[i * 3 + 2] = p[2]; });
        s.gl.uniform3fv(u['uFleet[0]'], flat); s.gl.uniform1f(u.uFleetN, Math.min(24, fl.pts.length));
      }
      const rt = this.route;
      s.gl.uniform1f(u.uRouteK, rt && rt.k > 0 ? rt.k : 0);
      if (rt && rt.k > 0) {
        const flat = new Float32Array(16); rt.pts.forEach((p, i) => { flat[i * 2] = p[0]; flat[i * 2 + 1] = p[1]; });
        s.gl.uniform2fv(u['uRoute[0]'], flat); s.gl.uniform1f(u.uRouteN, rt.pts.length); s.gl.uniform1f(u.uRouteP, rt.p);
      }
      s.gl.uniform2f(u.uView, target.w, target.h); s.gl.uniform2f(u.uImg, this.img[0], this.img[1]);
      s.gl.uniform2fv(u.uFocal, this.focal); s.gl.uniform1f(u.uZoom, c.zoom); s.gl.uniform2fv(u.uZoomAt, c.at);
      // the zoom centre lands where it naturally sits, or, as it is blended in, at a chosen point of the screen
      const va = target.w / target.h, ia = this.img[0] / this.img[1];
      const fit = va > ia ? [1, ia / va] : [va / ia, 1], off = [(1 - fit[0]) * this.focal[0], (1 - fit[1]) * this.focal[1]];
      const toK = c.toK || 0, to = c.to || [0.5, 0.5];
      const tgt = [off[0] + to[0] * fit[0], off[1] + to[1] * fit[1]];
      s.gl.uniform2f(u.uZoomTo, c.at[0] + (tgt[0] - c.at[0]) * toK + (c.shift ? c.shift[0] : 0), c.at[1] + (tgt[1] - c.at[1]) * toK + (c.shift ? c.shift[1] : 0));
      s.gl.uniform3f(u.uCam, c.x, c.y, c.dolly); s.gl.uniform1f(u.uPivot, c.pivot);
      s.gl.uniform1f(u.uSteps, Math.round((s.weak ? 12 : 22) * (c.steps || 1)));
    });
    const k = target.w / 1440;
    const reach = Math.max(c.focus - (c.minDepth ?? 0), (c.maxDepth ?? 1) - c.focus);
    const R = Math.min(c.maxR, (c.aperture || 0) * reach) * k;
    if (R > 4) { s.gl.bindTexture(s.gl.TEXTURE_2D, mid.tex); s.gl.generateMipmap(s.gl.TEXTURE_2D); s.gl.bindTexture(s.gl.TEXTURE_2D, null); }
    s.draw(s.P.dof, target, (u, T) => {
      T('uSrc', mid.tex); s.gl.uniform2f(u.uRes, target.w, target.h);
      s.gl.uniform1f(u.uFocus, c.focus); s.gl.uniform1f(u.uAperture, c.aperture * k); s.gl.uniform1f(u.uMaxR, R); s.gl.uniform1f(u.uFlat, (c.flat || 0) * k);
    });
  }
}

// A filmed shot (a graded clip), with the same lens.
export class FilmShot {
  constructor(stage, { video, poster = null, focal = [0.5, 0.5], name }) {
    this.s = stage; this.video = video; this.focal = focal; this.name = name; this.tex = null;
    this.poster = poster ? stage.texture(poster) : null;
    this.cam = { zoom: 1, flat: 0 };
  }
  render(target) {
    const s = this.s, v = this.video;
    // the film once it is running; until then (or if the browser will not play it) its first frame, still
    const live = v.readyState >= 2 && v.currentTime > 0;
    if (live) { if (!this.tex) this.tex = s.texture(v); else s.update(this.tex, v); }
    const src = live ? this.tex : this.poster;
    if (!src) return;
    const size = live ? [v.videoWidth, v.videoHeight] : [this.poster.w, this.poster.h];
    const mid = s.fbo('midv', target.w, target.h, true);
    s.draw(s.P.video, mid, (u, T) => {
      T('uTex', src); s.gl.uniform2f(u.uView, target.w, target.h); s.gl.uniform2f(u.uImg, size[0], size[1]);
      s.gl.uniform2fv(u.uFocal, this.focal); s.gl.uniform1f(u.uZoom, this.cam.zoom); s.gl.uniform1f(u.uDepthConst, 0.5);
    });
    const k = target.w / 1440;
    if ((this.cam.flat || 0) * k > 4) { s.gl.bindTexture(s.gl.TEXTURE_2D, mid.tex); s.gl.generateMipmap(s.gl.TEXTURE_2D); s.gl.bindTexture(s.gl.TEXTURE_2D, null); }
    s.draw(s.P.dof, target, (u, T) => {
      T('uSrc', mid.tex); s.gl.uniform2f(u.uRes, target.w, target.h);
      s.gl.uniform1f(u.uFocus, 0.5); s.gl.uniform1f(u.uAperture, 0); s.gl.uniform1f(u.uMaxR, 0); s.gl.uniform1f(u.uFlat, (this.cam.flat || 0) * k);
    });
  }
}

// how soft a shot is right now (px at 1440 wide): a very soft frame can be drawn at half resolution unseen
export function softness(shot) {
  const c = shot.cam;
  if (shot instanceof FilmShot) return c.flat || 0;
  // how blurred the subject of the picture is (the city, the screen, the taxi): when it is soft, all of it is
  return Math.min(c.maxR || 0, (c.aperture || 0) * Math.abs((c.subject ?? 0.05) - c.focus));
}

export function composite(stage, a, b, { mix = 0, mode = 0, fade = 1, time = 0, grain = 0.0, sharpen = 0.35, scrimB = 0, scrimT = 0.35, scrimH = 0, scrimL = 0, knock = null, lab = null }) {
  const s = stage;
  s.draw(s.P.comp, null, (u, T) => {
    T('uA', a.tex); T('uB', (b || a).tex);
    const kn = knock && knock.tex && knock.k > 0 ? knock : null;
    T('uKnock', kn ? kn.tex : a.tex); s.gl.uniform1f(u.uKnockK, kn ? kn.k : 0);
    if (kn) s.gl.uniform3f(u.uKnockT, kn.cx, kn.cy, kn.s);
    const lm = lab && lab.mode ? lab.mode : 0;
    T('uOver', lm === 1 ? lab.over : a.tex); s.gl.uniform1f(u.uLabM, lm);
    if (lm) { s.gl.uniform1f(u.uLabP, lab.p || 0); s.gl.uniform1f(u.uLabH, lab.h || 0.5); s.gl.uniform1f(u.uLabCell, lab.cell || 24); s.gl.uniform2f(u.uLabPort, (lab.port || [0.7, 0.5])[0], (lab.port || [0.7, 0.5])[1]); }
    s.gl.uniform1f(u.uMix, mix); s.gl.uniform1f(u.uMode, mode); s.gl.uniform1f(u.uFade, fade);
    s.gl.uniform1f(u.uTime, time); s.gl.uniform1f(u.uGrain, grain); s.gl.uniform1f(u.uSharpen, sharpen); s.gl.uniform1f(u.uScrimB, scrimB); s.gl.uniform1f(u.uScrimT, scrimT); s.gl.uniform1f(u.uScrimH, scrimH); s.gl.uniform1f(u.uScrimL, scrimL); s.gl.uniform2f(u.uRes, s.W, s.H);
  });
}
