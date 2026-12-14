// smoke: skip a module of the trails demo, with no main: trails.ts runs it
// The neon trails' drawing: a 3D arena drawn into a float target with depth,
// a five-level bloom over it, and one final pass that tone-maps the sum into
// the scene, where the HUD's sprites go over it. Nothing here steps the game:
// a frame reads trails-game.ts's tables and blends the last two steps by the
// step fraction.
//
// The frame, 15 draws whatever the round holds:
//
//   scene   the sky, the floor, the blocks and walls (one instanced draw),
//           the runners (one), the trails (one), into HDR at the window's
//           size with depth
//   down    five 13-tap downsamples, to a half, a quarter, ... a 32nd of the
//           window; the first keeps only what is brighter than THRESHOLD
//   up      four tent upsamples, each added to the level above
//   final   the HDR scene plus the bloom, through the ACES curve, sRGB
//           encoded once: by the scene target when its format is sRGB, by
//           the shader when it is not
//
// Colours are linear and unbounded until the final pass: a surface is 0 to
// 1, and what glows (grid lines, trims, pads, trails) is 1.5 to 4, which is
// what the threshold lets through to the bloom.
//
// The blocks, walls and runners are rows of one storage buffer, and the
// trails rows of another: a ring of TRAILS_RING segments a runner. A segment
// the game appends is written once, with one `gfxStorageWrite` of its 8
// floats at its own byte offset, and never again: the shader works a
// segment's growth, its fade and whether it belongs to this round from the
// row and the frame's uniform. Every buffer, target and shader is made in
// `trailsDrawSetup`; a frame makes none.
import { GFX_DEVICE_PAD, GFX_DEVICE_TOUCH } from "nish/gfx/actions"
import { mat4LookAt, mat4Multiply, mat4Perspective } from "nish/gfx/mat4"
import {
  GFX_BLEND_ADD,
  GFX_BLEND_NONE,
  GFX_DEPTH_OFF,
  GFX_DEPTH_TEST,
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_RGBA16F,
  GFX_FORMAT_RGBA8_SRGB,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_LOAD_KEEP,
  GFX_PASS_STATE,
  GFX_TARGET_SCENE,
  gfxBind,
  gfxDraw,
  gfxDrawInstanced,
  gfxPass,
  gfxPassHeight,
  gfxPassWidth,
  gfxShaderBlend,
  gfxShaderDepth,
  gfxStorage,
  gfxStorageBind,
  gfxStorageWrite,
  gfxTargetScaled,
  gfxTargetScaledDepth,
  gfxUniform,
} from "nish/gfx/pass"
import { Sprite, SpriteBatch } from "nish/gfx/sprite"
import {
  CAM,
  CAM_PREV,
  CAM_YAW,
  EPOCH,
  PROP_H,
  PROP_TINT,
  PROP_WORDS,
  PROP_X,
  PROP_Z,
  PROPS,
  R_ALIVE,
  R_DEAD,
  R_DIR,
  R_SERIAL,
  RUN,
  RUN_BEST,
  RUN_FLASH,
  RUN_OVER,
  RUN_ROUND,
  RUN_SCORE,
  RUN_STEPS,
  RUNNER_WORDS,
  RUNNERS,
  SEG_BIRTH,
  SEG_WORDS,
  SEG_X0,
  SEG_X1,
  SEG_Z0,
  SEG_Z1,
  SEGS,
  TRAILS_PROPS,
  TRAILS_RING,
  TRAILS_RUNNERS,
  trailsRunnerX,
  trailsRunnerZ,
} from "./trails-game.ts"

// The luminance a pixel must pass to reach the bloom: surfaces stay under it.
const THRESHOLD: f64 = 1.0
// The fog's density a world unit: the far wall keeps about a third of its colour.
const FOG: f64 = 0.018
// The slot of GFX_PASS_STATE that holds the scene target's format.
const SCENE_FORMAT_AT: i32 = 9
// The floats of a storage row, of either buffer, and its bytes.
const ROW_FLOATS: i32 = 8
const ROW_BYTES: i32 = 32
// The instance buffer's rows: the blocks, the four walls, then the runners.
const WALLS: i32 = 4
const BOX_ROWS: i32 = 16 // TRAILS_PROPS + WALLS
const RUNNER_ROW: i32 = 16
const INSTANCE_ROWS: i32 = 20
// The trail buffer's rows: a ring a runner.
const TRAIL_ROWS: i32 = 384 // TRAILS_RUNNERS * TRAILS_RING
// The most segments a frame writes: a frame after a long stall catches up over the next ones.
const WRITES_MOST: i32 = 32
// The bloom's levels.
const LEVELS: i32 = 5
// The camera: behind and above the player's runner, looking ahead of it.
const EYE_BACK: f64 = 8.0
const EYE_UP: f64 = 5.0
const LOOK_AHEAD: f64 = 4.0
const LOOK_UP: f64 = 0.5
const TAN_HALF_FOV: f64 = 0.57735
const NEAR: f64 = 0.1
const FAR: f64 = 400.0
// The steps the crash flash lasts.
const FLASH_STEPS: f64 = 20.0
// The linear grey `trailsDrawGrey` fills the scene with: under THRESHOLD, so the bloom adds nothing to it.
const GREY: f64 = 0.18

// hud.ts's font: 16 glyphs a row of 6 by 8 texels in a 96 by 32 texture,
// bytes 32 to 95, with `?` for any other.
const FONT_CELL_W: f64 = 6.0
const FONT_CELL_H: f64 = 8.0
const FONT_FIRST: i32 = 32
const FONT_LAST: i32 = 95
const FONT_UNKNOWN: i32 = 63

// IDS: what setup made, -1 before it.
const ID_HDR: i32 = 0
const ID_BLOOM: i32 = 1 // and the four after it
const ID_SKY: i32 = 6
const ID_FLOOR: i32 = 7
const ID_BOXES: i32 = 8
const ID_RUNNERS: i32 = 9
const ID_TRAILS: i32 = 10
const ID_DOWN: i32 = 11
const ID_UP: i32 = 12
const ID_FINAL: i32 = 13
const ID_INSTANCES: i32 = 14
const ID_SEGMENTS: i32 = 15
const ID_FONT: i32 = 16
const IDS = new Int32Array(17)

