// The shrine scene: an isometric action-RPG courtyard on a cliff top at dusk.
// A hooded wanderer with a staff-lantern walks a sixteen-tile sandstone
// court: low walls at the back, an open lip at the front where the cliff
// falls away into haze, six pillars (one broken into rubble), a dais of
// three steps with an altar flame on it, four braziers at the corners, and
// moss and vines over all of it. Six ash golems with ember cores shuffle
// their beats and lean toward the wanderer when it comes near.
//
// The camera is orthographic at a fixed 33 degree pitch and 45 degree yaw.
// It follows the wanderer and leads toward the cursor by up to three units
// on a critically damped spring. WASD or the arrows walk, a click walks to
// the clicked tile, and Space dashes, leaving three ghosts behind.
//
// The set is a raymarched signed-distance field lit in linear light: a cool
// key light with soft penumbra shadows, a warm fill, a strong warm rim from
// the sunset behind the shrine, five-tap ambient occlusion, warm point-light
// pools from each brazier and from the wanderer's lantern, and soft capsule
// shadows under every figure. A filmic curve maps it to the screen, and
// height and distance haze swallow the cliff below the lip. A pixel whose
// depth or brightness jumps against its neighbours is marched three more
// times on a rotated grid, so edges are antialiased at full resolution
// without paying four samples everywhere. The set writes its depth into
// alpha.
//
// The figures are cards: vertical billboards whose art is a 2D signed
// distance evaluated in the fragment shader, shaded from a normal made from
// that distance, so they read as rounded rather than flat. A compute
// dispatch ranks the cards by depth on the GPU, farthest first; one
// instanced draw paints them back to front over a copy of the set, each
// depth tested against the set's alpha. Their positions are functions of
// the time and the wanderer's place, evaluated on the GPU in both the rank
// and the draw, so the frame uploads sixteen floats and nothing else.
//
// Every number the frame reads lives in this module's typed arrays, so a
// step and a frame allocate nothing.
// smoke: skip the module has no main; shrine.ts links it, and tests/gfx.js runs that
import { GfxInput } from "nish/gfx/input"
import {
  GFX_BLEND_ALPHA,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxCompute,
  gfxDispatch,
  gfxDraw,
  gfxDrawInstanced,
  gfxPass,
  gfxPassHeight,
  gfxPassScale,
  gfxPassWidth,
  gfxShader,
  gfxShaderBlend,
  gfxStorage,
  gfxStorageBind,
  gfxTargetScaled,
  gfxUniform,
} from "nish/gfx/pass"
import {
  ACTION_PRESS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_DOWN,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_SPACE,
  KEY_UP,
  MOUSE_LEFT,
} from "nish/term"

/** How many cards stand in the court: the wanderer, three ghosts, six golems and five flames. */
export const SHRINE_CARDS: i32 = 15

/** The camera's pitch below the horizon, in radians (33 degrees). */
const PITCH: f64 = 0.5759586531581288
/** The camera's yaw, in radians (45 degrees). */
const YAW: f64 = 0.7853981633974483
/** How far the eye stands back from its target, in world units. */
const DIST: f64 = 30.0
/** Half the view's height in world units. */
const ORTHO_HALF: f64 = 4.6
const ORTHO_HALF_INV: f64 = 1.0 / ORTHO_HALF
/**
 * How much a target `aspect` wide per unit high shrinks the view: 1 for a
 * wide one, its aspect for a tall one, so a phone held upright sees across
 * what a wide window sees from top to bottom, and more above and below.
 */
const portraitFit = (aspect: f64): f64 => (aspect > 0.0 && aspect < 1.0 ? aspect : 1.0)
/** How far the camera leads toward the cursor at most. */
const LEAD: f64 = 3.0
/** The lead spring's angular frequency, per second. */
const LEAD_OMEGA: f64 = 4.0
/** The wanderer's walking speed, units a second. */
const WALK_SPEED: f64 = 3.2
/** A dash's speed and length in seconds. */
const DASH_SPEED: f64 = 13.0
const DASH_TIME: f64 = 0.22
/** How long the ghosts trail the wanderer, seconds: the last one shows where they were this long ago. */
const DASH_TRAIL: f64 = 0.15
/** The time a dash takes to recharge, seconds. */
const DASH_COOLDOWN: f64 = 0.45
/** The wanderer's body radius against pillars and walls. */
const BODY: f64 = 0.32
/** How close a click target counts as arrived. */
const ARRIVE: f64 = 0.06

// The court's layout, shared by the TS step (collision) and the WGSL (the
// set, the figures' feet). Pillars are x, z pairs; the last is the broken one.
const PILLARS: readonly f64[] = [-4.5, -1.5, -4.5, 2.5, -1.5, 4.8, 2.5, -4.5, 4.8, -1.0, -1.0, -4.8]
const BRAZIERS: readonly f64[] = [-6.2, -2.5, -2.5, -6.2, 2.6, 6.9, 6.9, 2.6]
/** The dais's centre; its tiers step up toward the back corner. */
const DAIS_X: f64 = 5.2
const DAIS_Z: f64 = 5.2

/** The world's shared WGSL: the layout, the hash, the distance helpers, the figures' paths. */
const COMMON: string = `
const PI = 3.14159265;
const NEAR = 15.0;
const RANGE = 30.0;
const COUNT = 15;
const PILLAR = array<vec2<f32>, 6>(vec2<f32>(-4.5,-1.5), vec2<f32>(-4.5,2.5), vec2<f32>(-1.5,4.8), vec2<f32>(2.5,-4.5), vec2<f32>(4.8,-1.0), vec2<f32>(-1.0,-4.8));
const BRAZIER = array<vec2<f32>, 4>(vec2<f32>(-6.2,-2.5), vec2<f32>(-2.5,-6.2), vec2<f32>(2.6,6.9), vec2<f32>(6.9,2.6));
const DAIS = vec2<f32>(5.2, 5.2);
const ALTAR = vec3<f32>(5.2, 1.0, 5.2);
const GOLEM = array<vec4<f32>, 6>(vec4<f32>(-5.0,-4.6,1.3,0.31), vec4<f32>(-2.6,0.6,1.7,-0.22), vec4<f32>(1.0,-2.0,1.4,0.27), vec4<f32>(4.6,1.8,1.1,-0.35), vec4<f32>(1.6,3.6,1.2,0.25), vec4<f32>(-5.6,5.4,1.0,-0.3));
fn hash(c: vec2<f32>) -> f32 {
  var v = bitcast<vec2<u32>>(vec2<i32>(floor(c)));
  v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> vec2<u32>(16u);
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  return f32(v.x >> 8u) / 16777216.0;
}
fn smin(a: f32, b: f32, k: f32) -> f32 { let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
fn box3(p: vec3<f32>, b: vec3<f32>, r: f32) -> f32 { let q = abs(p) - b + r; return length(max(q, vec3<f32>(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
fn box2(p: vec2<f32>, b: vec2<f32>) -> f32 { let q = abs(p) - b; return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0); }
fn seg(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>) -> f32 { let pa = p - a; let ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
fn depthOf(p: vec3<f32>) -> f32 { return clamp((dot(u[2].xyz, p) + u[2].w - NEAR) / RANGE, 0.0, 1.0); }
// The ground's height under x, z: the court, the raised back terrace, the dais's three tiers.
fn groundAt(q: vec2<f32>) -> f32 {
  var h = select(0.0, 0.3, max(q.x, q.y) > 3.0);
  for (var k = 0; k < 3; k++) {
    let half = 2.0 - 0.3 * f32(k);
    if (max(abs(q.x - DAIS.x), abs(q.y - DAIS.y)) < half) { h = 0.3 + 0.2333 * f32(k + 1); }
  }
  return h;
}
// The wanderer's place, x and z.
fn hero() -> vec2<f32> { return u[3].yz; }
// The dash packed in u[3].w: its sign whether the wanderer walks; its whole part
// the heading in 64ths of a turn plus one, plus 64 times the last dash's length
// in tenths of a metre; its fraction how far into the dash and its trail
// (DASH_TIME + DASH_TRAIL, 0.37 s), zero once the trail is over.
fn heading() -> f32 { return ((floor(abs(u[3].w)) - 1.0) % 64.0) * (2.0 * PI / 64.0); }
fn walking() -> bool { return u[3].w < 0.0; }
fn trailing() -> bool { return fract(abs(u[3].w)) > 0.0; }
// How far back along the dash ghost i (1 to 3) stands: where the wanderer was
// 0.05 s times i ago, at DASH_SPEED (13) for DASH_TIME (0.22 s), but no
// further back than the dash's start.
fn ghostBack(i: i32) -> f32 {
  let since = fract(abs(u[3].w)) * 0.37;
  let gone = floor((floor(abs(u[3].w)) - 1.0) / 64.0) * 0.1;
  let then = clamp(since - 0.05 * f32(i), 0.0, 0.22);
  return max(gone - min(then * 13.0, gone), 0.0);
}
// Golem i's place at time t: an ellipse round its beat, leaning toward the wanderer.
fn golemAt(i: i32, t: f32) -> vec2<f32> {
  let g = GOLEM[i];
  let a = t * g.w + f32(i) * 1.7;
  var p = g.xy + g.z * vec2<f32>(cos(a), 0.7 * sin(a));
  let d = hero() - p;
  let l = length(d);
  p += d / max(l, 1e-3) * min(0.35 * l, 1.2) * smoothstep(5.5, 2.5, l) * step(1.1, l);
  for (var k = 0; k < 6; k++) {
    let o = p - PILLAR[k];
    let ol = length(o);
    p += o / max(ol, 1e-3) * max(0.0, 0.85 - ol);
  }
  return clamp(p, vec2<f32>(-7.2), vec2<f32>(7.2));
}
// Card i: its foot (xyz), kind (0 wanderer, 1 ghost, 2 golem, 3 flame), and in the
// second vector its half width, height, seed and a fade.
fn cardFoot(i: i32) -> vec4<f32> {
  let t = u[3].x;
  if (i == 0) { let h = hero(); return vec4<f32>(h.x, groundAt(h), h.y, 0.0); }
  if (i < 4) {
    let dir = vec2<f32>(cos(heading()), sin(heading()));
    let back = hero() - dir * ghostBack(i);
    return vec4<f32>(back.x, groundAt(back), back.y, 1.0);
  }
  if (i < 10) { let g = golemAt(i - 4, t); return vec4<f32>(g.x, groundAt(g), g.y, 2.0); }
  if (i < 14) { let b = BRAZIER[i - 10]; return vec4<f32>(b.x, groundAt(b) + 0.95, b.y, 3.0); }
  return vec4<f32>(ALTAR.x, ALTAR.y + 0.45, ALTAR.z, 3.0);
}
fn cardSize(i: i32) -> vec4<f32> {
  if (i == 0) { return vec4<f32>(0.95, 2.3, 0.0, 1.0); }
  if (i < 4) {
    // Older ghosts are fainter; one still on the wanderer's heels fades into them.
    let fade = (0.8 - 0.2 * f32(i)) * smoothstep(0.1, 0.45, ghostBack(i));
    return vec4<f32>(0.95, 2.3, f32(i), select(0.0, fade, trailing()));
  }
  if (i < 10) { return vec4<f32>(0.95, 1.9, f32(i), 1.0); }
  if (i < 14) { return vec4<f32>(0.9, 1.9, f32(i), 1.0); }
  return vec4<f32>(0.7, 1.4, 14.0, 1.0);
}
// The world's right and up axes, from the projection rows.
fn rightAxis() -> vec3<f32> { return normalize(u[0].xyz); }
`

