// examples/gfx/demos/courtyard-scene.ts: the courtyard's drawing (WP113 S7):
// the shadow map, the lit scene, its glow, and the last pass that brings it
// to the screen. courtyard-place.ts says where everything stands and
// courtyard-images.ts makes the pictures.
//
// A frame is up to eleven draws and the glow's own: four of what casts a
// shadow into the map, seen from the sun; five of the shapes, holding only the
// objects the camera can see, and the sky behind them, into a picture that
// holds light brighter than a screen; then the glow's; then the last pass,
// which adds the glow and maps it all to what a screen shows.
//
// Everything here is made in `courtyardSetup`: a frame writes to arrays that
// exist and makes none.
// smoke: skip the module has no main; courtyard.ts links it, and tests/gfx.js runs that
import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
import { frustumPlanes, frustumSpheres4 } from "nish/gfx/cull"
import { GfxImageDesc, gfxBindImage, gfxImage } from "nish/gfx/image"
import { mat4LookAt, mat4Multiply, mat4Orthographic, mat4Perspective } from "nish/gfx/mat4"
import {
  GFX_CULL_BACK,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_COMPARE_LESS,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_RGBA16F,
  GFX_FORMAT_SCENE,
  GFX_LOAD_CLEAR,
  GFX_TARGET_SCENE,
  GfxTargetDesc,
  gfxBind,
  gfxBindDepth,
  gfxDraw,
  gfxPass,
  gfxPassHeight,
  gfxPassScale,
  gfxPassWidth,
  gfxSceneEncodes,
  gfxShader,
  gfxTargetWith,
  gfxUniform,
} from "nish/gfx/pass"
import { GFX_PICTURE_READY, gfxLoadPicture, gfxPictureState } from "nish/gfx/picture"
import {
  GfxShape,
  boxShape,
  cylinderShape,
  planeShape,
  shapeAttributes,
  sphereShape,
  torusShape,
} from "nish/gfx/shapes"
import { WGSL_BUMP, WGSL_LIGHT, WGSL_NOISE, WGSL_SHADOW, WGSL_SRGB, WGSL_TONE } from "nish/gfx/wgsl"
import { courtyardImages } from "./courtyard-images.ts"
import {
  COURTYARD_BALLS,
  COURTYARD_BOXES,
  COURTYARD_FIRST,
  COURTYARD_FLOOR,
  COURTYARD_GLOW,
  COURTYARD_LIGHTS,
  COURTYARD_REACH,
  COURTYARD_RECORDS,
  COURTYARD_RINGS,
  COURTYARD_ROOM,
  COURTYARD_SHAFTS,
  COURTYARD_STRIDE,
  COURTYARD_X,
  COURTYARD_Y,
  COURTYARD_Z,
  courtyardPlace,
  courtyardSignShow,
  courtyardSphere,
  courtyardTotal,
} from "./courtyard-place.ts"

/** How far the sun is round from the front of the court, toward +x, in radians. */
const SUN_TURN: f64 = 0.5
/** How high the sun is, in radians. */
const SUN_HIGH: f64 = 0.33
/** How strong the sun is, as `gfxLight` counts it. */
const SUN_STRENGTH: f64 = 7.0
/** The shadow map's texels, and the metres of the court it covers. */
const MAP_WIDTH: i32 = 2048
const MAP_HEIGHT: i32 = 1024
const MAP_ACROSS: f64 = 64.0
const MAP_UP: f64 = 32.0
/** How far a shadow's edge spreads, in the map's texels. */
const SHADOW_SOFT: f64 = 2.0
/** The nearest and farthest the camera sees, in metres. */
const NEAR: f64 = 0.2
const FAR: f64 = 140.0
/** The glow: how bright a place must be to have one, and how much of it is added. */
const BLOOM_LEVELS: i32 = 5
const BLOOM_FROM: f64 = 1.2
const BLOOM_SHARE: f64 = 0.24

// IDS: the targets, the images, then the shaders.
const MAP: i32 = 0
const HDR: i32 = 1
const COLOURS: i32 = 2
const BUMPS: i32 = 3
const CAST: i32 = 4
const LIT: i32 = 5
const SKY: i32 = 6
const FINAL: i32 = 7
const SIGN: i32 = 8

const IDS = new Int32Array(9)
/** The size of the sign's picture. The shader has it too, as its share of 512 texels. */
const SIGN_WIDTH: i32 = 256
const SIGN_HEIGHT: i32 = 128
/** The load of the sign's picture, or -1 with none. */
const HUNG = new Int32Array(1)
/** The meshes, a shape each. */
const MESHES = new Int32Array(5)
/** Where each shape's kept objects start among this frame's instances, and their end. */
const RUNS = new Int32Array(6)
/** The frames drawn, the objects kept in the last one, and whether every object is drawn, which is culling off. */
const STATE = new Float64Array(3)
const FRAMES: i32 = 0
const KEPT: i32 = 1
const WHOLE: i32 = 2