// DRAW: [EPOCH_SENT] the round whose blocks the instance buffer holds,
// [GREY_ON] 1 while the scene is the flat grey, then the last frame's counts.
const D_EPOCH_SENT: i32 = 0
const D_GREY_ON: i32 = 1
const D_TRAIL_WRITES: i32 = 2
const D_TRAIL_FLOATS: i32 = 3
const D_WRITE_MOST: i32 = 4
const D_LAST_OFFSET: i32 = 5
const DRAW = new Float64Array(6)

// The segments of each runner's trail the GPU holds: its serial at the last write.
const WRITTEN = new Float64Array(4)

/** TRAILS_HUD: the last device used, a `GFX_DEVICE_` value. */
export const HUD_DEVICE: i32 = 0
/** TRAILS_HUD: 1 while the game is paused. */
export const HUD_PAUSED: i32 = 1
/** TRAILS_HUD: 1 while the sound is muted. */
export const HUD_MUTED: i32 = 2
/** What the HUD shows that the game does not hold, at the `HUD_` indices: trails-run.ts fills it. */
export const TRAILS_HUD = new Float64Array(3)

// The matrices, and the rows a write sends: made once here, so a frame makes no array of its own.
const PROJECTION = new Float32Array(16)
const VIEW = new Float32Array(16)
const VIEW_PROJECTION = new Float32Array(16)
const BOXES = new Float32Array(128) // BOX_ROWS * ROW_FLOATS
const RUNNER_ROWS = new Float32Array(32) // TRAILS_RUNNERS * ROW_FLOATS
const SEGMENT = new Float32Array(8) // ROW_FLOATS