/** The light the set and the cards share: the key, rim and fill, the flames, the lantern, the tone curve. */
const LIGHT: string = `
const RIM = 1.6;
fn flickerTime() -> f32 { return u[3].x; }
// The light the scene uses everywhere: a cool key from the upper left, a warm
// rim from the sunset behind the shrine, a warm bounce from the front.
const KEY = vec3<f32>(-0.62, 0.68, 0.39);
const KEY_COLOR = vec3<f32>(0.42, 0.52, 0.82);
const RIM_DIR = vec3<f32>(0.62, 0.42, 0.66);
const RIM_COLOR = vec3<f32>(1.0, 0.5, 0.22);
const FILL_DIR = vec3<f32>(-0.55, 0.3, -0.78);
const FILL_COLOR = vec3<f32>(0.07, 0.055, 0.05);
const SKY = vec3<f32>(0.09, 0.11, 0.25);
const VALLEY = vec3<f32>(0.035, 0.045, 0.09);
fn flicker(k: f32) -> f32 { let t = flickerTime(); return 0.82 + 0.1 * sin(t * 11.0 + k * 2.1) + 0.08 * sin(t * 23.0 + k * 5.3); }
fn lantern() -> vec3<f32> {
  let h = hero();
  let bob = select(0.0, 0.05 * sin(u[3].x * 12.0), walking());
  return vec3<f32>(h.x, groundAt(h) + 1.92 + bob, h.y) + rightAxis() * 0.42;
}
// A warm point light at lp: wrapped diffuse, a windowed inverse square.
fn pool(p: vec3<f32>, n: vec3<f32>, lp: vec3<f32>, col: vec3<f32>, reach: f32) -> vec3<f32> {
  let l = lp - p; let d = length(l);
  let wrap = clamp((dot(n, l / d) + 0.2) / 1.2, 0.0, 1.0);
  let win = 1.0 - smoothstep(reach * 0.45, reach, d);
  return col * wrap * win / (1.0 + d * d * 1.8);
}
// The dusk behind and below the court: warm at the top of the frame where the sun went
// down, cool violet in the valley, with long soft bands of cloud.
fn dusk(ndc: vec2<f32>) -> vec3<f32> {
  let y = ndc.y * 0.5 + 0.5;
  var c = mix(vec3<f32>(0.05, 0.05, 0.12), vec3<f32>(0.2, 0.12, 0.2), smoothstep(0.0, 0.6, y));
  c = mix(c, vec3<f32>(0.55, 0.24, 0.18), smoothstep(0.5, 0.9, y));
  c = mix(c, vec3<f32>(0.9, 0.5, 0.24), smoothstep(0.82, 1.1, y) * (0.7 + 0.3 * sin(ndc.x * 1.7 + 0.8)));
  // Two far ridges against the afterglow, the nearer darker, with mist pooled at their feet.
  let far = 0.97 + 0.025 * sin(ndc.x * 4.1 + 1.3) + 0.02 * sin(ndc.x * 11.0);
  let near = 0.93 + 0.03 * sin(ndc.x * 2.7 - 0.4) + 0.015 * sin(ndc.x * 17.0 + 2.0);
  c = mix(c, vec3<f32>(0.24, 0.15, 0.2), smoothstep(far + 0.004, far - 0.004, y) * 0.8);
  c = mix(c, vec3<f32>(0.1, 0.08, 0.14), smoothstep(near + 0.004, near - 0.004, y));
  c = mix(c, vec3<f32>(0.26, 0.24, 0.32), exp(-pow((y - near + 0.06) * 18.0, 2.0)) * 0.5);
  // Below the ridges the valley falls into cool dark.
  return mix(c, VALLEY, smoothstep(0.7, 0.2, y));
}
fn tone(x: vec3<f32>) -> vec3<f32> { let y = x * 0.95; return clamp((y * (2.51 * y + 0.03)) / (y * (2.43 * y + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0)); }
`