/** What the camera sees through: clip from world. */
export const COURTYARD_VIEW = new Float32Array(16)
const LOOK = new Float32Array(16)
const LENS = new Float32Array(16)
const SUN_VIEW = new Float32Array(16)
const PLANES = new Float32Array(24)

/** What the shaders over the world share: the frame's numbers and how an object is placed. */
const WORLD_WGSL: string = `
struct Vertex {
  @location(0) at: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) place: vec4<f32>,
  @location(4) size: vec4<f32>,
  @location(5) matter: vec4<f32>,
  @location(6) paint: vec4<f32>,
};
@group(0) @binding(7) var<uniform> frame: array<vec4<f32>, 64>;
fn turned(v: vec3<f32>, angle: f32) -> vec3<f32> {
  let c = cos(angle);
  let s = sin(angle);
  return vec3<f32>(v.x * c + v.z * s, v.y, v.z * c - v.x * s);
}
fn placed(v: Vertex) -> vec3<f32> {
  return turned(v.at * v.size.xyz, v.place.w) + v.place.xyz;
}
`

/** What casts a shadow, seen from the sun: its depth alone. */
const CAST_WGSL: string = `
@vertex fn vs(v: Vertex) -> @builtin(position) vec4<f32> {
  return mat4x4<f32>(frame[4], frame[5], frame[6], frame[7]) * vec4<f32>(placed(v), 1.0);
}
`

/** The dusk sky in a direction, and the paving a long way off under it. */
const SKY_WGSL: string = `
fn skyColour(way: vec3<f32>) -> vec3<f32> {
  let sun = frame[9].xyz;
  let flat = normalize(way.xz + vec2<f32>(1e-4, 0.0));
  let toward = dot(flat, normalize(sun.xz)) * 0.5 + 0.5;
  let low = mix(vec3<f32>(0.36, 0.27, 0.38), vec3<f32>(1.15, 0.55, 0.27), toward * toward);
  let high = vec3<f32>(0.085, 0.12, 0.25);
  let up = max(way.y, 0.0);
  let near = max(dot(way, sun), 0.0);
  return mix(high, low, exp(-up * 3.4)) + vec3<f32>(1.0, 0.5, 0.2) * (pow(near, 24.0) * 0.45);
}
fn hazed(colour: vec3<f32>, way: vec3<f32>, far: f32) -> vec3<f32> {
  let thick = max(far - 24.0, 0.0) / 42.0;
  if (thick <= 0.0) {
    return colour;
  }
  return mix(skyColour(vec3<f32>(way.x, 0.0, way.z)), colour, exp(-thick * thick));
}
fn dusk(normal: vec3<f32>) -> vec3<f32> {
  return mix(vec3<f32>(0.24, 0.17, 0.14), vec3<f32>(0.34, 0.37, 0.52), normal.y * 0.5 + 0.5);
}
`