// The frame's uniform, and what every scene shader shares: the runners'
// colours, the fog, and a cube's 36 vertices from the vertex index.
const COMMON: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
const HORIZON = vec3<f32>(0.085, 0.022, 0.11);
const LIGHT = vec3<f32>(0.38, 0.82, 0.43);
fn viewProjection() -> mat4x4<f32> {
  return mat4x4<f32>(u[0], u[1], u[2], u[3]);
}
fn tint(i: u32) -> vec3<f32> {
  var tints = array<vec3<f32>, 4>(vec3<f32>(0.1, 0.9, 1.0), vec3<f32>(1.0, 0.2, 0.8),
    vec3<f32>(1.0, 0.6, 0.1), vec3<f32>(0.5, 1.0, 0.2));
  return tints[i % 4u];
}
fn fogged(colour: vec3<f32>, world: vec3<f32>) -> vec3<f32> {
  return mix(HORIZON, colour, exp(-u[5].y * distance(world, u[4].xyz)));
}
// A soft band of light: none at 0, all at 1, none again from 2. A lit shape
// is dark at its own outline, so that an outline one adapter draws a pixel
// from where another does moves no bright pixel.
fn band(x: f32) -> f32 {
  return smoothstep(0.0, 1.0, x) * (1.0 - smoothstep(1.0, 2.0, x));
}
fn corner(v: u32) -> vec2<f32> {
  var corners = array<vec2<f32>, 6>(vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0),
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0));
  return corners[v % 6u];
}
fn cubeNormal(v: u32) -> vec3<f32> {
  let face = v / 6u;
  let s = 1.0 - 2.0 * f32(face & 1u);
  let axis = face / 2u;
  if (axis == 0u) {
    return vec3<f32>(s, 0.0, 0.0);
  }
  if (axis == 1u) {
    return vec3<f32>(0.0, s, 0.0);
  }
  return vec3<f32>(0.0, 0.0, s);
}
fn cube(v: u32) -> vec3<f32> {
  let c = corner(v);
  let n = cubeNormal(v);
  if (n.x != 0.0) {
    return vec3<f32>(n.x, c.x, c.y);
  }
  if (n.y != 0.0) {
    return vec3<f32>(c.x, n.y, c.y);
  }
  return vec3<f32>(c.x, c.y, n.z);
}
`

// The sky: a gradient by the view ray's elevation, from the horizon's glow
// (the fog's colour, so the floor fades into it) up to a near-black zenith.
const SKY: string = `
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) ndc: vec2<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  var out: Out;
  out.pos = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.ndc = out.pos.xy;
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let elevation = max(u[7].z + atan(in.ndc.y * u[7].w), 0.0);
  let zenith = vec3<f32>(0.004, 0.008, 0.03);
  let band = exp(-elevation * 5.0);
  let colour = mix(zenith, HORIZON, band) + vec3<f32>(0.5, 0.12, 0.3) * exp(-elevation * 22.0) * (1.0 - exp(-elevation * 50.0)) * 0.6;
  return vec4<f32>(colour, 1.0);
}
`

// The floor: one quad far past the arena. Inside the arena, a line a cell
// and a brighter one every four, each a pixel wide at any distance, a ring
// at each runner's start, and a grain a texel of an eighth of a cell;
// outside it, near black. Fog over all of it. A pixel's place on the floor
// is solved from the view and the pixel (ground), its width in cells is the
// next pixel's place less its own, and the grain is an integer hash: a place
// interpolated across a quad this large, fwidth and sin are each answered
// differently by different adapters, which put line pixels and grain texels
// more than 128 of 255 apart between a browser's frame and a native one.
const FLOOR: string = `
@vertex fn vs(@builtin(vertex_index) v: u32) -> @builtin(position) vec4<f32> {
  let p = corner(v) * 200.0;
  return viewProjection() * vec4<f32>(p.x, 0.0, p.y, 1.0);
}
fn ground(pixel: vec2<f32>) -> vec2<f32> {
  let m = viewProjection();
  let n = vec2<f32>(pixel.x / u[7].x * 2.0 - 1.0, 1.0 - pixel.y / u[7].y * 2.0);
  let x = m[0].xy - n * m[0].w;
  let z = m[2].xy - n * m[2].w;
  let k = n * m[3].w - m[3].xy;
  let det = x.x * z.y - x.y * z.x;
  return vec2<f32>(k.x * z.y - k.y * z.x, x.x * k.y - x.y * k.x) / det;
}
fn lines(p: vec2<f32>, w: vec2<f32>) -> f32 {
  let g = abs(fract(p - 0.5) - 0.5) / max(w, vec2<f32>(0.0001));
  let line = 1.0 - min(min(g.x, g.y), 1.0);
  return line * (1.0 - smoothstep(0.25, 0.7, max(w.x, w.y)));
}
fn grain(p: vec2<f32>) -> f32 {
  let cell = vec2<i32>(floor(p * 8.0));
  var h = bitcast<u32>(cell.x) * 374761393u + bitcast<u32>(cell.y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return f32((h ^ (h >> 16u)) & 1023u) / 1023.0 - 0.5;
}
fn pad(p: vec2<f32>, at: vec2<f32>, w: f32) -> f32 {
  let d = abs(distance(p, at) - 1.15);
  return 1.0 - smoothstep(0.05, 0.05 + max(w, 0.02) * 1.5, d);
}
@fragment fn fs(@builtin(position) at: vec4<f32>) -> @location(0) vec4<f32> {
  let p = ground(at.xy);
  let w = abs(ground(at.xy + vec2<f32>(1.0, 0.0)) - p) + abs(ground(at.xy + vec2<f32>(0.0, 1.0)) - p);
  let inside = step(max(abs(p.x), abs(p.y)), 24.0);
  var colour = vec3<f32>(0.012, 0.016, 0.03) * (1.0 + grain(p) * 0.6) * (0.25 + 0.75 * inside);
  let fine = lines(p, w);
  let coarse = lines(p * 0.25, w * 0.25);
  colour += vec3<f32>(0.07, 0.33, 0.9) * (fine * 1.5 + coarse * 2.5) * inside;
  let wide = max(w.x, w.y);
  colour += tint(0u) * pad(p, vec2<f32>(0.5, -18.5), wide) * 2.0;
  colour += tint(1u) * pad(p, vec2<f32>(18.5, 0.5), wide) * 2.0;
  colour += tint(2u) * pad(p, vec2<f32>(-0.5, 18.5), wide) * 2.0;
  colour += tint(3u) * pad(p, vec2<f32>(-18.5, -0.5), wide) * 2.0;
  return vec4<f32>(fogged(colour, vec3<f32>(p.x, 0.0, p.y)), 1.0);
}
`

// The blocks and the walls: a row is the centre (x, z), the half sizes
// (x, z), the height, a tint from 0 to 1 and a kind (1 for a wall). A lit
// dark box with a glowing trim round its top; a row of no height is off the
// screen.
const BOXES_WGSL: string = `
@group(0) @binding(6) var<storage, read> vals: array<f32>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) local: vec3<f32>,
  @location(3) box: vec4<f32>,
};
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  let at = i * 8u;
  let half = vec2<f32>(vals[at + 2u], vals[at + 3u]);
  let height = vals[at + 4u];
  let c = cube(v);
  let world = vec3<f32>(vals[at] + c.x * half.x, (c.y * 0.5 + 0.5) * height, vals[at + 1u] + c.z * half.y);
  var out: Out;
  out.pos = viewProjection() * vec4<f32>(world, 1.0);
  if (height <= 0.0) {
    out.pos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
  }
  out.world = world;
  out.normal = cubeNormal(v);
  out.local = c * vec3<f32>(half.x, 1.0, half.y);
  out.box = vec4<f32>(half, height, vals[at + 5u] + 2.0 * vals[at + 6u]);
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let wall = step(1.5, in.box.w);
  let shade = in.box.w - 2.0 * wall;
  let lit = 0.3 + 0.7 * max(dot(in.normal, LIGHT), 0.0);
  var colour = mix(vec3<f32>(0.05, 0.06, 0.11), vec3<f32>(0.11, 0.07, 0.13), shade) * lit;
  let glow = mix(mix(vec3<f32>(0.1, 0.6, 1.0), vec3<f32>(1.0, 0.25, 0.7), shade), vec3<f32>(0.15, 0.45, 1.0), wall);
  // The trim: a band under the top on a side, the rim on the top, each dark
  // at the box's own edge (band).
  let edge = min(in.box.x - abs(in.local.x), in.box.y - abs(in.local.z));
  // Never under a pixel and a half wide, and as much dimmer as it is wider:
  // a far trim is a faint line both adapters draw, not a row one of them lights.
  let wide = max(0.09, 3.0 * distance(in.world, u[4].xyz) * u[7].w / u[7].y);
  let side = band((in.box.z - in.world.y) / wide) * (1.0 - abs(in.normal.y));
  let top = band(edge / wide) * max(in.normal.y, 0.0);
  colour += glow * 2.6 * max(side, top) * 0.09 / wide;
  return vec4<f32>(fogged(colour, in.world), 1.0);
}
`

// The runners: a row, after the boxes' 16, is the place (x, z), the heading
// (x, z), 1 while it runs and its colour's index. A low wedge, its top lit in
// the runner's colour.
const RUNNERS_WGSL: string = `
@group(0) @binding(6) var<storage, read> vals: array<f32>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) colour: vec3<f32>,
};
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  let at = (16u + i) * 8u;
  let ahead = vec2<f32>(vals[at + 2u], vals[at + 3u]);
  let across = vec2<f32>(-ahead.y, ahead.x);
  let c = cube(v);
  let nose = c.x * 0.5 + 0.5;
  let flat = vec2<f32>(vals[at], vals[at + 1u]) + ahead * (c.x * 0.45) + across * (c.z * 0.17 * (1.0 - 0.45 * nose));
  let world = vec3<f32>(flat.x, 0.04 + (c.y * 0.5 + 0.5) * 0.34 * (1.0 - 0.6 * nose), flat.y);
  let n = cubeNormal(v);
  var out: Out;
  out.pos = viewProjection() * vec4<f32>(world, 1.0);
  if (vals[at + 4u] < 0.5) {
    out.pos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
  }
  out.world = world;
  out.normal = vec3<f32>(ahead.x * n.x + across.x * n.z, n.y, ahead.y * n.x + across.y * n.z);
  out.colour = tint(u32(vals[at + 5u]));
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let lit = 0.3 + 0.7 * max(dot(in.normal, LIGHT), 0.0);
  let colour = in.colour * (0.16 * lit + 3.0 * max(in.normal.y, 0.0)) + vec3<f32>(0.04, 0.04, 0.06) * lit;
  return vec4<f32>(fogged(colour, in.world), 1.0);
}
`

// The trails: a row is a segment's two ends (x0, z0, x1, z1), the step it
// was appended at and its round. A wall of light a segment, added over the
// scene: white-hot along its base and top, the runner's colour between. The
// newest grows behind its runner, the ring's oldest fade before they are
// overwritten, a crashed runner's fade away, and a row of another round is
// off the screen.
const TRAILS_WGSL: string = `
@group(0) @binding(6) var<storage, read> vals: array<f32>;
const RING = 96.0;
const MOVE_STEPS = 6.0;
const FADE_STEPS = 40.0;
const HALF_WIDE = 0.07;
const HIGH = 0.8;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) world: vec3<f32>,
  @location(1) colour: vec4<f32>,
  @location(2) up: f32,
  @location(3) across: f32,
  @location(4) side: vec3<f32>,
};
@vertex fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  let at = i * 8u;
  let runner = i / 96u;
  let c = cube(v);
  let n = cubeNormal(v);
  let tail = vec2<f32>(vals[at], vals[at + 1u]);
  let ahead = vec2<f32>(vals[at + 2u], vals[at + 3u]) - tail;
  let across = vec2<f32>(-ahead.y, ahead.x);
  let age = (u[4].w - vals[at + 4u]) / MOVE_STEPS;
  let along = (c.x * 0.5 + 0.5) * clamp(age, 0.0, 1.0);
  let flat = tail + ahead * along + across * (c.z * HALF_WIDE);
  let up = c.y * 0.5 + 0.5;
  let world = vec3<f32>(flat.x, 0.02 + up * HIGH, flat.y);
  var fade = clamp((RING - age) / 12.0, 0.0, 1.0);
  let dead = u[6][runner % 4u];
  if (dead > 0.0) {
    fade *= clamp(1.0 - (u[4].w - dead) / FADE_STEPS, 0.0, 1.0);
  }
  var out: Out;
  out.pos = viewProjection() * vec4<f32>(world, 1.0);
  // Only the two sides and the top are drawn: an end would add to the next
  // segment's through the sides, and the face under the wall is never seen.
  if (abs(vals[at + 5u] - u[5].x) > 0.5 || u[5].x < 0.5 || fade <= 0.0 || n.y < 0.0 || n.x != 0.0) {
    out.pos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
  }
  out.world = world;
  out.colour = vec4<f32>(tint(runner), fade);
  out.up = up;
  out.across = c.z * n.y;
  out.side = vec3<f32>(across / max(length(across), 0.0001), abs(n.z));
  return out;
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  // Hot along the base and under the top of a side, and all of the top; the
  // top is dark at its two edges, as a band is.
  let edge = max(max(band((1.0 - in.up) / 0.07), band(in.up / 0.07)), 1.0 - in.side.z);
  let middle = 1.0 - in.across * in.across;
  let hot = mix(in.colour.rgb, vec3<f32>(1.0), 0.3) * edge * 2.6;
  // A side seen along its length gives no light: it is a sliver of a
  // triangle there, and what two adapters interpolate across one differs.
  let to = normalize(u[4].xz - in.world.xz);
  let facing = mix(1.0, smoothstep(0.03, 0.25, abs(dot(to, in.side.xy))), in.side.z);
  let colour = (in.colour.rgb * (0.22 + 0.2 * in.up) + hot) * in.colour.a * facing * middle;
  return vec4<f32>(colour * exp(-u[5].y * distance(in.world, u[4].xyz)), 1.0);
}
`

// A full-screen triangle with its texture coordinate, for the bloom's passes.
const SCREEN: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var src: texture_2d<f32>;
struct Out {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  var out: Out;
  out.pos = vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  out.uv = vec2<f32>(x, y);
  return out;
}
fn tap(uv: vec2<f32>) -> vec3<f32> {
  return textureSampleLevel(src, linear, uv, 0.0).rgb;
}
`