/** The set's WGSL: the court as a distance field, its materials and its light. */
const SET: string = `
fn vnoise(x: vec2<f32>) -> f32 {
  let i = floor(x); let f = fract(x); let s = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2<f32>(1.0, 0.0)), s.x), mix(hash(i + vec2<f32>(0.0, 1.0)), hash(i + vec2<f32>(1.0, 1.0)), s.x), s.y);
}
// The cliff's rock beds: near level, wandering with a slow noise along the face.
fn strata(p: vec3<f32>) -> f32 { return p.y * 2.1 + 0.9 * vnoise(vec2<f32>(p.x - p.z, p.y * 0.5) * 0.45); }
fn un(a: vec2<f32>, d: f32, m: f32) -> vec2<f32> { return select(a, vec2<f32>(d, m), d < a.x); }
// Materials: 1 court flags, 2 block masonry, 3 dais stone, 4 bronze, 5 coals, 6 cliff rock, 7 altar.
fn map(p: vec3<f32>) -> vec2<f32> {
  let ledge = 0.14 * (1.0 - smoothstep(0.0, 0.9, fract(strata(p)))) * smoothstep(-0.25, -0.8, p.y);
  var r = vec2<f32>(box3(p - vec3<f32>(0.0, -4.5, 0.0), vec3<f32>(8.0, 4.5, 8.0), 0.05) - ledge, 6.0);
  r = un(r, box3(p - vec3<f32>(0.0, -4.0, 0.0), vec3<f32>(7.96, 4.0, 7.96), 0.02), 1.0);
  r = un(r, min(box3(p - vec3<f32>(5.5, -0.35, 0.0), vec3<f32>(2.5, 0.65, 8.0), 0.03), box3(p - vec3<f32>(0.0, -0.35, 5.5), vec3<f32>(8.0, 0.65, 2.5), 0.03)), 1.0);
  for (var k = 0; k < 3; k++) {
    let half = 2.0 - 0.3 * f32(k); let top = 0.3 + 0.2333 * f32(k + 1);
    r = un(r, box3(p - vec3<f32>(DAIS.x, top - 0.5, DAIS.y), vec3<f32>(half, 0.5, half), 0.035), 3.0);
  }
  let al = p - vec3<f32>(ALTAR.x, ALTAR.y, ALTAR.z);
  r = un(r, min(box3(al - vec3<f32>(0.0, 0.2, 0.0), vec3<f32>(0.38, 0.2, 0.38), 0.04), box3(al - vec3<f32>(0.0, 0.42, 0.0), vec3<f32>(0.5, 0.05, 0.5), 0.03)), 7.0);
  // The back walls, their tops broken block by block.
  let wa = vec2<f32>(p.z, 7.75 - p.x); let wb = vec2<f32>(p.x, 7.75 - p.z);
  let ha = 0.6 - 0.22 * step(0.62, hash(vec2<f32>(floor(wa.x / 1.1), 3.0)));
  let hb = 0.6 - 0.22 * step(0.62, hash(vec2<f32>(floor(wb.x / 1.1), 7.0)));
  r = un(r, box3(vec3<f32>(wa.y, p.y - 0.3 - ha, wa.x), vec3<f32>(0.25, ha, 8.0), 0.04), 2.0);
  r = un(r, box3(vec3<f32>(wb.y, p.y - 0.3 - hb, wb.x), vec3<f32>(0.25, hb, 7.5), 0.04), 2.0);
  if (p.y < 3.8) {
    for (var k = 0; k < 6; k++) {
      let c = PILLAR[k]; let g = groundAt(c); let q = p.xz - c; let y = p.y - g;
      let h = select(3.2, 1.1, k == 5);
      let groove = 0.025 * smoothstep(0.42, 0.5, abs(fract(y / 0.8) - 0.5));
      var cyl = max(length(q) - 0.36 + groove, abs(y - h * 0.5) - h * 0.5);
      if (k == 5) { cyl = max(cyl, dot(vec3<f32>(q.x, y - 0.95, q.y), normalize(vec3<f32>(0.5, 1.0, 0.25)))); }
      var d = min(cyl, box3(vec3<f32>(q.x, y - 0.14, q.y), vec3<f32>(0.52, 0.14, 0.52), 0.03));
      if (k != 5) { d = min(d, box3(vec3<f32>(q.x, y - h + 0.1, q.y), vec3<f32>(0.5, 0.1, 0.5), 0.03)); }
      r = un(r, d, 2.0);
    }
    let rb = p.xz - vec2<f32>(-1.9, -5.4);
    r = un(r, box3(vec3<f32>(rb.x * 0.8 + rb.y * 0.6, p.y - 0.17, rb.y * 0.8 - rb.x * 0.6), vec3<f32>(0.34, 0.17, 0.26), 0.06), 2.0);
    let rc = p.xz - vec2<f32>(-0.1, -6.0);
    r = un(r, box3(vec3<f32>(rc.x * 0.5 - rc.y * 0.87, p.y - 0.12, rc.y * 0.5 + rc.x * 0.87), vec3<f32>(0.4, 0.12, 0.2), 0.05), 2.0);
    let dr = p - vec3<f32>(-0.2, 0.33, -3.8);
    r = un(r, max(length(vec2<f32>(dr.x * 0.8 - dr.z * 0.6, dr.y)) - 0.33, abs(dr.x * 0.6 + dr.z * 0.8) - 0.4), 2.0);
    for (var k = 0; k < 4; k++) {
      let c = BRAZIER[k]; let g = groundAt(c); let q = vec3<f32>(p.x - c.x, p.y - g, p.z - c.y);
      let ped = box3(q - vec3<f32>(0.0, 0.32, 0.0), vec3<f32>(0.16, 0.32, 0.16), 0.03);
      let foot = box3(q - vec3<f32>(0.0, 0.06, 0.0), vec3<f32>(0.3, 0.06, 0.3), 0.02);
      let bq = q - vec3<f32>(0.0, 0.92, 0.0);
      let bowl = max(abs(length(bq) - 0.4) - 0.035, bq.y);
      r = un(r, min(min(ped, foot), bowl), 4.0);
      r = un(r, max(length(bq) - 0.37, bq.y + 0.08), 5.0);
    }
  }
  return r;
}
fn normal(p: vec3<f32>) -> vec3<f32> {
  let e = vec2<f32>(0.0015, -0.0015);
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
fn bounds(ro: vec3<f32>, rd: vec3<f32>) -> vec2<f32> {
  let lo = vec3<f32>(-8.4, -9.0, -8.4); let hi = vec3<f32>(8.4, 3.6, 8.4);
  let a = (lo - ro) / rd; let b = (hi - ro) / rd;
  let n = min(a, b); let f = max(a, b);
  return vec2<f32>(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z));
}
fn march(ro: vec3<f32>, rd: vec3<f32>, t0: f32, t1: f32) -> vec2<f32> {
  var t = t0;
  for (var i = 0; i < 128; i++) {
    let h = map(ro + rd * t);
    if (h.x < 0.0006 * t) { return vec2<f32>(t, h.y); }
    t += 0.9 * h.x;
    if (t > t1) { break; }
  }
  return vec2<f32>(-1.0, 0.0);
}
fn shadow(ro: vec3<f32>, rd: vec3<f32>, tmax: f32) -> f32 {
  var lit = 1.0; var t = 0.04;
  for (var i = 0; i < 56; i++) {
    let d = map(ro + rd * t).x;
    lit = min(lit, 7.0 * d / t);
    if (lit < 0.002) { return 0.0; }
    t += clamp(d, 0.03, 0.2);
    if (t > tmax) { break; }
  }
  let k = clamp(lit, 0.0, 1.0);
  return k * k * (3.0 - 2.0 * k);
}
fn occlusion(p: vec3<f32>, n: vec3<f32>) -> f32 {
  var occ = 0.0; var w = 1.0;
  for (var i = 0; i < 5; i++) {
    let h = 0.03 + 0.11 * f32(i);
    occ += (h - map(p + n * h).x) * w; w *= 0.8;
  }
  return clamp(1.0 - 3.2 * occ, 0.0, 1.0);
}
// How much of a soft capsule from a to b, radius r, lets light along l reach p.
fn capsule(p: vec3<f32>, l: vec3<f32>, a: vec3<f32>, b: vec3<f32>, r: f32) -> f32 {
  let ba = b - a; let w0 = p - a;
  let bb = dot(l, ba); let c = dot(ba, ba); let d = dot(l, w0); let e = dot(ba, w0);
  let den = max(c - bb * bb, 1e-4);
  let s = clamp((e - bb * d) / den, 0.0, 1.0);
  let q = a + ba * s;
  let t = dot(q - p, l);
  if (t <= 0.0) { return 1.0; }
  let dist = length(p + l * t - q);
  return smoothstep(0.0, 1.0, (dist - 0.35 * r) / (r + 0.28 * t));
}
// Strands of ivy hanging from the top of masonry, swaying slowly.
fn vines(p: vec3<f32>, n: vec3<f32>, pw: f32) -> f32 {
  if (abs(n.y) > 0.5) { return 0.0; }
  let s = dot(p.xz, vec2<f32>(n.z, -n.x)) + 0.4 * dot(p.xz, n.xz);
  let cell = floor(s * 2.2);
  let top = select(3.3, 1.5, p.y < 1.55 && max(p.x, p.z) > 7.3);
  let len = 0.4 + 1.6 * hash(vec2<f32>(cell, 11.0));
  let x = fract(s * 2.2 + 0.12 * sin(p.y * 2.6 + u[3].x * 0.9 + cell)) - 0.5;
  let w = 0.13 * smoothstep(top - len, top - 0.25 * len, p.y);
  let aa = pw * 2.2;
  return (1.0 - smoothstep(w - aa, w + aa, abs(x))) * step(0.35, hash(vec2<f32>(cell, 5.0)));
}
fn albedo(p: vec3<f32>, n: vec3<f32>, m: f32, pw: f32) -> vec4<f32> {
  var c = vec3<f32>(0.5, 0.36, 0.25); var groove = 1.0; var emit = 0.0;
  if (m == 1.0 || m == 3.0) {
    // Flags: a block a unit square (the dais a third smaller), grout lines, per-block tint.
    let q = p.xz * select(1.0, 1.4, m == 3.0) + vec2<f32>(0.5);
    let cell = floor(q); let f = fract(q) - 0.5;
    let e = 0.5 - max(abs(f.x), abs(f.y));
    let tint = hash(cell + 17.0);
    c = mix(vec3<f32>(0.25, 0.24, 0.225), vec3<f32>(0.34, 0.32, 0.29), tint) * select(1.0, 1.12, m == 3.0);
    c *= 0.84 + 0.2 * vnoise(p.xz * 1.3) + 0.1 * vnoise(p.xz * 7.0);
    let g = 0.008 + 0.022 * hash(cell + 3.0) * hash(cell + 5.0);
    groove = smoothstep(g - pw, g + pw, e);
    // One block in nine is cracked corner to corner, one in twelve sunk and worn darker.
    let worn = hash(cell + 29.0);
    let crack = abs(f.x * 0.8 + f.y * select(0.6, -0.6, worn > 0.93) + 0.08 * vnoise(q * 9.0) - 0.1);
    groove *= mix(1.0, smoothstep(0.004, 0.012 + pw, crack), step(0.89, worn));
    c *= select(1.0, 0.72 + 0.16 * vnoise(q * 5.0), worn < 0.08);
  }
  if (m == 2.0) {
    // Masonry: courses a 0.4 tall, blocks staggered a half each course.
    let row = floor(p.y / 0.4);
    let along = (p.x + p.z) * 0.7 + 0.5 * row;
    let cell = vec2<f32>(floor(along / 0.8), row);
    let fy = abs(fract(p.y / 0.4) - 0.5) * 0.4; let fx = abs(fract(along / 0.8) - 0.5) * 0.8;
    let e = min(0.2 - fy, 0.4 - fx);
    c = mix(vec3<f32>(0.28, 0.26, 0.25), vec3<f32>(0.42, 0.38, 0.34), hash(cell + 41.0));
    groove = smoothstep(0.018 - pw, 0.018 + pw, e);
  }
  if (m == 4.0) { c = vec3<f32>(0.3, 0.17, 0.07); }
  if (m == 5.0) { c = vec3<f32>(0.08, 0.03, 0.02); emit = 1.0; }
  if (m == 6.0) {
    let bed = strata(p);
    c = mix(vec3<f32>(0.12, 0.115, 0.12), vec3<f32>(0.3, 0.27, 0.23), hash(vec2<f32>(floor(bed), 9.0))) * (0.8 + 0.3 * vnoise(vec2<f32>(p.x - p.z, p.y) * vec2<f32>(1.5, 6.0)));
    // The face darkens below the lip, and its top edge is a paler, weathered band.
    c *= mix(0.4, 1.0, exp(p.y * 0.4));
    c = mix(c, vec3<f32>(0.46, 0.42, 0.36), smoothstep(-0.4, -0.06, p.y) * 0.6);
    // Moss along the lip, and strands of it hanging down the face.
    let s = dot(p.xz, vec2<f32>(n.z, -n.x));
    let cell = floor(s * 2.6);
    let len = 0.3 + 2.4 * hash(vec2<f32>(cell, 13.0)) * hash(vec2<f32>(cell, 17.0));
    let x = fract(s * 2.6 + 0.1 * sin(p.y * 3.0 + cell)) - 0.5;
    let w = 0.24 * smoothstep(-len, -0.2 * len, p.y);
    let strand = (1.0 - smoothstep(w - pw * 2.2, w + pw * 2.2, abs(x))) * step(0.3, hash(vec2<f32>(cell, 7.0)));
    let fringe = smoothstep(-0.3 - 0.25 * vnoise(vec2<f32>(s * 4.0, 2.0)), -0.08, p.y);
    c = mix(c, vec3<f32>(0.08, 0.13, 0.05) * (0.8 + 0.4 * vnoise(vec2<f32>(s, p.y) * 9.0)), max(strand, fringe) * 0.9);
  }
  if (m == 7.0) { c = vec3<f32>(0.16, 0.14, 0.15); }
  c *= mix(0.55, 1.0, groove);
  // Moss on what faces up, thickest in low, sheltered ground; vines on the masonry.
  let tuft = vnoise(p.xz * 0.55 + 3.0) + 0.3 * vnoise(p.xz * 5.0) + 0.3 * (1.0 - groove) - 0.15;
  let moss = smoothstep(0.55, 0.95, n.y) * smoothstep(0.52, 0.72, tuft) * select(1.0, 0.0, m >= 4.0 && m <= 6.0);
  c = mix(c, mix(vec3<f32>(0.1, 0.14, 0.05), vec3<f32>(0.2, 0.24, 0.09), vnoise(p.xz * 3.0)) * (0.8 + 0.3 * vnoise(p.xz * 13.0)), moss * 0.9);
  c = mix(c, vec3<f32>(0.07, 0.15, 0.05), select(0.0, vines(p, n, pw), m == 2.0));
  return vec4<f32>(c, emit);
}
fn lightSet(p: vec3<f32>, n: vec3<f32>, m: f32, rd: vec3<f32>, pw: f32) -> vec3<f32> {
  let a = albedo(p, n, m, pw);
  let occ = occlusion(p, n);
  var sk = shadow(p + n * 0.01, KEY, 9.0);
  var contact = 1.0;
  for (var i = 0; i < 10; i++) {
    if (i >= 1 && i < 4) { continue; }
    let f = cardFoot(i);
    let tall = select(1.5, 1.25, i >= 4);
    sk *= capsule(p, KEY, f.xyz + vec3<f32>(0.0, 0.25, 0.0), f.xyz + vec3<f32>(0.0, tall, 0.0), select(0.3, 0.4, i >= 4));
    let dxz = p.xz - f.xz;
    contact *= 1.0 - select(0.6, 0.82, i == 0) * exp(-dot(dxz, dxz) * select(5.0, 8.0, i == 0)) * smoothstep(0.7, 0.0, p.y - f.y);
  }
  // Pillar feet and the corner under the back walls sit in their own dark.
  var foot = 1.0;
  for (var k = 0; k < 6; k++) {
    let c = PILLAR[k];
    foot *= mix(0.4, 1.0, clamp(smoothstep(0.45, 1.25, length(p.xz - c)) + smoothstep(0.15, 0.7, p.y - groundAt(c)), 0.0, 1.0));
  }
  foot *= 1.0 - 0.5 * smoothstep(6.5, 7.5, max(p.x, p.z)) * smoothstep(1.0, 0.3, p.y);
  let ao = occ * contact * foot;
  var col = a.rgb * KEY_COLOR * max(dot(n, KEY), 0.0) * sk * 1.25;
  col += a.rgb * SKY * (0.6 + 0.4 * n.y) * ao;
  col += a.rgb * FILL_COLOR * clamp(dot(n, FILL_DIR) * 0.5 + 0.5, 0.0, 1.0) * ao;
  let rim = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0) * max(dot(n, RIM_DIR), 0.0);
  col += a.rgb * RIM_COLOR * (0.06 * max(dot(n, RIM_DIR), 0.0) + 0.6 * RIM * rim) * ao;
  // Warm pools: the four braziers, the altar flame, the lantern with its own soft shadow.
  for (var k = 0; k < 4; k++) {
    let b = BRAZIER[k];
    col += a.rgb * pool(p, n, vec3<f32>(b.x, groundAt(b) + 1.25, b.y), vec3<f32>(1.0, 0.34, 0.08) * 9.0 * flicker(f32(k)), 3.2) * mix(0.5, 1.0, ao);
  }
  col += a.rgb * pool(p, n, ALTAR + vec3<f32>(0.0, 0.95, 0.0), vec3<f32>(1.0, 0.55, 0.2) * 3.0 * flicker(7.0), 4.5) * ao;
  let lp = lantern(); let ll = lp - p; let ld = length(ll);
  if (ld < 6.0) {
    let ls = shadow(p + n * 0.01, ll / ld, ld - 0.2);
    col += a.rgb * pool(p, n, lp, vec3<f32>(1.0, 0.62, 0.3) * 4.6, 4.4) * mix(0.25, 1.0, ls) * mix(0.6, 1.0, contact);
  }
  // The wanderer's feet press a soft dark spot into the stone, under every light.
  let f0 = cardFoot(0); let d0 = p.xz - f0.xz;
  col *= 1.0 - 0.7 * exp(-dot(d0, d0) * 3.5) * smoothstep(0.4, 0.0, abs(p.y - f0.y));
  if (a.a > 0.0) {
    let glow = 0.6 + 0.4 * vnoise(p.xz * 9.0 + flickerTime() * 2.0);
    col += vec3<f32>(1.6, 0.45, 0.08) * glow * flicker(p.x);
  }
  if (m == 7.0) {
    let rune = smoothstep(0.03, 0.0, abs(fract((p.x + p.z) * 3.0) - 0.5) - 0.08) * step(abs(n.y), 0.5) * smoothstep(1.05, 1.15, p.y) * smoothstep(1.4, 1.32, p.y);
    col += vec3<f32>(0.9, 0.55, 0.2) * rune * (0.5 + 0.5 * flicker(3.0));
  }
  if (m == 4.0) {
    let h = normalize(KEY - rd);
    col += vec3<f32>(0.9, 0.6, 0.3) * pow(max(dot(n, h), 0.0), 24.0) * sk * 0.6;
  }
  return col;
}
fn render(ndc: vec2<f32>, pw: f32) -> vec4<f32> {
  let r1 = u[0] - vec4<f32>(0.0, 0.0, 0.0, ndc.x); let r2 = u[1] - vec4<f32>(0.0, 0.0, 0.0, ndc.y); let n3 = u[2].xyz;
  let a = cross(r2.xyz, n3); let b = cross(n3, r1.xyz); let c = cross(r1.xyz, r2.xyz);
  let ro = (-r1.w * a - r2.w * b - u[2].w * c) / dot(r1.xyz, a);
  var rd = normalize(c); if (dot(rd, n3) < 0.0) { rd = -rd; }
  let sky = dusk(ndc);
  let bb = bounds(ro, rd);
  if (bb.x > bb.y || bb.y < 0.0) { return vec4<f32>(pow(sky, vec3<f32>(1.0 / 2.2)), 1.0); }
  let h = march(ro, rd, max(bb.x, 0.0), bb.y);
  if (h.x < 0.0) { return vec4<f32>(pow(sky, vec3<f32>(1.0 / 2.2)), 1.0); }
  let p = ro + rd * h.x;
  let n = normal(p);
  var col = lightSet(p, n, h.y, rd, pw);
  // Haze: the cliff below the lip sinks into the cool dark of the valley, through
  // a slow bank of mist a couple of metres down.
  let haze = 1.0 - exp(-max(-p.y - 0.4, 0.0) * 0.35);
  col = mix(col, VALLEY, haze);
  let bank = exp(-pow(p.y + 2.3 + 0.9 * vnoise(vec2<f32>((p.x - p.z) * 0.3 + flickerTime() * 0.05, 1.0)), 2.0) * 1.4);
  col = mix(col, vec3<f32>(0.2, 0.22, 0.31), bank * 0.6);
  return vec4<f32>(pow(tone(col), vec3<f32>(1.0 / 2.2)), depthOf(p));
}
`