const LIT_WGSL: string = `
struct Seen {
  @builtin(position) at: vec4<f32>,
  @location(0) place: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) @interpolate(flat) matter: vec3<f32>,
  @location(4) @interpolate(flat) paint: vec4<f32>,
  @location(5) @interpolate(flat) lamps: i32,
};
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
@group(0) @binding(10) var colours: texture_2d_array<f32>;
@group(0) @binding(11) var bumps: texture_2d_array<f32>;
@group(0) @binding(12) var plaque: texture_2d_array<f32>;
@group(0) @binding(14) var repeating: sampler;
// A picture laid on a box by its metres, read upright on every side.
fn laid(p: vec3<f32>, n: vec3<f32>) -> vec2<f32> {
  if (abs(n.y) > 0.5) {
    return vec2<f32>(p.x, p.z * n.y);
  }
  if (abs(n.x) > 0.5) {
    return vec2<f32>(-p.z * n.x, -p.y);
  }
  return vec2<f32>(p.x * n.z, -p.y);
}
@vertex fn vs(v: Vertex) -> Seen {
  var out: Seen;
  let place = placed(v);
  out.at = mat4x4<f32>(frame[0], frame[1], frame[2], frame[3]) * vec4<f32>(place, 1.0);
  out.place = place;
  out.normal = turned(normalize(v.normal / v.size.xyz), v.place.w);
  if (v.matter.x < 0.0) {
    out.uv = laid(v.at * v.size.xyz + v.place.xyz, v.normal) / -v.matter.x;
  } else {
    out.uv = v.uv * v.matter.xy;
  }
  // The layer, and above it a bit for each lamp: 4 is COURTYARD_LAYERS. The bit
  // above the ten lamps' says the sign's picture is on this object's front. It
  // is laid at 512 texels, as every other picture is, so the level below is right
  // for it too.
  var layer = i32(v.size.w) % 4;
  let bits = i32(v.size.w) / 4;
  out.lamps = bits & 1023;
  out.paint = v.paint;
  if (bits > 1023 && v.normal.z > 0.5) {
    layer = 4;
    out.uv = v.uv * vec2<f32>(0.5, 0.25);
    out.paint = vec4<f32>(1.0, 1.0, 1.0, v.paint.w);
  }
  out.matter = vec3<f32>(f32(layer), v.matter.z, v.matter.w);
  return out;
}
fn inMap(place: vec3<f32>) -> vec3<f32> {
  let p = (mat4x4<f32>(frame[4], frame[5], frame[6], frame[7]) * vec4<f32>(place, 1.0)).xyz;
  return vec3<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5, p.z - 0.0004);
}
// What a mirror at a place sees that way: the paving, the brick walls, or the
// sky. "spread" is how far apart two pixels next to each other look, in radians:
// a ball bends what it shows, so the size of picture to read comes from that
// and not from the distance alone, or its paving is a grain no two devices
// agree on. A tile picture has 256 texels a metre.
fn court(from_: vec3<f32>, way: vec3<f32>, spread: f32) -> vec3<f32> {
  let side = (sign(way.x) * 20.0 - from_.x) / (way.x + sign(way.x) * 1e-4 + 1e-6);
  let back = select(1e6, (-20.0 - from_.z) / min(way.z, -1e-4), way.z < 0.0);
  let wall = max(min(side, back), 0.0);
  let down = select(1e6, from_.y / max(-way.y, 1e-4), way.y < 0.0);
  let sun = frame[9];
  if (down < wall) {
    let hit = from_ + way * down;
    let tile = textureSampleLevel(colours, repeating, hit.xz * 0.5, 1, log2(1.0 + 256.0 * spread * down / max(-way.y, 0.05))).rgb;
    let spot = inMap(hit + vec3<f32>(0.0, 0.05, 0.0));
    let lit = textureSampleCompareLevel(map, nearer, spot.xy, spot.z);
    let light = dusk(vec3<f32>(0.0, 1.0, 0.0)) + vec3<f32>(1.0, 0.66, 0.4) * (sun.w * 0.3 * sun.y * lit);
    return hazed(tile * light, way, down);
  }
  let high = from_.y + way.y * wall;
  let along = from_.z + way.z * wall;
  if (high > 6.0 || along > 20.0) {
    return skyColour(way);
  }
  let uv = vec2<f32>(select(along, from_.x + way.x * wall, back < side), -high) * 0.5;
  let brick = textureSampleLevel(colours, repeating, uv, 0, log2(1.0 + 256.0 * spread * wall)).rgb;
  let faces = select(vec3<f32>(-sign(way.x), 0.0, 0.0), vec3<f32>(0.0, 0.0, 1.0), back < side);
  let light = vec3<f32>(1.0, 0.66, 0.4) * (sun.w * 0.13 * max(dot(faces, sun.xyz), 0.0));
  return brick * (dusk(faces) + light);
}
@fragment fn fs(in: Seen) -> @location(0) vec4<f32> {
  let layer = i32(in.matter.x + 0.5);
  let flat = normalize(in.normal);
  let eye = frame[8].xyz - in.place;
  let far = length(eye);
  let toEye = eye / far;
  let clear = reflect(-toEye, flat);
  // Every slope over the screen is taken here, before the loop of reads: pixels
  // go round it a different number of times, and a slope taken after that may
  // depend on which other pixels a device shades beside this one. So gfxBump
  // gives the two ways a bump tilts the normal, and the texel is put in below.
  let spread = min(max(length(dpdx(clear)), length(dpdy(clear))), 1.0);
  let towardU = gfxBump(flat, in.place, in.uv, vec3<f32>(1.0, 0.5, 1.0));
  let towardV = gfxBump(flat, in.place, in.uv, vec3<f32>(0.5, 1.0, 1.0));
  let alongU = towardU / dot(towardU, flat) - flat;
  let alongV = towardV / dot(towardV, flat) - flat;
  // Up to four reads along the way the picture is squeezed the most, as many as
  // the slant asks for, at a level this works out: what a sampler does at a
  // steep angle differs between drivers.
  let dx = dpdx(in.uv);
  let dy = dpdy(in.uv);
  let long = select(dy, dx, dot(dx, dx) > dot(dy, dy));
  let size = max(length(long), 1e-7);
  let wide = max(abs(dx.x * dy.y - dx.y * dy.x) / size, size * 0.25);
  let level = log2(max(512.0 * wide, 1.0));
  let reads = i32(clamp(ceil(size / wide - 0.05), 1.0, 4.0));
  let part = 1.0 / f32(reads);
  let apart = long * ((1.0 - wide / size) / f32(max(reads - 1, 1)));
  var picture = vec4<f32>(0.0);
  var bump = vec4<f32>(0.0);
  for (var i = 0; i < reads; i++) {
    let uv = in.uv + apart * (f32(i) - 0.5 * f32(reads - 1));
    if (layer == 4) {
      picture += textureSampleLevel(plaque, repeating, uv * vec2<f32>(2.0, 4.0), 0, level) * part;
      bump += vec4<f32>(0.5, 0.5, 1.0, 1.0) * part;
    } else {
      picture += textureSampleLevel(colours, repeating, uv, layer, level) * part;
      bump += textureSampleLevel(bumps, repeating, uv, layer, level) * part;
    }
  }
  let tilt = bump.xyz * 2.0 - 1.0;
  let normal = normalize(alongU * tilt.x + alongV * tilt.y + flat * tilt.z);
  let metal = in.matter.y;
  let rough = clamp(picture.a * in.matter.z, 0.08, 1.0);
  // A light's reflection is never sharper than a pixel, or on a small ball it is
  // one pixel that comes and goes, and the glow around it with it.
  let blunt = sqrt(sqrt(rough * rough * rough * rough + spread * spread));
  // The pictures repeat, so a slow change of tone over the court hides it.
  let p = in.place;
  let across = sin(p.x * 0.83 + 1.3 * sin(p.z * 0.47));
  let along = sin(p.z * 0.71 - p.y * 0.9 + 1.7 * sin(p.x * 0.39));
  let worn = 1.0 + 0.055 * (across + along + sin(p.y * 1.1 + p.x * 0.31));
  let colour = picture.rgb * in.paint.rgb * mix(worn, 1.0, metal);
  let sun = frame[9];
  let warm = vec3<f32>(1.0, 0.66, 0.4) * sun.w;
  // A side turned from the sun is dark whatever its bumps say.
  let facing = smoothstep(0.0, 0.12, dot(flat, sun.xyz));
  var light = vec3<f32>(0.0);
  if (facing > 0.0) {
    let shade = gfxShadowSoft(map, nearer, inMap(in.place + flat * 0.05), frame[8].w);
    light = gfxLight(normal, toEye, sun.xyz, colour, blunt, metal) * warm * (shade * facing);
  }
  // The lamps that reach this object, a bit each.
  for (var left = in.lamps; left != 0; left &= left - 1) {
    let lamp = frame[10 + firstTrailingBit(left)];
    let to = lamp.xyz - in.place;
    let far2 = dot(to, to);
    if (far2 < 100.0) {
      let fade = 1.0 - far2 / 100.0;
      let way = to * inverseSqrt(max(far2, 1e-4));
      let strong = lamp.w * fade * fade / (far2 + 0.6);
      light += gfxLight(normal, toEye, way, colour, blunt, metal) * vec3<f32>(1.0, 0.6, 0.28) * strong;
    }
  }
  let nv = clamp(dot(normal, toEye), 0.0, 1.0);
  let mirror = reflect(-toEye, normal);
  let gloss = (1.0 - rough) * (1.0 - rough);
  let head = mix(vec3<f32>(0.04), colour, metal);
  let edge = head + (max(vec3<f32>(1.0 - rough), head) - head) * pow(1.0 - nv, 5.0);
  let open = bump.a * (1.0 - 0.45 * exp(-max(in.place.y, 0.0) * 2.5) * (1.0 - abs(flat.y)));
  light += colour * dusk(normal) * ((1.0 - metal) * open);
  if (metal > 0.5) {
    light += court(in.place, mirror, spread) * edge;
  } else {
    light += skyColour(vec3<f32>(mirror.x, abs(mirror.y), mirror.z)) * edge * (gloss * open);
  }
  // Squared, so a bright sphere keeps its own colour instead of turning white.
  light = light * (1.0 - 0.2 * min(in.paint.w, 2.5)) + in.paint.rgb * in.paint.rgb * in.paint.w * (0.25 + 0.75 * nv);
  return vec4<f32>(hazed(light, -toEye, far), 1.0);
}
`