// A downsample to half the size: 13 taps, a centre box of four and four
// boxes round it, so a bright pixel never flickers between the levels. What
// is left after u[5].w of luminance is taken off: the threshold on the first
// level, 0 on the rest.
const DOWN: string = `
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let t = 1.0 / vec2<f32>(textureDimensions(src));
  let uv = in.uv;
  var c = tap(uv) * 0.125;
  c += (tap(uv + t * vec2<f32>(-1.0, -1.0)) + tap(uv + t * vec2<f32>(1.0, -1.0))
    + tap(uv + t * vec2<f32>(-1.0, 1.0)) + tap(uv + t * vec2<f32>(1.0, 1.0))) * 0.125;
  c += (tap(uv + t * vec2<f32>(-2.0, -2.0)) + tap(uv + t * vec2<f32>(2.0, -2.0))
    + tap(uv + t * vec2<f32>(-2.0, 2.0)) + tap(uv + t * vec2<f32>(2.0, 2.0))) * 0.03125;
  c += (tap(uv + t * vec2<f32>(0.0, -2.0)) + tap(uv + t * vec2<f32>(-2.0, 0.0))
    + tap(uv + t * vec2<f32>(2.0, 0.0)) + tap(uv + t * vec2<f32>(0.0, 2.0))) * 0.0625;
  let luma = dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
  return vec4<f32>(c * max(luma - u[5].w, 0.0) / max(luma, 0.0001), 1.0);
}
`

// An upsample: a 3 by 3 tent of the level below, added to this one.
const UP: string = `
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let t = 1.0 / vec2<f32>(textureDimensions(src));
  let uv = in.uv;
  var c = tap(uv) * 0.25;
  c += (tap(uv + t * vec2<f32>(-1.0, 0.0)) + tap(uv + t * vec2<f32>(1.0, 0.0))
    + tap(uv + t * vec2<f32>(0.0, -1.0)) + tap(uv + t * vec2<f32>(0.0, 1.0))) * 0.125;
  c += (tap(uv + t * vec2<f32>(-1.0, -1.0)) + tap(uv + t * vec2<f32>(1.0, -1.0))
    + tap(uv + t * vec2<f32>(-1.0, 1.0)) + tap(uv + t * vec2<f32>(1.0, 1.0))) * 0.0625;
  return vec4<f32>(c, 1.0);
}
`