/**
 * The set's fragment entry: a sample a pixel, three more on a rotated grid
 * where an edge runs. The four samples share one call of render, in a loop:
 * written as four calls, the set's whole march is inlined four times, and
 * SwiftShader, the software adapter CI's Chromium draws on, took about four
 * times as long a pixel for it. The edge test reads its derivatives in the
 * loop's first pass, before any pixel can break out, so the uniformity
 * diagnostic is turned off for this entry alone. A view drawn fewer than
 * AA_ROWS rows tall is one the dynamic resolution shrank to keep up, and its
 * edges take the one sample: four would cost what the shrinking saved.
 */
const SET_MAIN: string = `
const SAMPLE = array<vec2<f32>, 4>(vec2<f32>(0.0, 0.0), vec2<f32>(0.375, 0.125), vec2<f32>(-0.125, 0.375), vec2<f32>(-0.375, -0.125));
const AA_ROWS = 400.0;
@diagnostic(off, derivative_uniformity)
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  let px = fwidth(v.ndc);
  let pw = px.y / length(u[1].xyz);
  let rows = 2.0 / px.y;
  var c = vec4<f32>(0.0);
  var sum = vec3<f32>(0.0);
  var n = 0;
  for (var k = 0; k < 4; k++) {
    let s = render(v.ndc + px * SAMPLE[k], pw);
    if (k == 0) {
      c = s;
      let edge = fwidth(c.a) * RANGE + dot(fwidth(c.rgb), vec3<f32>(1.0));
      if (edge <= 0.3 || rows < AA_ROWS) { break; }
    }
    sum += s.rgb;
    n++;
  }
  if (n == 4) { c = vec4<f32>(sum * 0.25, c.a); }
  return c;
}
`