/** The sky, behind everything that was drawn. */
const BEHIND_WGSL: string = `
struct Seen {
  @builtin(position) at: vec4<f32>,
  @location(0) way: vec3<f32>,
};
@vertex fn vs(@builtin(vertex_index) i: u32) -> Seen {
  var out: Seen;
  let x = f32((i << 1u) & 2u) * 2.0 - 1.0;
  let y = 1.0 - f32(i & 2u) * 2.0;
  out.at = vec4<f32>(x, y, 0.99999, 1.0);
  out.way = frame[22].xyz + frame[20].xyz * x + frame[21].xyz * y;
  return out;
}
@fragment fn fs(in: Seen) -> @location(0) vec4<f32> {
  let way = normalize(in.way);
  if (way.y < 0.0) {
    let far = frame[8].y / max(-way.y, 1e-4);
    return vec4<f32>(hazed(vec3<f32>(0.2, 0.17, 0.17), way, far), 1.0);
  }
  let sun = frame[9].xyz;
  let sheet = way.xz / (way.y + 0.12);
  let cloud = smoothstep(0.5, 0.8, gfxFbm2(sheet * vec2<f32>(0.7, 1.9) + 7.0, 4)) * smoothstep(0.02, 0.22, way.y);
  let toward = max(dot(way, sun), 0.0);
  let lined = mix(vec3<f32>(0.3, 0.22, 0.32), vec3<f32>(1.25, 0.62, 0.36), toward * toward);
  let disc = smoothstep(0.9993, 0.9997, dot(way, sun)) * 14.0;
  return vec4<f32>(mix(skyColour(way), lined, cloud * 0.55) + vec3<f32>(1.0, 0.7, 0.42) * disc, 1.0);
}
`

