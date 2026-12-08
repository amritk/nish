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
import type { GfxInput } from "nish/gfx/input"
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
const ORTHO_HALF: f64 = 5.6
/** How far the camera leads toward the cursor at most. */
const LEAD: f64 = 3.0
/** The lead spring's angular frequency, per second. */
const LEAD_OMEGA: f64 = 4.0
/** The wanderer's walking speed, units a second. */
const WALK_SPEED: f64 = 3.2
/** A dash's speed and length in seconds. */
const DASH_SPEED: f64 = 13.0
const DASH_TIME: f64 = 0.22
/** The time a dash takes to recharge, seconds. */
const DASH_COOLDOWN: f64 = 0.45
/** The wanderer's body radius against pillars and walls. */
const BODY: f64 = 0.32
/** How close a click target counts as arrived. */
const ARRIVE: f64 = 0.06

// The court's layout, shared by the TS step (collision) and the WGSL (the
// set, the figures' feet). Pillars are x, z pairs; the last is the broken one.
const PILLARS = new Float64Array([-4.5, -1.5, -4.5, 2.5, -1.5, 4.8, 2.5, -4.5, 4.8, -1.0, -1.0, -4.8])
const BRAZIERS = new Float64Array([-6.2, -2.5, -2.5, -6.2, 2.6, 6.9, 6.9, 2.6])
/** The dais's centre; its tiers step up toward the back corner. */
const DAIS_X: f64 = 5.2
const DAIS_Z: f64 = 5.2

/** The world's shared WGSL: the layout, the hash, the distance helpers, the figures' paths. */
const COMMON = `
const PI = 3.14159265;
const NEAR = 15.0;
const RANGE = 30.0;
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
// The dash packed in u[3].w: its sign whether the wanderer walks, its whole part
// the heading in 64ths of a turn plus one, its fraction how far a dash has to go.
fn heading() -> f32 { return (floor(abs(u[3].w)) - 1.0) * (2.0 * PI / 64.0); }
fn walking() -> bool { return u[3].w < 0.0; }
fn dashLeft() -> f32 { return fract(abs(u[3].w)); }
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
    let back = hero() - dir * (0.55 * f32(i)) * (0.35 + dashLeft());
    return vec4<f32>(back.x, groundAt(back), back.y, 1.0);
  }
  if (i < 10) { let g = golemAt(i - 4, t); return vec4<f32>(g.x, groundAt(g), g.y, 2.0); }
  if (i < 14) { let b = BRAZIER[i - 10]; return vec4<f32>(b.x, groundAt(b) + 0.95, b.y, 3.0); }
  return vec4<f32>(ALTAR.x, ALTAR.y + 0.45, ALTAR.z, 3.0);
}
fn cardSize(i: i32) -> vec4<f32> {
  if (i == 0) { return vec4<f32>(0.95, 2.3, 0.0, 1.0); }
  if (i < 4) { return vec4<f32>(0.95, 2.3, f32(i), select(0.0, dashLeft() * (1.0 - 0.22 * f32(i)) * 3.2, dashLeft() > 0.0)); }
  if (i < 10) { return vec4<f32>(0.95, 1.9, f32(i), 1.0); }
  if (i < 14) { return vec4<f32>(0.9, 1.9, f32(i), 1.0); }
  return vec4<f32>(0.7, 1.4, 14.0, 1.0);
}
// The world's right and up axes, from the projection rows.
fn rightAxis() -> vec3<f32> { return normalize(u[0].xyz); }
`