/** Ranks the cards back to front by their feet's depth, so they blend in order. */
const RANK: string = `
@compute @workgroup_size(64) fn rank(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = i32(gid.x);
  if (i >= COUNT) { return; }
  let k = depthOf(cardFoot(i).xyz);
  var place = 0u;
  for (var j = 0; j < COUNT; j++) {
    let o = depthOf(cardFoot(j).xyz);
    if (o > k || (o == k && j < i)) { place++; }
  }
  order[place] = u32(i);
}
`

/** The fullscreen copy of the set the cards test their depth against. */
const COPY: string = `
@fragment fn fs(v: Full) -> @location(0) vec4<f32> { return textureLoad(t1, vec2<i32>(v.p.xy), 0); }
`

/** The cards: each a vertical billboard on its foot, drawn as rounded shapes lit like the set. */
const CARDS: string = `
const MARGIN = 0.3 / RANGE;
struct Card { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) id: u32 }
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) n: u32) -> Card {
  let id = order[min(n, u32(COUNT - 1))];
  let i = i32(id);
  let c = vi % 6u;
  let cx = select(-1.0, 1.0, c == 1u || c == 3u || c == 4u);
  let cy = select(0.0, 1.0, c == 2u || c == 4u || c == 5u);
  let s = cardSize(i);
  let q = vec2<f32>(cx * s.x, cy * s.y);
  let w = cardFoot(i).xyz + rightAxis() * q.x + vec3<f32>(0.0, q.y, 0.0);
  var o: Card;
  o.p = vec4<f32>(dot(u[0], vec4<f32>(w, 1.0)), dot(u[1], vec4<f32>(w, 1.0)), 0.5, 1.0);
  o.q = q; o.id = id;
  return o;
}
// A shape's distance and its rounded normal: inside, the normal tilts out toward the rim.
struct Shape { d: f32, n: vec2<f32>, m: f32 }
fn blob(s: Shape, d: f32, c: vec2<f32>, q: vec2<f32>, m: f32) -> Shape {
  if (d >= s.d) { return s; }
  return Shape(d, (q - c), m);
}
fn ell(q: vec2<f32>, c: vec2<f32>, r: vec2<f32>) -> f32 { let k = length((q - c) / r); return (k - 1.0) * min(r.x, r.y); }
fn cap(q: vec2<f32>, a: vec2<f32>, b: vec2<f32>, r: f32) -> f32 { return seg(q, a, b) - r; }
// The wanderer: a heavy hooded cloak with a ragged hem and a peak swept back,
// a dark hollow for a face, and a staff with the lantern on its top.
fn wanderer(q0: vec2<f32>, t: f32, walk: f32) -> Shape {
  let bob = walk * 0.05 * abs(sin(t * 6.0));
  var q = q0 - vec2<f32>(0.0, bob);
  let y = q.y;
  let sway = (0.05 + walk * 0.07) * sin(t * 3.0) * smoothstep(1.3, 0.0, y);
  var s = Shape(1e3, vec2<f32>(0.0), 0.0);
  let hw = 0.37 - 0.12 * smoothstep(0.0, 1.1, y) - 0.12 * smoothstep(1.05, 1.42, y);
  let hem = 0.03 + 0.04 * abs(sin(q.x * 21.0 + t * (1.5 + walk * 4.0)));
  let cloak = max(abs(q.x - sway) - hw - 0.03 * sin(y * 9.0 + t * 4.0), max(y - 1.42, hem - y));
  s = blob(s, cloak, vec2<f32>(sway * 0.5, 0.7), q, 1.0);
  let hc = vec2<f32>(-0.01, 1.56);
  let round = ell(q, hc, vec2<f32>(0.21, 0.23));
  let peak = cap(q, vec2<f32>(-0.05, 1.66), vec2<f32>(-0.2 - 0.02 * sin(t * 2.0), 1.8), 0.05);
  let k = clamp(0.5 + 0.5 * (peak - round) / 0.09, 0.0, 1.0);
  s = blob(s, mix(peak, round, k) - 0.09 * k * (1.0 - k), hc, q, 6.0);
  if (ell(q, vec2<f32>(0.06, 1.5), vec2<f32>(0.085, 0.11)) < 0.0 && s.d < 0.0) { s.m = 2.0; }
  s = blob(s, cap(q, vec2<f32>(0.42, 0.0), vec2<f32>(0.42, 1.9), 0.025), vec2<f32>(0.42, 1.0), q, 3.0);
  s = blob(s, cap(q, vec2<f32>(0.16, 1.0), vec2<f32>(0.42, 1.08), 0.06), vec2<f32>(0.3, 1.04), q, 1.0);
  s = blob(s, ell(q, vec2<f32>(0.42, 1.92), vec2<f32>(0.08, 0.1)), vec2<f32>(0.42, 1.92), q, 4.0);
  return s;
}
// An ash golem: a hunched, blocky body of slag with an ember core and glowing eyes.
fn golem(q0: vec2<f32>, t: f32, seed: f32) -> Shape {
  let sh = 0.04 * sin(t * 5.0 + seed * 2.3);
  var q = q0; q.x += sh * q.y;
  var s = Shape(1e3, vec2<f32>(0.0), 0.0);
  s = blob(s, ell(q, vec2<f32>(0.0, 0.85), vec2<f32>(0.5, 0.52)), vec2<f32>(0.0, 0.8), q, 5.0);
  s = blob(s, ell(q, vec2<f32>(0.05, 1.42), vec2<f32>(0.26, 0.22)), vec2<f32>(0.05, 1.42), q, 5.0);
  s = blob(s, cap(q, vec2<f32>(-0.42, 1.05), vec2<f32>(-0.6 + sh, 0.25), 0.15), vec2<f32>(-0.5, 0.6), q, 5.0);
  s = blob(s, cap(q, vec2<f32>(0.42, 1.05), vec2<f32>(0.6 - sh, 0.25), 0.15), vec2<f32>(0.5, 0.6), q, 5.0);
  let step0 = 0.06 * sin(t * 5.0 + seed);
  s = blob(s, cap(q, vec2<f32>(-0.2, 0.45), vec2<f32>(-0.22, 0.04 + max(step0, 0.0)), 0.13), vec2<f32>(-0.2, 0.25), q, 5.0);
  s = blob(s, cap(q, vec2<f32>(0.2, 0.45), vec2<f32>(0.22, 0.04 + max(-step0, 0.0)), 0.13), vec2<f32>(0.2, 0.25), q, 5.0);
  return s;
}
// A flame's shape: a teardrop that licks upward.
fn flame(q: vec2<f32>, t: f32, seed: f32) -> f32 {
  let y = q.y;
  let x = q.x + 0.06 * sin(y * 7.0 - t * 9.0 + seed) * y;
  let w = 0.2 * sqrt(max(y, 0.0)) * smoothstep(0.9, 0.2, y);
  return abs(x) - w;
}
fn shade(base: vec3<f32>, wp: vec3<f32>, n: vec3<f32>, rd: vec3<f32>) -> vec3<f32> {
  var col = base * KEY_COLOR * max(dot(n, KEY), 0.0) * 1.4;
  col += base * SKY * (0.7 + 0.3 * n.y);
  col += base * FILL_COLOR * clamp(dot(n, FILL_DIR) * 0.5 + 0.5, 0.0, 1.0);
  let rim = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 2.0);
  col += base * RIM_COLOR * RIM * rim * (0.4 + 0.6 * max(dot(n, RIM_DIR), 0.0));
  for (var k = 0; k < 4; k++) {
    let b = BRAZIER[k];
    col += base * pool(wp, n, vec3<f32>(b.x, groundAt(b) + 1.25, b.y), vec3<f32>(1.0, 0.42, 0.13) * 4.5 * flicker(f32(k)), 5.5);
  }
  col += base * pool(wp, n, ALTAR + vec3<f32>(0.0, 0.95, 0.0), vec3<f32>(1.0, 0.55, 0.2) * 3.0 * flicker(7.0), 4.5);
  col += base * pool(wp, n, lantern(), vec3<f32>(1.0, 0.7, 0.38) * 3.5, 6.0);
  return col;
}
@fragment fn fs(v: Card) -> @location(0) vec4<f32> {
  let i = i32(v.id);
  let foot = cardFoot(i); let size = cardSize(i);
  let t = u[3].x;
  let px = fwidth(v.q.y) * 1.2;
  let rd = normalize(u[2].xyz);
  let right = rightAxis();
  let wp = foot.xyz + right * v.q.x + vec3<f32>(0.0, v.q.y, 0.0);
  let behind = textureLoad(t1, vec2<i32>(v.p.xy), 0);
  if (depthOf(wp) > behind.a + MARGIN) { discard; }
  var rgb = vec3<f32>(0.0); var a = 0.0;
  if (foot.w == 3.0) {
    // A flame and its halo, additive in spirit: bright where the core sits.
    let d = flame(v.q, t, size.z);
    let core = 1.0 - smoothstep(-px, px, d);
    let hot = smoothstep(0.0, -0.12, d) * smoothstep(0.9, 0.1, v.q.y);
    let halo = exp(-length((v.q - vec2<f32>(0.0, 0.3)) / vec2<f32>(0.75, 0.9)) * 3.0) * 0.55 * flicker(size.z);
    let spark = smoothstep(0.035, 0.0, length(vec2<f32>(v.q.x - 0.25 * sin(t * 2.0 + size.z * 3.0), fract(v.q.y * 0.6 - t * 0.7 + size.z * 0.37) * 1.6 - 0.8))) * step(0.9, v.q.y);
    rgb = mix(vec3<f32>(1.0, 0.45, 0.1), vec3<f32>(1.0, 0.93, 0.65), hot) * core + vec3<f32>(1.0, 0.5, 0.15) * (halo + spark);
    a = clamp(core + halo + spark, 0.0, 1.0);
    rgb = rgb / max(a, 1e-3);
    return vec4<f32>(tone(rgb * 1.4), a * size.w);
  }
  var s: Shape;
  if (foot.w == 2.0) { s = golem(v.q, t, size.z); } else { s = wanderer(v.q, t, select(0.0, 1.0, walking())); }
  let cov = 1.0 - smoothstep(-px, px, s.d);
  // The rounded normal: flat in the middle, turned out to the side near the edge.
  let edge = clamp(1.0 + s.d / 0.14, 0.0, 1.0);
  let side = normalize(s.n + vec2<f32>(1e-4)) * edge * 0.92;
  let toward = -rd;
  let n = normalize(right * side.x + vec3<f32>(0.0, side.y, 0.0) + toward * sqrt(max(1.0 - dot(side, side), 0.02)));
  var base = vec3<f32>(0.2, 0.22, 0.28); var emit = vec3<f32>(0.0);
  if (s.m == 2.0) {
    base = vec3<f32>(0.008); emit = vec3<f32>(0.9, 0.45, 0.18) * 0.18 * smoothstep(1.56, 1.4, v.q.y);
    emit += vec3<f32>(0.75, 0.9, 1.0) * 2.0 * smoothstep(0.016, 0.006, min(length(v.q - vec2<f32>(0.03, 1.51)), length(v.q - vec2<f32>(0.1, 1.51))));
  }
  if (s.m == 3.0) { base = vec3<f32>(0.35, 0.22, 0.12); }
  if (s.m == 4.0) { base = vec3<f32>(0.0); emit = vec3<f32>(1.0, 0.62, 0.26) * (1.1 + 1.4 * smoothstep(0.1, 0.0, length(v.q - vec2<f32>(0.42, 1.9)))); }
  if (s.m == 1.0 || s.m == 6.0) {
    // Heavy wool, near black teal, a shade lighter at the shoulders, with a rust band at the hem.
    base = mix(vec3<f32>(0.045, 0.06, 0.07), vec3<f32>(0.08, 0.1, 0.11), smoothstep(0.2, 1.4, v.q.y));
    base *= 0.75 + 0.25 * sin(v.q.x * 17.0 + v.q.y * 1.5) * smoothstep(1.3, 0.3, v.q.y) + 0.25;
    base = mix(base, vec3<f32>(0.16, 0.065, 0.04), smoothstep(0.16, 0.13, v.q.y) * step(v.q.x * v.q.x, 0.2));
  }
  if (s.m == 5.0) {
    // Slag: dark crust broken by glowing cracks round a hot core in the chest.
    let crack = abs(sin(v.q.x * 13.0 + sin(v.q.y * 9.0 + size.z) * 2.0) * sin(v.q.y * 11.0 - v.q.x * 3.0));
    let heat = exp(-length((v.q - vec2<f32>(0.0, 0.9)) / vec2<f32>(0.28, 0.24)) * 2.0);
    base = vec3<f32>(0.16, 0.13, 0.12);
    emit = vec3<f32>(1.0, 0.3, 0.05) * (smoothstep(0.06, 0.0, crack) * 0.5 + heat * 1.3) * flicker(size.z + 2.0);
    let eye = smoothstep(0.045, 0.02, min(length(v.q - vec2<f32>(-0.06, 1.44)), length(v.q - vec2<f32>(0.14, 1.44))));
    emit += vec3<f32>(1.0, 0.75, 0.3) * eye * 4.0;
  }
  var col = shade(base, wp, n, rd) + emit;
  // The figure sinks into the haze no differently from the ground under it.
  if (foot.w == 1.0) {
    // A ghost is cool and darkens with its age: ghost 3 is the oldest.
    col = mix(vec3<f32>(0.3, 0.55, 1.0) * 0.6, col * vec3<f32>(0.6, 0.8, 1.2), 0.35) + vec3<f32>(0.1, 0.2, 0.5) * edge;
    col *= 1.15 - 0.25 * size.z;
  }
  if (foot.w == 0.0 && (s.m == 1.0 || s.m == 6.0)) {
    // Moonlight edges the side away from the lantern and the hood's crown; the lantern warms the near side.
    let moon = max(smoothstep(0.1, -0.45, side.x), smoothstep(0.35, 0.85, side.y) * 0.7);
    col += vec3<f32>(0.55, 0.72, 1.0) * pow(edge, 5.0) * moon * 0.55 * RIM;
    col += vec3<f32>(1.0, 0.52, 0.2) * pow(edge, 2.0) * smoothstep(0.0, 0.5, side.x) * smoothstep(0.5, 1.7, v.q.y) * 0.3;
  }
  var lantern = vec3<f32>(0.0);
  if (foot.w == 0.0) {
    let lq = v.q - vec2<f32>(0.42, 1.92);
    lantern = vec3<f32>(1.0, 0.55, 0.2) * (exp(-length(lq) * 4.5) * 0.9 + exp(-length(lq) * 14.0) * 0.6);
  }
  rgb = tone(col) + lantern * (1.0 - cov * 0.4);
  a = max(cov, clamp(length(lantern) * 1.2, 0.0, 1.0)) * size.w;
  if (foot.w == 2.0) {
    let g = exp(-length((v.q - vec2<f32>(0.0, 0.9)) / vec2<f32>(0.9, 0.8)) * 2.5) * 0.35 * (1.0 - cov);
    rgb = mix(rgb, vec3<f32>(1.0, 0.4, 0.1), g / max(a + g, 1e-3)); a = clamp(a + g, 0.0, 1.0);
  }
  return vec4<f32>(rgb, clamp(a, 0.0, 1.0));
}
`