/**
 * The last pass: the scene and its glow, mapped to what a screen shows, with
 * its edges smoothed. Where the four corners round a pixel differ in brightness,
 * two reads to its sides along the edge are mixed in, after Lottes ("FXAA",
 * 2009). It costs a software renderer far less than a target of four samples.
 */
const FINAL_WGSL: string = `
@group(0) @binding(4) var<uniform> u: array<vec4<f32>, 8>;
@group(0) @binding(0) var linear: sampler;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var glow: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
  let x = f32((i << 1u) & 2u);
  let y = f32(i & 2u);
  return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
}
// On a slow device a frame draws only the top left of the scene and of its
// bloom: u[0].xy is the whole scene's size and u[1].xy the drawn part's. No
// read goes past the last pixel drawn.
fn drawn() -> vec2<f32> {
  return floor(u[1].xy + 0.001);
}
fn seen(uv: vec2<f32>) -> vec3<f32> {
  return textureSampleLevel(scene, linear, min(uv, (drawn() - 0.5) / u[0].xy), 0.0).rgb;
}
// How bright a pixel of the scene looks, 0 to 1.
fn bright(at: vec2<i32>) -> f32 {
  let c = textureLoad(scene, clamp(at, vec2<i32>(0), vec2<i32>(drawn()) - 1), 0).rgb;
  let luma = dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));
  return sqrt(luma / (1.0 + luma));
}
@fragment fn fs(@builtin(position) p: vec4<f32>) -> @location(0) vec4<f32> {
  let uv = p.xy / u[0].xy;
  let off = p.xy / u[1].xy - 0.5;
  let dim = 1.0 - 0.45 * dot(off, off);
  let edge = (ceil(drawn() * 0.5) - 0.5) / vec2<f32>(textureDimensions(glow));
  let more = textureSampleLevel(glow, linear, min(uv, edge), 0.0).rgb * u[0].z;
  var shown = gfxToneAces((seen(uv) + more) * dim);
  let at = vec2<i32>(p.xy);
  let a = bright(at + vec2<i32>(-1, -1));
  let b = bright(at + vec2<i32>(1, -1));
  let c = bright(at + vec2<i32>(-1, 1));
  let d = bright(at + vec2<i32>(1, 1));
  let step = max(max(a, b), max(c, d)) - min(min(a, b), min(c, d));
  if (step > 0.06) {
    let run = vec2<f32>(c + d - a - b, a + c - b - d);
    let way = clamp(run / (min(abs(run.x), abs(run.y)) + 0.02), vec2<f32>(-4.0), vec2<f32>(4.0)) / u[0].xy;
    let sides = gfxToneAces((seen(uv - way * 0.17) + more) * dim) + gfxToneAces((seen(uv + way * 0.17) + more) * dim);
    shown = mix(shown, sides * 0.5, smoothstep(0.06, 0.12, step));
  }
  // A step of a screen's 255 shows in a smooth sky, so half of one is mixed in.
  let grain = (gfxHash2(p.xy) - 0.5) / 255.0;
  return vec4<f32>(encode(shown) + grain, 1.0);
}
`
/** For a target that encodes to sRGB itself, and for one that does not. */
const ENCODE_BY_TARGET: string = "fn encode(c: vec3<f32>) -> vec3<f32> { return c; }"
const ENCODE_HERE: string = "fn encode(c: vec3<f32>) -> vec3<f32> { return gfxToSrgb(c); }"

/** Puts the id `made` at slot `at` of IDS, and answers whether it is one. */
const keep = (at: i32, made: i32): boolean => {
  if (at >= 0 && at < IDS.length) {
    IDS[at] = made
  }
  return made >= 0
}

/** Describes an object's numbers to a shader that draws the shapes. */
const objectAttributes = (desc: GfxShaderDesc): void => {
  shapeAttributes(desc)
  desc.instanceStride = COURTYARD_STRIDE * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 3)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 4)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 32, 5)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 48, 6)
  desc.cull = GFX_CULL_BACK
  desc.depthCompare = GFX_COMPARE_LESS
  desc.depthWrite = true
}