// The final pass: the HDR scene and the bloom's top level, summed, with the
// crash's flash, through the ACES curve (Narkowicz's fit), then `encode`.
const FINAL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var bloom: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
fn aces(x: vec3<f32>) -> vec3<f32> {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[7].xy;
  var c = textureSampleLevel(scene, linear, uv, 0.0).rgb;
  c += textureSampleLevel(bloom, linear, uv, 0.0).rgb * 0.16;
  c += vec3<f32>(0.5, 0.55, 0.7) * u[5].z * 0.35;
  return vec4<f32>(encode(aces(c)), 1.0);
}
`

// `encode` for a scene target whose format is sRGB: the target encodes.
const ENCODE_BY_TARGET: string = `
fn encode(c: vec3<f32>) -> vec3<f32> {
  return c;
}
`

// `encode` for a scene target that stores what it is given: the sRGB curve, here.
const ENCODE_HERE: string = `
fn encode(c: vec3<f32>) -> vec3<f32> {
  let low = c * 12.92;
  let high = 1.055 * pow(c, vec3<f32>(1.0 / 2.4)) - 0.055;
  return select(high, low, c <= vec3<f32>(0.0031308));
}
`

// Keeps id `value` at IDS[at].
const keep = (at: i32, value: i32): void => {
  if (at >= 0 && at < IDS.length) {
    IDS[at] = value
  }
}

// The id at IDS[at].
const id = (at: i32): i32 => (at >= 0 && at < IDS.length ? IDS[at] : -1)

/**
 * Makes the targets, the shaders and the two storage buffers: call it from
 * the App's setup, after hud.ts's `hudSetup`, with the font texture it made.
 * Nothing is made after it.
 *
 * @param font the HUD font's texture
 */
export const trailsDrawSetup = (font: i32): void => {
  keep(ID_FONT, font)
  keep(ID_HDR, gfxTargetScaledDepth(1, GFX_FORMAT_RGBA16F))
  keep(ID_BLOOM, gfxTargetScaled(2, GFX_FORMAT_RGBA16F))
  keep(ID_BLOOM + 1, gfxTargetScaled(4, GFX_FORMAT_RGBA16F))
  keep(ID_BLOOM + 2, gfxTargetScaled(8, GFX_FORMAT_RGBA16F))
  keep(ID_BLOOM + 3, gfxTargetScaled(16, GFX_FORMAT_RGBA16F))
  keep(ID_BLOOM + 4, gfxTargetScaled(32, GFX_FORMAT_RGBA16F))
  keep(ID_SKY, gfxShaderDepth(COMMON + SKY, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE, GFX_DEPTH_OFF))
  keep(ID_FLOOR, gfxShaderDepth(COMMON + FLOOR, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE))
  keep(
    ID_BOXES,
    gfxShaderDepth(COMMON + BOXES_WGSL, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE)
  )
  keep(
    ID_RUNNERS,
    gfxShaderDepth(COMMON + RUNNERS_WGSL, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE, GFX_DEPTH_TEST_WRITE)
  )
  keep(ID_TRAILS, gfxShaderDepth(COMMON + TRAILS_WGSL, GFX_FORMAT_RGBA16F, GFX_BLEND_ADD, GFX_DEPTH_TEST))
  keep(ID_DOWN, gfxShaderBlend(SCREEN + DOWN, GFX_FORMAT_RGBA16F, GFX_BLEND_NONE))
  keep(ID_UP, gfxShaderBlend(SCREEN + UP, GFX_FORMAT_RGBA16F, GFX_BLEND_ADD))
  // sRGB is encoded once: by the scene target when its format does it, here when not.
  const encoded: boolean =
    SCENE_FORMAT_AT < GFX_PASS_STATE.length &&
    toI32(GFX_PASS_STATE[SCENE_FORMAT_AT]) === GFX_FORMAT_RGBA8_SRGB
  keep(
    ID_FINAL,
    gfxShaderBlend(FINAL + (encoded ? ENCODE_BY_TARGET : ENCODE_HERE), GFX_FORMAT_SCENE, GFX_BLEND_NONE)
  )
  keep(ID_INSTANCES, gfxStorage(INSTANCE_ROWS * ROW_BYTES))
  keep(ID_SEGMENTS, gfxStorage(TRAIL_ROWS * ROW_BYTES))
  trailsDrawReset()
}

/** Forgets what the buffers hold, so the next frame sends the round's blocks again: call it at a game's reset. */
export const trailsDrawReset = (): void => {
  DRAW[D_EPOCH_SENT] = 0.0
  for (let r: i32 = 0; r < WRITTEN.length; r++) {
    WRITTEN[r] = 0.0
  }
}

/**
 * Fills the scene with one flat linear grey, 0.18, in place of the arena, so
 * a check can pin what the final pass makes of a known value.
 *
 * @param on whether the next frames are the grey
 */
export const trailsDrawGrey = (on: boolean): void => {
  DRAW[D_GREY_ON] = on ? 1.0 : 0.0
}

/** The trail segments the last frame wrote. */
export const trailsWrites = (): f64 => DRAW[D_TRAIL_WRITES]

/** The floats the last frame wrote to the trail buffer. */
export const trailsWriteFloats = (): f64 => DRAW[D_TRAIL_FLOATS]

/** The most floats one write to the trail buffer has carried since the start. */
export const trailsWriteMost = (): f64 => DRAW[D_WRITE_MOST]

/** The byte offset of the last write to the trail buffer, or -1 before the first. */
export const trailsWriteOffset = (): f64 => DRAW[D_LAST_OFFSET]

/** The scale of the HUD's font, in window pixels a font pixel, for a window of this size. */
const hudUnit = (width: f64, height: f64): f64 =>
  height > width
    ? Math.max(Math.floor(Math.min(width / 240.0, height / 320.0)), 1.0)
    : Math.max(Math.floor(Math.min(width / 320.0, height / 180.0)), 1.0)

// Fills BOXES with the round's blocks and the arena's four walls.
const fillBoxes = (): void => {
  for (let i: i32 = 0; i < BOXES.length; i++) {
    BOXES[i] = 0.0
  }
  for (let p: i32 = 0; p < TRAILS_PROPS; p++) {
    const from: i32 = p * PROP_WORDS
    const to: i32 = p * ROW_FLOATS
    if (from + PROP_TINT < PROPS.length && to + 5 < BOXES.length) {
      BOXES[to] = toF32(PROPS[from + PROP_X])
      BOXES[to + 1] = toF32(PROPS[from + PROP_Z])
      BOXES[to + 2] = 1.0
      BOXES[to + 3] = 1.0
      BOXES[to + 4] = toF32(PROPS[from + PROP_H])
      BOXES[to + 5] = toF32(PROPS[from + PROP_TINT])
    }
  }
  for (let w: i32 = 0; w < WALLS; w++) {
    const to: i32 = (TRAILS_PROPS + w) * ROW_FLOATS
    if (to + 6 < BOXES.length) {
      const sign: f32 = w % 2 === 0 ? -1.0 : 1.0
      const alongX: boolean = w < 2
      BOXES[to] = alongX ? 0.0 : sign * 24.15
      BOXES[to + 1] = alongX ? sign * 24.15 : 0.0
      BOXES[to + 2] = alongX ? 24.3 : 0.15
      BOXES[to + 3] = alongX ? 0.15 : 24.3
      BOXES[to + 4] = 0.6
      BOXES[to + 5] = 0.0
      BOXES[to + 6] = 1.0
    }
  }
}

// One axis of the unit vector direction `dir` faces: 1 where `dir` is `plus`,
// -1 where it is the direction opposite, and 0 across.
const heading = (dir: i32, plus: i32): f32 => {
  if (dir === plus) {
    return 1.0
  }
  return dir === plus + 2 ? -1.0 : 0.0
}

// Fills RUNNER_ROWS with each runner's place and heading at step fraction `a`.
const fillRunners = (a: f64): void => {
  for (let r: i32 = 0; r < TRAILS_RUNNERS; r++) {
    const from: i32 = r * RUNNER_WORDS
    const to: i32 = r * ROW_FLOATS
    if (from + R_DEAD < RUNNERS.length && to + 5 < RUNNER_ROWS.length) {
      const dir: i32 = toI32(RUNNERS[from + R_DIR])
      RUNNER_ROWS[to] = toF32(trailsRunnerX(r, a))
      RUNNER_ROWS[to + 1] = toF32(trailsRunnerZ(r, a))
      RUNNER_ROWS[to + 2] = heading(dir, 0)
      RUNNER_ROWS[to + 3] = heading(dir, 1)
      RUNNER_ROWS[to + 4] = toF32(RUNNERS[from + R_ALIVE])
      RUNNER_ROWS[to + 5] = toF32(toF64(r))
    }
  }
}

// Writes runner `r`'s segment of serial `serial` to its row of the trail
// buffer: one write of one row, at the row's own offset.
const writeSegment = (r: i32, serial: f64): boolean => {
  if (r < 0 || r >= TRAILS_RUNNERS) {
    return true
  }
  const slot: i32 = toI32(serial % toF64(TRAILS_RING))
  if (slot < 0 || slot >= TRAILS_RING) {
    return true
  }
  const row: i32 = r * TRAILS_RING + slot
  const from: i32 = row * SEG_WORDS
  if (from + SEG_BIRTH >= SEGS.length) {
    return true
  }
  SEGMENT[0] = toF32(SEGS[from + SEG_X0])
  SEGMENT[1] = toF32(SEGS[from + SEG_Z0])
  SEGMENT[2] = toF32(SEGS[from + SEG_X1])
  SEGMENT[3] = toF32(SEGS[from + SEG_Z1])
  SEGMENT[4] = toF32(SEGS[from + SEG_BIRTH])
  SEGMENT[5] = toF32(EPOCH[0])
  const offset: i32 = row * ROW_BYTES
  // What the held line reports is what this call was given, so a write of
  // more than one row shows there.
  const floats: i32 = ROW_FLOATS
  if (gfxStorageWrite(id(ID_SEGMENTS), offset, SEGMENT, floats)) {
    DRAW[D_TRAIL_WRITES] = DRAW[D_TRAIL_WRITES] + 1.0
    DRAW[D_TRAIL_FLOATS] = DRAW[D_TRAIL_FLOATS] + toF64(floats)
    DRAW[D_WRITE_MOST] = Math.max(DRAW[D_WRITE_MOST], toF64(floats))
    DRAW[D_LAST_OFFSET] = toF64(offset)
    return true
  }
  return false
}

// Sends what changed since the last frame: the blocks at a round's start,
// the runners, and each segment the game appended. A frame's writes all come
// before its first pass.
const send = (a: f64): void => {
  DRAW[D_TRAIL_WRITES] = 0.0
  DRAW[D_TRAIL_FLOATS] = 0.0
  if (DRAW[D_EPOCH_SENT] !== EPOCH[0]) {
    fillBoxes()
    if (gfxStorageWrite(id(ID_INSTANCES), 0, BOXES, BOX_ROWS * ROW_FLOATS)) {
      DRAW[D_EPOCH_SENT] = EPOCH[0]
    }
    for (let r: i32 = 0; r < WRITTEN.length; r++) {
      WRITTEN[r] = 0.0
    }
  }
  fillRunners(a)
  gfxStorageWrite(id(ID_INSTANCES), RUNNER_ROW * ROW_BYTES, RUNNER_ROWS, TRAILS_RUNNERS * ROW_FLOATS)
  let left: i32 = WRITES_MOST
  for (let r: i32 = 0; r < TRAILS_RUNNERS && r < WRITTEN.length; r++) {
    const from: i32 = r * RUNNER_WORDS
    if (from + R_SERIAL < RUNNERS.length) {
      const serial: f64 = RUNNERS[from + R_SERIAL]
      // A ring holds its last TRAILS_RING segments: older ones are gone from the game too.
      let next: f64 = Math.max(Math.min(WRITTEN[r], serial), serial - toF64(TRAILS_RING))
      // A segment whose write was refused is sent again in the next frame.
      while (next < serial && left > 0 && writeSegment(r, next)) {
        next = next + 1.0
        left = left - 1
      }
      WRITTEN[r] = next
    }
  }
}

// Sets the frame's uniform: the view-projection in floats 0 to 15, the
// camera's place and the time in 16 to 19, the round, the fog, the flash and
// the threshold in 20 to 23, each runner's crash step in 24 to 27, then the
// camera's pitch and the tangent of half its field of view in 30 and 31.
// Floats 28 and 29, the pass's size, are set by trailsScene in the scene
// pass and again before the final one.
const uniforms = (a: f64, width: f64, height: f64): void => {
  const aspect: f64 = height > 0.0 ? width / height : 1.0
  // A tall window widens the view, so the arena's sides stay in it.
  const tanHalf: f64 = aspect < 1.0 ? Math.min(TAN_HALF_FOV / aspect, 1.3) : TAN_HALF_FOV
  const yaw: f64 = CAM[CAM_PREV] + (CAM[CAM_YAW] - CAM[CAM_PREV]) * a
  const fx: f64 = Math.cos(yaw)
  const fz: f64 = Math.sin(yaw)
  const px: f64 = trailsRunnerX(0, a)
  const pz: f64 = trailsRunnerZ(0, a)
  const ex: f64 = px - fx * EYE_BACK
  const ez: f64 = pz - fz * EYE_BACK
  mat4Perspective(PROJECTION, toF32(2.0 * Math.atan2(tanHalf, 1.0)), toF32(aspect), toF32(NEAR), toF32(FAR))
  mat4LookAt(
    VIEW,
    toF32(ex),
    toF32(EYE_UP),
    toF32(ez),
    toF32(px + fx * LOOK_AHEAD),
    toF32(LOOK_UP),
    toF32(pz + fz * LOOK_AHEAD)
  )
  mat4Multiply(VIEW_PROJECTION, PROJECTION, VIEW)
  for (let i: i32 = 0; i < 16 && i < VIEW_PROJECTION.length; i++) {
    gfxUniform(i, toF64(VIEW_PROJECTION[i]))
  }
  const time: f64 = RUN[RUN_STEPS] + a
  gfxUniform(16, ex)
  gfxUniform(17, EYE_UP)
  gfxUniform(18, ez)
  gfxUniform(19, time)
  gfxUniform(20, EPOCH[0])
  gfxUniform(21, FOG)
  gfxUniform(22, RUN[RUN_FLASH] > 0.0 ? Math.max(1.0 - (time - RUN[RUN_FLASH]) / FLASH_STEPS, 0.0) : 0.0)
  gfxUniform(23, THRESHOLD)
  for (let r: i32 = 0; r < TRAILS_RUNNERS; r++) {
    const from: i32 = r * RUNNER_WORDS
    if (from + R_DEAD < RUNNERS.length) {
      gfxUniform(24 + r, RUNNERS[from + R_ALIVE] === 1.0 ? 0.0 : RUNNERS[from + R_DEAD])
    }
  }
  gfxUniform(30, Math.atan2(LOOK_UP - EYE_UP, EYE_BACK + LOOK_AHEAD))
  gfxUniform(31, tanHalf)
}

/**
 * Draws the arena through the bloom into the scene: call it from the App's
 * `scene`. The frame's storage writes come first, then the HDR pass, the
 * bloom's five levels down and four up, and the final pass.
 *
 * @param alpha the step fraction to blend the last two steps by
 * @param fixed whether the step is held (a fixed clock under `--time`, or a pause): the held step is drawn whole, so a frame is the same each run and on each runner, and a paused one does not move
 * @param width the window's width, in any unit `height` is in
 * @param height the window's height
 */
export const trailsScene = (alpha: f64, fixed: boolean, width: f64, height: f64): void => {
  const a: f64 = fixed ? 1.0 : Math.min(Math.max(alpha, 0.0), 1.0)
  send(a)
  const hdr: i32 = id(ID_HDR)
  if (DRAW[D_GREY_ON] === 1.0) {
    gfxPass(hdr, GFX_LOAD_CLEAR, GREY, GREY, GREY, 1.0)
    gfxUniform(23, THRESHOLD)
  } else {
    gfxPass(hdr, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
    uniforms(a, width, height)
    gfxUniform(28, toF64(gfxPassWidth()))
    gfxUniform(29, toF64(gfxPassHeight()))
    gfxDraw(id(ID_SKY), 3)
    gfxDraw(id(ID_FLOOR), 6)
    gfxStorageBind(id(ID_INSTANCES))
    gfxDrawInstanced(id(ID_BOXES), 36, BOX_ROWS)
    gfxDrawInstanced(id(ID_RUNNERS), 36, TRAILS_RUNNERS)
    gfxStorageBind(id(ID_SEGMENTS))
    gfxDrawInstanced(id(ID_TRAILS), 36, TRAIL_ROWS)
  }
  // Down: each level from the one above, the first from the scene and past the threshold.
  let from: i32 = hdr
  for (let i: i32 = 0; i < LEVELS; i++) {
    const level: i32 = id(ID_BLOOM + i)
    gfxPass(level, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
    gfxBind(1, from)
    gfxDraw(id(ID_DOWN), 3)
    gfxUniform(23, 0.0)
    from = level
  }
  // Up: each level added to the one above it.
  for (let i: i32 = LEVELS - 1; i > 0; i--) {
    gfxPass(id(ID_BLOOM + i - 1), GFX_LOAD_KEEP, 0.0, 0.0, 0.0, 1.0)
    gfxBind(1, id(ID_BLOOM + i))
    gfxDraw(id(ID_UP), 3)
  }
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, hdr)
  gfxBind(2, id(ID_BLOOM))
  gfxUniform(28, toF64(gfxPassWidth()))
  gfxUniform(29, toF64(gfxPassHeight()))
  gfxDraw(id(ID_FINAL), 3)
}

// Where the HUD's text goes: the camera's view's left and top in world
// units, and world units a window pixel.
const PLACE = new Float64Array(3)
const PLACE_LEFT: i32 = 0
const PLACE_TOP: i32 = 1
const PLACE_UNIT: i32 = 2

/** Draws byte `code` with its top left at window pixel (px, py), `unit` pixels a font pixel; returns the next glyph's x. */
const drawGlyph = (batch: SpriteBatch, s: Sprite, code: i32, px: f64, py: f64, unit: f64): f64 => {
  let g: i32 = code >= 97 && code <= 122 ? code - 32 : code
  if (g < FONT_FIRST || g > FONT_LAST) {
    g = FONT_UNKNOWN
  }
  g = g - FONT_FIRST
  const col: f64 = toF64(g % 16)
  const row: f64 = toF64(g >> 4)
  s.u0 = (col * FONT_CELL_W) / 96.0
  s.v0 = (row * FONT_CELL_H) / 32.0
  s.u1 = ((col + 1.0) * FONT_CELL_W) / 96.0
  s.v1 = ((row + 1.0) * FONT_CELL_H) / 32.0
  s.x = PLACE[PLACE_LEFT] + px * PLACE[PLACE_UNIT]
  s.y = PLACE[PLACE_TOP] + py * PLACE[PLACE_UNIT]
  s.width = FONT_CELL_W * unit * PLACE[PLACE_UNIT]
  s.height = FONT_CELL_H * unit * PLACE[PLACE_UNIT]
  batch.draw(s)
  return px + FONT_CELL_W * unit
}

/** Draws `words` from window pixel (px, py); returns the x after it. */
const drawText = (batch: SpriteBatch, s: Sprite, words: string, px: f64, py: f64, unit: f64): f64 => {
  let x: f64 = Math.floor(px)
  for (let i: i32 = 0; i < words.length; i++) {
    x = drawGlyph(batch, s, toI32(words.charCodeAt(i)), x, Math.floor(py), unit)
  }
  return x
}

/** Draws a whole number from window pixel (px, py), digit by digit; returns the x after it. */
const drawNumber = (batch: SpriteBatch, s: Sprite, value: f64, px: f64, py: f64, unit: f64): f64 => {
  const whole: f64 = Math.min(Math.max(Math.floor(value), 0.0), 999999999.0)
  let place: f64 = 1.0
  while (place * 10.0 <= whole) {
    place = place * 10.0
  }
  let x: f64 = Math.floor(px)
  while (place >= 1.0) {
    x = drawGlyph(batch, s, toI32(48.0 + (Math.floor(whole / place) % 10.0)), x, Math.floor(py), unit)
    place = place / 10.0
  }
  return x
}

/** Draws `words` centred on the window's width at pixel row `py`. */
const drawCentred = (batch: SpriteBatch, s: Sprite, words: string, width: f64, py: f64, unit: f64): void => {
  drawText(
    batch,
    s,
    words,
    Math.floor(width / 2.0 - (toF64(words.length) * FONT_CELL_W * unit) / 2.0),
    py,
    unit
  )
}

/** The prompt line for the last device used. */
const prompt = (): string => {
  const device: f64 = TRAILS_HUD[HUD_DEVICE]
  if (device === toF64(GFX_DEVICE_PAD)) {
    return "LB RB OR STICK TURN  START PAUSE"
  }
  if (device === toF64(GFX_DEVICE_TOUCH)) {
    return "TAP LEFT OR RIGHT TO TURN"
  }
  return "A D OR ARROWS TURN  P PAUSE  M MUTE"
}

/**
 * Draws the HUD over the scene: the score, the round and the best, the
 * prompt for the last device used, and the round's end or the pause across
 * the middle. Call it from the App's `draw`.
 *
 * @param batch the frame's batch, its camera's view the window's size
 */
export const trailsFrame = (batch: SpriteBatch): void => {
  if (DRAW[D_GREY_ON] === 1.0) {
    return
  }
  batch.sortByTexture = false
  const cam = batch.camera
  const w: f64 = cam.viewWidth
  const h: f64 = cam.viewHeight
  const zoom: f64 = cam.zoom > 0.0 ? cam.zoom : 1.0
  PLACE[PLACE_LEFT] = cam.x - w / (2.0 * zoom)
  PLACE[PLACE_TOP] = cam.y - h / (2.0 * zoom)
  PLACE[PLACE_UNIT] = 1.0 / zoom
  const font = new Sprite(id(ID_FONT), 1.0, 1.0)
  font.originX = 0.0
  font.originY = 0.0
  const unit: f64 = hudUnit(w, h)
  const line: f64 = (FONT_CELL_H + 2.0) * unit
  const margin: f64 = 4.0 * unit
  font.r = 0.6
  font.g = 1.0
  font.b = 1.0
  let x: f64 = drawText(batch, font, "SCORE ", margin, margin, unit)
  drawNumber(batch, font, RUN[RUN_SCORE], x, margin, unit)
  x = drawText(batch, font, "ROUND ", margin, margin + line, unit)
  drawNumber(batch, font, RUN[RUN_ROUND], x, margin + line, unit)
  font.r = 1.0
  font.g = 0.7
  font.b = 0.9
  x = drawText(batch, font, "BEST ", margin, margin + 2.0 * line, unit)
  drawNumber(batch, font, RUN[RUN_BEST], x, margin + 2.0 * line, unit)
  if (TRAILS_HUD[HUD_MUTED] === 1.0) {
    drawText(batch, font, "MUTED", w - margin - 5.0 * FONT_CELL_W * unit, margin, unit)
  }
  font.r = 0.55
  font.g = 0.65
  font.b = 0.9
  const words: string = prompt()
  if (toF64(words.length) * FONT_CELL_W * unit <= w - 2.0 * margin) {
    drawCentred(batch, font, words, w, h - margin - FONT_CELL_H * unit, unit)
  }
  font.r = 1.0
  font.g = 1.0
  font.b = 1.0
  const middle: f64 = Math.floor(h / 3.0 - FONT_CELL_H * unit)
  if (TRAILS_HUD[HUD_PAUSED] === 1.0) {
    drawCentred(batch, font, "PAUSED", w, middle, unit * 2.0)
  } else if (RUN[RUN_OVER] > 0.0) {
    drawCentred(batch, font, RUNNERS[R_ALIVE] === 1.0 ? "ROUND WON" : "DOWN", w, middle, unit * 2.0)
  }
}