/** The grade: a gentle vignette and a lift of the shadows toward the dusk's violet. */
const GRADE: string = `
@fragment fn fs(v: Full) -> @location(0) vec4<f32> {
  let c = textureLoad(t1, vec2<i32>(v.p.xy), 0);
  let uv = v.p.xy / u[0].zw;
  let r = length((uv - 0.5) * vec2<f32>(1.0, 0.75));
  let vig = 1.0 - 0.5 * smoothstep(0.3, 0.85, r);
  let lum = dot(c.rgb, vec3<f32>(0.3, 0.55, 0.15));
  let lift = vec3<f32>(0.01, 0.012, 0.024) * (1.0 - smoothstep(0.0, 0.4, lum));
  let s = clamp(c.rgb, vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(mix(s, s * s * (3.0 - 2.0 * s), 0.3) * vig + lift, c.a);
}
`

// The uniforms every pass but the ranking reads: rows 0 and 1 project, row 2
// gives depth, row 3 carries the time, the wanderer and the dash.
const UNIFORM_HEAD: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 4>;
`
// The texture the copy, the cards and the grade read.
const TEXTURE_HEAD: string = `
@group(0) @binding(1) var t1: texture_2d<f32>;
`
// The ranking's view of the uniforms and the order it writes, back to front.
const RANK_HEAD: string = `
@group(0) @binding(8) var<uniform> u: array<vec4<f32>, 4>;
@group(0) @binding(0) var<storage, read_write> order: array<u32>;
`
// The cards' view of that order.
const ORDER_HEAD: string = `
@group(0) @binding(6) var<storage, read> order: array<u32>;
`
// The fullscreen triangle, with the pixel's place in device coordinates.
const FULLSCREEN: string = `
struct Full { @builtin(position) p: vec4<f32>, @location(0) ndc: vec2<f32> }
@vertex fn vs(@builtin(vertex_index) i: u32) -> Full {
  let x = f32((i << 1u) & 2u); let y = f32(i & 2u);
  var o: Full;
  o.p = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  o.ndc = o.p.xy;
  return o;
}
`

// The shader, target, storage and compute ids: set, copy, cards, grade, the
// copy's target, the order, the ranking.
const IDS = new Int32Array(7)
// The wanderer: 0 x, 1 z, 2 heading, 3 dash time left, 4 cooldown, 5 6 the
// click target, 7 whether one is set, 8 whether walking, 9 a dash asked for,
// 10 11 the walk keys' axes, 12 metres walked, 13 metres dashed, 14 seconds
// since the last dash began (-1 once its trail is over), 15 metres it has gone.
const HERO = new Float64Array(16)
// 1 while a --view pose holds the wanderer still: shrineView sets it,
// shrineReset clears it, and shrineStep does nothing while it is set, so a
// pose's frame does not hang on how many steps the run's wall clock took.
const POSED = new Float64Array(1)
// The camera: 0 1 the lead, 2 3 its velocity, 4 5 the cursor's ground offset,
// 6 the clock, 7 8 the window's size, 9 the cursor's last x, 10 its y.
const CAM = new Float64Array(11)
// The uniforms, as the shaders read them.
const UNIFORMS = new Float64Array(16)
// The camera's axes: 0..2 forward, 3..5 right, 6..8 up.
const AXES = new Float64Array(9)

const clamp = (x: f64, lo: f64, hi: f64): f64 => Math.min(Math.max(x, lo), hi)

/** Fills AXES from the fixed pitch and yaw. */
const axes = (): void => {
  const cp: f64 = Math.cos(PITCH)
  const fx: f64 = Math.sin(YAW) * cp
  const fy: f64 = -Math.sin(PITCH)
  const fz: f64 = Math.cos(YAW) * cp
  const flat: f64 = Math.sqrt(fx * fx + fz * fz)
  const rx: f64 = fz / flat
  const rz: f64 = -fx / flat
  AXES[0] = fx
  AXES[1] = fy
  AXES[2] = fz
  AXES[3] = rx
  AXES[4] = 0.0
  AXES[5] = rz
  AXES[6] = fy * rz
  AXES[7] = fz * rx - fx * rz
  AXES[8] = -fy * rx
}

/** Compiles `wgsl` as a shader drawing into the scene's format and returns its id. */
const build = (wgsl: string): i32 => gfxShader(wgsl, GFX_FORMAT_SCENE)

/**
 * Makes the shrine's four shaders, the ranking's compute shader, the storage
 * it ranks into and the target the cards test against; call it from the
 * app's setup, after `shrineReset` or `shrineView` placed the wanderer. The
 * WGSL is joined here, so this allocates; nothing after it does.
 *
 * @returns how many bytes of WGSL the five shaders hold
 */
export const shrineSetup = (): i32 => {
  axes()
  const set: string = UNIFORM_HEAD + FULLSCREEN + COMMON + LIGHT + SET + SET_MAIN
  const copy: string = TEXTURE_HEAD + FULLSCREEN + COPY
  const cards: string = UNIFORM_HEAD + TEXTURE_HEAD + ORDER_HEAD + COMMON + LIGHT + CARDS
  const ranks: string = RANK_HEAD + COMMON + RANK
  const grade: string = UNIFORM_HEAD + TEXTURE_HEAD + FULLSCREEN + GRADE
  IDS[0] = build(set)
  IDS[1] = build(copy)
  IDS[2] = gfxShaderBlend(cards, GFX_FORMAT_SCENE, GFX_BLEND_ALPHA)
  IDS[3] = build(grade)
  IDS[4] = gfxTargetScaled(1, GFX_FORMAT_SCENE)
  IDS[5] = gfxStorage(SHRINE_CARDS * 4)
  IDS[6] = gfxCompute(ranks, "rank")
  return toI32(
    toF64(set.length) + toF64(copy.length) + toF64(cards.length) + toF64(ranks.length) + toF64(grade.length)
  )
}

/** Puts the wanderer back at the court's front, facing the dais, with the camera centred. */
export const shrineReset = (): void => {
  for (let i: i32 = 0; i < 16; i++) {
    HERO[i] = 0.0
  }
  HERO[14] = -1.0
  for (let i: i32 = 0; i < 11; i++) {
    CAM[i] = 0.0
  }
  POSED[0] = 0.0
  HERO[0] = -2.2
  CAM[9] = -1.0
  HERO[1] = -2.6
  HERO[2] = Math.PI * 0.25
  CAM[7] = 960.0
  CAM[8] = 540.0
}

/**
 * The window's size, for a click before the input has reported one.
 *
 * @param width the window's width in pixels
 * @param height its height
 */
export const shrineSize = (width: i32, height: i32): void => {
  CAM[7] = toF64(width)
  CAM[8] = toF64(height)
}

/**
 * Stands the wanderer for a picture: 0 idle in the court, 1 behind the
 * pillar at the front right, 2 mid-dash, 3 by the west brazier with golems
 * near, 4 in front of the same pillar as 1; any other number does nothing.
 * The pose holds: shrineStep leaves the wanderer and the camera where it put
 * them until shrineReset.
 *
 * @param view the pose
 */
export const shrineView = (view: i32): void => {
  if (view < 0 || view > 4) {
    return
  }
  shrineReset()
  const xs: f64[] = [-2.2, 3.2, 3.6, -4.9, 1.8]
  const zs: f64[] = [-2.6, -3.8, -6.0, -3.6, -5.2]
  HERO[0] = xs[view]
  HERO[1] = zs[view]
  if (view === 2) {
    // 0.17 s into the dash, so all three ghosts stand on the path behind.
    HERO[2] = -Math.PI * 0.25
    HERO[3] = DASH_TIME - 0.17
    HERO[4] = DASH_COOLDOWN + 0.17
    HERO[14] = 0.17
    HERO[15] = DASH_SPEED * 0.17
  }
  if (view === 3) {
    HERO[2] = Math.PI * 1.1
  }
  POSED[0] = 1.0
}

/** Pushes the wanderer out of the pillars, braziers and altar, and keeps them inside the walls. */
const collide = (): void => {
  for (let k: i32 = 0; k < 10; k++) {
    const cx: f64 = k < 6 ? PILLARS[k * 2] : BRAZIERS[(k - 6) * 2]
    const cz: f64 = k < 6 ? PILLARS[k * 2 + 1] : BRAZIERS[(k - 6) * 2 + 1]
    const dx: f64 = HERO[0] - cx
    const dz: f64 = HERO[1] - cz
    const d: f64 = Math.sqrt(dx * dx + dz * dz)
    const r: f64 = 0.42 + BODY
    if (d < r && d > 1e-6) {
      HERO[0] = cx + (dx / d) * r
      HERO[1] = cz + (dz / d) * r
    }
  }
  const ax: f64 = HERO[0] - DAIS_X
  const az: f64 = HERO[1] - DAIS_Z
  const reach: f64 = 0.55 + BODY
  if (Math.abs(ax) < reach && Math.abs(az) < reach) {
    if (Math.abs(ax) > Math.abs(az)) {
      HERO[0] = DAIS_X + (ax < 0.0 ? -reach : reach)
    } else {
      HERO[1] = DAIS_Z + (az < 0.0 ? -reach : reach)
    }
  }
  HERO[0] = clamp(HERO[0], -7.4, 7.75 - BODY)
  HERO[1] = clamp(HERO[1], -7.4, 7.75 - BODY)
}

/** The cursor's ground point less the camera's target, into CAM[4] and CAM[5]; 0 with no cursor yet. */
const cursorGround = (): void => {
  if (CAM[9] < 0.0 || CAM[7] <= 0.0 || CAM[8] <= 0.0) {
    CAM[4] = 0.0
    CAM[5] = 0.0
    return
  }
  const nx: f64 = (2.0 * CAM[9]) / CAM[7] - 1.0
  const ny: f64 = -((2.0 * CAM[10]) / CAM[8]) + 1.0
  const fit: f64 = portraitFit(CAM[7] / CAM[8])
  const a: f64 = (nx * ORTHO_HALF * (CAM[7] / CAM[8])) / fit
  const b: f64 = (ny * ORTHO_HALF) / fit
  const ox: f64 = AXES[3] * a + AXES[6] * b
  const oy: f64 = AXES[7] * b + 0.65
  const oz: f64 = AXES[5] * a + AXES[8] * b
  CAM[4] = ox - (AXES[0] * oy) / AXES[1]
  CAM[5] = oz - (AXES[2] * oy) / AXES[1]
}

/** 1 while arrow `special` or letter `code` (either case) is held, else 0. */
const held = (input: GfxInput, special: i32, code: i32): f64 =>
  input.isDown(special, 0) || input.isDown(KEY_CHAR, code) || input.isDown(KEY_CHAR, code - 32) ? 1.0 : 0.0

/**
 * Reads a step's input: WASD or the arrows walk, relative to the screen;
 * Space dashes; a left click walks to the ground under the cursor; the
 * cursor leads the camera.
 *
 * @param input the step's input
 */
export const shrineInput = (input: GfxInput): void => {
  if (input.width > 0 && input.height > 0) {
    CAM[7] = toF64(input.width)
    CAM[8] = toF64(input.height)
  }
  const events = input.step.events
  for (let i: i32 = 0; i < events.length; i++) {
    const e = events[i]
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      (e.key === KEY_SPACE || (e.key === KEY_CHAR && e.code === 32))
    ) {
      HERO[9] = 1.0
    }
    if (e.type === EVENT_MOUSE) {
      CAM[9] = toF64(input.mouseX)
      CAM[10] = toF64(input.mouseY)
      if (e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {
        cursorGround()
        HERO[5] = clamp(HERO[0] + CAM[0] + CAM[4], -7.4, 7.4)
        HERO[6] = clamp(HERO[1] + CAM[1] + CAM[5], -7.4, 7.4)
        HERO[7] = 1.0
      }
    }
  }
  HERO[10] = held(input, KEY_RIGHT, 100) - held(input, KEY_LEFT, 97)
  HERO[11] = held(input, KEY_UP, 119) - held(input, KEY_DOWN, 115)
}

/** Moves the wanderer `step` metres along heading `h`, and returns how far they really went. */
const move = (h: f64, step: f64): f64 => {
  const x: f64 = HERO[0]
  const z: f64 = HERO[1]
  HERO[0] = x + Math.cos(h) * step
  HERO[1] = z + Math.sin(h) * step
  collide()
  const dx: f64 = HERO[0] - x
  const dz: f64 = HERO[1] - z
  return Math.sqrt(dx * dx + dz * dz)
}

/**
 * Advances the wanderer and the camera's lead by `dt` seconds.
 *
 * @param dt the step's length in seconds
 */
export const shrineStep = (dt: f64): void => {
  if (POSED[0] !== 0.0) {
    return
  }
  if (HERO[9] !== 0.0 && HERO[4] <= 0.0) {
    HERO[3] = DASH_TIME
    HERO[4] = DASH_COOLDOWN + DASH_TIME
    HERO[7] = 0.0
    HERO[14] = 0.0
    HERO[15] = 0.0
  } else if (HERO[14] >= 0.0) {
    HERO[14] = HERO[14] + dt < DASH_TIME + DASH_TRAIL ? HERO[14] + dt : -1.0
  }
  HERO[9] = 0.0
  HERO[4] = Math.max(HERO[4] - dt, 0.0)
  HERO[8] = 0.0
  if (HERO[3] > 0.0) {
    const moved: f64 = move(HERO[2], DASH_SPEED * Math.min(dt, HERO[3]))
    HERO[13] += moved
    HERO[15] += moved
    HERO[3] = Math.max(HERO[3] - dt, 0.0)
  } else {
    const flat: f64 = Math.sqrt(AXES[0] * AXES[0] + AXES[2] * AXES[2])
    let dx: f64 = AXES[3] * HERO[10] + (AXES[0] / flat) * HERO[11]
    let dz: f64 = AXES[5] * HERO[10] + (AXES[2] / flat) * HERO[11]
    let far: f64 = WALK_SPEED * dt
    if (dx !== 0.0 || dz !== 0.0) {
      HERO[7] = 0.0
    } else if (HERO[7] !== 0.0) {
      dx = HERO[5] - HERO[0]
      dz = HERO[6] - HERO[1]
      const left: f64 = Math.sqrt(dx * dx + dz * dz)
      far = Math.min(far, left)
      if (left < ARRIVE) {
        HERO[7] = 0.0
        dx = 0.0
        dz = 0.0
      }
    }
    if (dx !== 0.0 || dz !== 0.0) {
      // The ghosts lie behind the wanderer on the dash's heading, so a walk ends them.
      HERO[14] = -1.0
      HERO[2] = Math.atan2(dz, dx)
      HERO[8] = 1.0
      const moved: f64 = move(HERO[2], far)
      HERO[12] += moved
    }
  }
  // The lead: a critically damped spring toward the cursor's offset, at most LEAD long.
  cursorGround()
  let tx: f64 = CAM[4] * 0.5
  let tz: f64 = CAM[5] * 0.5
  const tl: f64 = Math.sqrt(tx * tx + tz * tz)
  if (tl > LEAD) {
    tx = (tx / tl) * LEAD
    tz = (tz / tl) * LEAD
  }
  const w: f64 = LEAD_OMEGA
  CAM[2] += (w * w * (tx - CAM[0]) - 2.0 * w * CAM[2]) * dt
  CAM[3] += (w * w * (tz - CAM[1]) - 2.0 * w * CAM[3]) * dt
  CAM[0] += CAM[2] * dt
  CAM[1] += CAM[3] * dt
}

/**
 * Fills the projection and depth rows for a target `aspect` wide. They map
 * the view onto the whole of -1 to 1: under dynamic resolution the pass's
 * viewport already covers only the drawn corner, so the rows take no scale.
 */
const rows = (aspect: f64): void => {
  const tx: f64 = HERO[0] + CAM[0]
  const tz: f64 = HERO[1] + CAM[1]
  const ex: f64 = tx - DIST * AXES[0]
  const ey: f64 = -(DIST * AXES[1]) + 0.65
  const ez: f64 = tz - DIST * AXES[2]
  const fit: f64 = portraitFit(aspect)
  const a: f64 = (ORTHO_HALF_INV * fit) / aspect
  const b: f64 = ORTHO_HALF_INV * fit
  for (let i: i32 = 0; i < 4; i++) {
    const r: f64 = i < 3 ? AXES[3 + i] : -(ex * AXES[3] + ey * AXES[4] + ez * AXES[5])
    const up: f64 = i < 3 ? AXES[6 + i] : -(ex * AXES[6] + ey * AXES[7] + ez * AXES[8])
    UNIFORMS[i] = a * r
    UNIFORMS[4 + i] = b * up
    UNIFORMS[8 + i] = i < 3 ? AXES[i] : -(ex * AXES[0] + ey * AXES[1] + ez * AXES[2])
  }
}

/**
 * Sets the frame's clock and packs the wanderer for the shaders: their place,
 * their heading in 64ths of a turn, the last dash's length in tenths of a
 * metre and how far into its trail it is, and whether they walk.
 *
 * @param seconds the time the frame shows
 */
export const shrineCamera = (seconds: f64): void => {
  CAM[6] = seconds
  const turn: f64 = (Math.PI * 2.0) / 64.0
  const idx: f64 = ((Math.round(HERO[2] / turn) % 64.0) + 64.0) % 64.0
  const trail: f64 = HERO[14] >= 0.0 ? Math.min(HERO[14] / (DASH_TIME + DASH_TRAIL), 0.999) : 0.0
  const tenths: f64 = Math.floor(Math.min(HERO[15], 30.0) * 10.0 + 0.5)
  const packed: f64 = idx + 1.0 + tenths * 64.0 + trail
  UNIFORMS[12] = seconds % 600.0
  UNIFORMS[13] = HERO[0]
  UNIFORMS[14] = HERO[1]
  UNIFORMS[15] = HERO[8] !== 0.0 ? -packed : packed
}

/**
 * Records the shrine's frame: the ranking, the set into the scene, the copy
 * and the cards over it, and the grade back into the scene.
 */
export const shrineDraw = (): void => {
  rows(1.0)
  for (let i: i32 = 8; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDispatch(IDS[6], 1, 1, 1)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const scale: f64 = gfxPassScale()
  const width: f64 = Math.max(toF64(gfxPassWidth()), 1.0)
  const height: f64 = Math.max(toF64(gfxPassHeight()), 1.0)
  rows(width / height)
  for (let i: i32 = 0; i < 16; i++) {
    gfxUniform(i, UNIFORMS[i])
  }
  gfxDraw(IDS[0], 3)
  gfxPass(IDS[4], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, GFX_TARGET_SCENE)
  gfxDraw(IDS[1], 3)
  gfxStorageBind(IDS[5])
  gfxDrawInstanced(IDS[2], 6, SHRINE_CARDS)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, IDS[4])
  gfxUniform(2, Math.floor(width * scale))
  gfxUniform(3, Math.floor(height * scale))
  gfxDraw(IDS[3], 3)
}

/**
 * The wanderer's x in the court.
 *
 * @returns their x
 */
export const shrineHeroX = (): f64 => HERO[0]

/**
 * The wanderer's z in the court.
 *
 * @returns their z
 */
export const shrineHeroZ = (): f64 => HERO[1]

/**
 * How far the wanderer has walked since setup, in metres.
 *
 * @returns the distance
 */
export const shrineWalked = (): f64 => HERO[12]

/**
 * How far the wanderer has dashed since setup, in metres.
 *
 * @returns the distance
 */
export const shrineDashed = (): f64 => HERO[13]

/**
 * How far the camera leads the wanderer, toward the cursor.
 *
 * @returns the lead's length, in world units
 */
export const shrineLead = (): f64 => Math.sqrt(CAM[0] * CAM[0] + CAM[1] * CAM[1])

/**
 * How far the wanderer stands from the last ground point clicked.
 *
 * @returns the distance, or -1 before any click
 */
export const shrineClickError = (): f64 => {
  if (HERO[5] === 0.0 && HERO[6] === 0.0) {
    return -1.0
  }
  const dx: f64 = HERO[5] - HERO[0]
  const dz: f64 = HERO[6] - HERO[1]
  return Math.sqrt(dx * dx + dz * dz)
}