const targets = (): boolean => {
  const map = new GfxTargetDesc()
  map.width = MAP_WIDTH
  map.height = MAP_HEIGHT
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  const hdr = new GfxTargetDesc()
  hdr.format = GFX_FORMAT_RGBA16F
  hdr.depthFormat = GFX_FORMAT_DEPTH24
  const mapped = keep(MAP, gfxTargetWith(map))
  return keep(HDR, gfxTargetWith(hdr)) && mapped
}

const shaders = (): boolean => {
  const cast = new GfxShaderDesc(WORLD_WGSL + CAST_WGSL)
  cast.fragment = ""
  cast.format = GFX_FORMAT_NONE
  cast.depthFormat = GFX_FORMAT_DEPTH32F
  objectAttributes(cast)
  cast.depthBiasSlope = 1.5
  let good: boolean = keep(CAST, gfxShaderFrom(cast))
  const lit = new GfxShaderDesc(
    WORLD_WGSL + WGSL_NOISE + WGSL_LIGHT + WGSL_BUMP + WGSL_SHADOW + SKY_WGSL + LIT_WGSL
  )
  lit.format = GFX_FORMAT_RGBA16F
  lit.depthFormat = GFX_FORMAT_DEPTH24
  objectAttributes(lit)
  good = keep(LIT, gfxShaderFrom(lit)) && good
  const sky = new GfxShaderDesc(
    "@group(0) @binding(7) var<uniform> frame: array<vec4<f32>, 64>;\n" + WGSL_NOISE + SKY_WGSL + BEHIND_WGSL
  )
  sky.format = GFX_FORMAT_RGBA16F
  sky.depthFormat = GFX_FORMAT_DEPTH24
  sky.depthCompare = GFX_COMPARE_LESS
  good = keep(SKY, gfxShaderFrom(sky)) && good
  const encode: string = gfxSceneEncodes() ? ENCODE_BY_TARGET : WGSL_SRGB + ENCODE_HERE
  good = keep(FINAL, gfxShader(WGSL_TONE + WGSL_NOISE + encode + FINAL_WGSL, GFX_FORMAT_SCENE)) && good
  return good
}

/** The two images as they are made: the colours, then the directions. */
const PICTURES = new Int32Array(2)

/** Makes the mesh of shape `at`. */
const mesh = (at: i32, shape: GfxShape): boolean => {
  const made: i32 = gfxMesh(shape.vertices, shape.indices)
  if (at >= 0 && at < MESHES.length) {
    MESHES[at] = made
  }
  return made >= 0
}

const meshes = (): boolean => {
  const slab = mesh(COURTYARD_FLOOR, planeShape(toF32(4.0), toF32(4.0), 1, 1))
  const box = mesh(COURTYARD_BOXES, boxShape(toF32(1.0), toF32(1.0), toF32(1.0)))
  const shaft = mesh(COURTYARD_SHAFTS, cylinderShape(toF32(0.46), toF32(0.5), toF32(1.0), 24))
  const ring = mesh(COURTYARD_RINGS, torusShape(toF32(1.0), toF32(0.2), 24, 8))
  const ball = mesh(COURTYARD_BALLS, sphereShape(toF32(1.0), 32, 16))
  return slab && box && shaft && ring && ball
}

/** The frame's numbers that never change: the sun, where it sees from, and the lamps. */
const still = (): void => {
  const flat: f64 = Math.cos(SUN_HIGH)
  const x: f64 = flat * Math.sin(SUN_TURN)
  const y: f64 = Math.sin(SUN_HIGH)
  const z: f64 = flat * Math.cos(SUN_TURN)
  mat4LookAt(
    LOOK,
    toF32(x * 60.0),
    toF32(2.0 + y * 60.0),
    toF32(7.0 + z * 60.0),
    toF32(0.0),
    toF32(2.0),
    toF32(7.0)
  )
  mat4Orthographic(LENS, toF32(MAP_ACROSS), toF32(MAP_UP), toF32(1.0), toF32(120.0))
  mat4Multiply(SUN_VIEW, LENS, LOOK)
  for (let i: i32 = 0; i < SUN_VIEW.length; i = i + 1) {
    gfxFrameUniform(16 + i, toF64(SUN_VIEW[i]))
  }
  gfxFrameUniform(35, SHADOW_SOFT)
  gfxFrameUniform(36, x)
  gfxFrameUniform(37, y)
  gfxFrameUniform(38, z)
  gfxFrameUniform(39, SUN_STRENGTH)
  for (let i: i32 = 0; i < COURTYARD_LIGHTS.length; i = i + 1) {
    gfxFrameUniform(40 + i, COURTYARD_LIGHTS[i])
  }
}

/**
 * Makes everything the scene is drawn with, before the first frame.
 *
 * @returns whether all of it was made; when it was not, the scene must not be drawn
 */
export const courtyardSetup = (): boolean => {
  STATE[FRAMES] = 0.0
  IDS[SIGN] = -1
  HUNG[0] = -1
  courtyardPlace()
  const made = targets()
  const glows = gfxBloomSetup(BLOOM_LEVELS)
  const drawn = shaders()
  const shaped = meshes()
  // What casts a shadow stands still, so its instances are written once,
  // after the room the camera's take.
  const past: i32 = COURTYARD_ROOM * COURTYARD_STRIDE
  for (let i: i32 = 0; i < COURTYARD_RECORDS.length; i = i + 1) {
    const at: i32 = past + i
    if (at >= 0 && at < toI32(GFX_MESH_INSTANCES.length)) {
      GFX_MESH_INSTANCES[at] = COURTYARD_RECORDS[i]
    }
  }
  const painted = courtyardImages(PICTURES)
  const kept = keep(COLOURS, PICTURES[0])
  return keep(BUMPS, PICTURES[1]) && kept && painted && made && glows && drawn && shaped
}

/**
 * Starts loading the sign's picture, 256 by 128, after `courtyardSetup`. Its
 * board is plain stone until the picture is ready, and stays so when it does
 * not load.
 *
 * @param path the picture's file, from where the program runs, or its URL from
 * the page
 */
export const courtyardSign = (path: string): void => {
  const image = gfxImage(new GfxImageDesc(SIGN_WIDTH, SIGN_HEIGHT))
  IDS[SIGN] = image
  HUNG[0] = gfxLoadPicture(image, 0, path)
}

/**
 * How the sign's picture stands.
 *
 * @returns `GFX_PICTURE_LOADING`, `GFX_PICTURE_READY` or `GFX_PICTURE_FAILED`
 */
export const courtyardSignState = (): i32 => gfxPictureState(HUNG[0])

/**
 * Turns the culling off, or on again: off, every object is drawn whether the
 * camera can see it or not. The picture is the same but for the edges a device
 * places differently when it draws more: Metal does.
 *
 * @param on whether what the camera cannot see is left out
 */
export const courtyardCulling = (on: boolean): void => {
  STATE[WHOLE] = on ? 0.0 : 1.0
}

/**
 * How many objects the last frame drew.
 *
 * @returns the count, of the `courtyardTotal()` there are
 */
export const courtyardDrawn = (): i32 => toI32(STATE[KEPT])

/** Writes the instances of the objects the camera can see, a run a shape. */
const gather = (): void => {
  frustumPlanes(PLANES, COURTYARD_VIEW)
  const all: boolean = STATE[WHOLE] !== 0.0
  const total: i32 = courtyardTotal()
  let shape: i32 = 0
  let kept: i32 = 0
  let bits: i32 = 0
  for (let i: i32 = 0; i < COURTYARD_ROOM && i < total; i = i + 1) {
    while (
      shape < COURTYARD_FIRST.length &&
      shape < RUNS.length &&
      shape >= 0 &&
      COURTYARD_FIRST[shape] <= i
    ) {
      RUNS[shape] = kept
      shape = shape + 1
    }
    if ((i & 3) === 0) {
      bits = all ? 15 : frustumSpheres4(PLANES, COURTYARD_X, COURTYARD_Y, COURTYARD_Z, COURTYARD_REACH, i)
    }
    if (((bits >>> (i & 3)) & 1) !== 0 && kept < COURTYARD_ROOM) {
      const first: i32 = i * COURTYARD_STRIDE
      const to: i32 = kept * COURTYARD_STRIDE
      if (
        first + COURTYARD_STRIDE <= COURTYARD_RECORDS.length &&
        to + COURTYARD_STRIDE <= toI32(GFX_MESH_INSTANCES.length)
      ) {
        for (let j: i32 = 0; j < COURTYARD_STRIDE; j = j + 1) {
          GFX_MESH_INSTANCES[to + j] = COURTYARD_RECORDS[first + j]
        }
      }
      kept = kept + 1
    }
  }
  while (shape < RUNS.length && shape >= 0) {
    RUNS[shape] = kept
    shape = shape + 1
  }
  STATE[KEPT] = toF64(kept)
}

/** The frame's numbers that follow the camera, for a picture `aspect` times as wide as it is high. */
const look = (eye: Float64Array, at: Float64Array, lens: f64, aspect: f64): void => {
  if (eye.length < 3 || at.length < 3) {
    return
  }
  mat4LookAt(LOOK, toF32(eye[0]), toF32(eye[1]), toF32(eye[2]), toF32(at[0]), toF32(at[1]), toF32(at[2]))
  mat4Perspective(LENS, toF32(lens), toF32(aspect), toF32(NEAR), toF32(FAR))
  mat4Multiply(COURTYARD_VIEW, LENS, LOOK)
  for (let i: i32 = 0; i < COURTYARD_VIEW.length; i = i + 1) {
    gfxFrameUniform(i, toF64(COURTYARD_VIEW[i]))
  }
  gfxFrameUniform(32, eye[0])
  gfxFrameUniform(33, eye[1])
  gfxFrameUniform(34, eye[2])
  // The camera's right, up and forward are the rows of its view.
  const tall: f64 = Math.tan(lens * 0.5)
  for (let i: i32 = 0; i < 3; i = i + 1) {
    gfxFrameUniform(80 + i, toF64(LOOK[i * 4]) * tall * aspect)
    gfxFrameUniform(84 + i, toF64(LOOK[i * 4 + 1]) * tall)
    gfxFrameUniform(88 + i, -toF64(LOOK[i * 4 + 2]))
  }
}

/** Draws this frame's run of each shape. */
const shapes = (): void => {
  for (let i: i32 = 0; i < MESHES.length && i + 1 < RUNS.length; i = i + 1) {
    const first: i32 = RUNS[i]
    const past: i32 = RUNS[i + 1]
    if (first >= 0 && past > first) {
      gfxDrawMesh(IDS[LIT], MESHES[i], first, past - first)
    }
  }
}

/** Draws everything but the paving, which is under all of it, as the sun sees it. */
const casters = (): void => {
  for (let i: i32 = COURTYARD_BOXES; i < MESHES.length && i + 1 < COURTYARD_FIRST.length; i = i + 1) {
    const first: i32 = COURTYARD_FIRST[i]
    const past: i32 = COURTYARD_FIRST[i + 1]
    if (first >= 0 && first < COURTYARD_ROOM && past > first) {
      gfxDrawMesh(IDS[CAST], MESHES[i], COURTYARD_ROOM + first, past - first)
    }
  }
}

/**
 * Draws one frame. `courtyardSetup` must have answered true.
 *
 * @param eye where the camera is
 * @param at the point it looks at
 * @param lens how much it sees from the bottom of the picture to the top, in radians
 */
export const courtyardDraw = (eye: Float64Array, at: Float64Array, lens: f64): void => {
  still()
  if (courtyardSignState() === GFX_PICTURE_READY) {
    courtyardSignShow()
  }
  gfxPass(IDS[MAP], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  casters()
  gfxPass(IDS[HDR], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  look(eye, at, lens, toF64(gfxPassWidth()) / toF64(Math.max(gfxPassHeight(), 1)))
  gather()
  gfxBindDepth(IDS[MAP])
  gfxBindImage(0, IDS[COLOURS])
  gfxBindImage(1, IDS[BUMPS])
  gfxBindImage(2, IDS[SIGN] >= 0 ? IDS[SIGN] : IDS[COLOURS])
  shapes()
  gfxDraw(IDS[SKY], 3)
  // `gfxBloom` answers -1 when it could not draw, and -1 names no picture. The
  // scene is bound in its place with a share of nothing, so what the last pass
  // reads is always a picture that exists.
  const glow: i32 = gfxBloom(IDS[HDR], BLOOM_FROM)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxBind(1, IDS[HDR])
  gfxBind(2, glow >= 0 ? glow : IDS[HDR])
  gfxUniform(0, toF64(gfxPassWidth()))
  gfxUniform(1, toF64(gfxPassHeight()))
  gfxUniform(2, glow >= 0 ? BLOOM_SHARE : 0.0)
  // The scale is what is left of the width once its side is a whole number of
  // pixels, so the height it gives can be short of the one drawn: by a row or
  // two in a wide window, and by 12 in one 20 by 320 at a scale of 0.6875. Those
  // rows then repeat the row above them, as they do in `gfxBloom`.
  gfxUniform(4, toF64(gfxPassWidth()) * gfxPassScale())
  gfxUniform(5, toF64(gfxPassHeight()) * gfxPassScale())
  gfxDraw(IDS[FINAL], 3)
  STATE[FRAMES] = STATE[FRAMES] + 1.0
}

/**
 * Sets how brightly polished sphere `i` glows, from the next frame on.
 *
 * @param i the sphere, from 0
 * @param glow how bright, 0 for not at all
 */
export const courtyardGlow = (i: i32, glow: f64): void => {
  const at: i32 = courtyardSphere(i)
  if (at >= 0 && at < COURTYARD_ROOM) {
    const glows: i32 = at * COURTYARD_STRIDE + COURTYARD_GLOW
    if (glows < COURTYARD_RECORDS.length) {
      COURTYARD_RECORDS[glows] = toF32(glow)
    }
  }
}

/**
 * How many frames were drawn.
 *
 * @returns the count since `courtyardSetup`
 */
export const courtyardFrames = (): f64 => STATE[FRAMES]
