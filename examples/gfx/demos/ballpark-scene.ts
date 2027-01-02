// examples/gfx/demos/ballpark-scene.ts: how the ballpark is drawn (WP117 S5).
// The light is the courtyard's: a low sun with a shadow map, lamps, a dusk sky
// that is also what shiny things reflect, and a bloom. What is new is where a
// surface's colour comes from: a folded mesh carries one in each vertex, and a
// part that wears a painted picture lays it over that.
//
// A frame is the shadow map, the park and the sky into a picture that can be
// brighter than white, the bloom, and a last pass that tones it for the screen.
// smoke: skip the module has no main; ballpark.ts links it, and tests/gfx.js runs that
import { gfxBloom, gfxBloomSetup } from "nish/gfx/bloom"
import { gfxBindImage } from "nish/gfx/image"
import { mat4LookAt, mat4Multiply, mat4Orthographic, mat4Perspective } from "nish/gfx/mat4"
import { mergeAttributes } from "nish/gfx/merge"
import {
  GFX_CULL_BACK,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_BLEND_ALPHA,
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
import { WGSL_LIGHT, WGSL_NOISE, WGSL_SHADOW, WGSL_SRGB, WGSL_TONE } from "nish/gfx/wgsl"
import { ballparkImage, ballparkPictures, ballparkRepaint } from "./ballpark-pictures.ts"
import {
  BALLPARK_BALL,
  BALLPARK_BULBS,
  BALLPARK_LIGHTS,
  BALLPARK_MATTE,
  BALLPARK_MESHES,
  BALLPARK_NET,
  BALLPARK_RECORDS,
  BALLPARK_STRIDE,
  ballparkPlace,
} from "./ballpark-place.ts"

/** How far the sun is round from behind the batter, toward +x, in radians. */
const SUN_TURN: f64 = 0.75
/** How high the sun is, in radians. */
const SUN_HIGH: f64 = 0.36
/** How strong the sun is, as `gfxLight` counts it. */
const SUN_STRENGTH: f64 = 7.0
/** The shadow map's texels, the metres of the park it covers, and the z its middle is at. */
const MAP_WIDTH: i32 = 2048
const MAP_HEIGHT: i32 = 2048
const MAP_ACROSS: f64 = 84.0
const MAP_UP: f64 = 44.0
const MAP_FROM: f64 = -20.0
/** How far a shadow's edge spreads, in the map's texels. */
const SHADOW_SOFT: f64 = 1.6
/** The nearest and farthest the camera sees, in metres. */
const NEAR: f64 = 0.3
const FAR: f64 = 220.0
/** The glow: how bright a place must be to have one, and how much of it is added. */
const BLOOM_LEVELS: i32 = 5
const BLOOM_FROM: f64 = 1.2
const BLOOM_SHARE: f64 = 0.24
/** How many painted pictures the shader reads, each at its own slot. */
const WORN: i32 = 4

// IDS: the targets, then the shaders.
const MAP: i32 = 0
const HDR: i32 = 1
const CAST: i32 = 2
const LIT: i32 = 3
const WIRE: i32 = 4
const SKY: i32 = 5
const FINAL: i32 = 6

const IDS = new Int32Array(7)
/** The frames drawn. */
const FRAMES = new Float64Array(1)

const VIEW = new Float32Array(16)
const LOOK = new Float32Array(16)
const LENS = new Float32Array(16)
const SUN_VIEW = new Float32Array(16)

/** What the shaders over the park share: the frame's numbers and how a part is placed. */
const WORLD_WGSL: string = `
struct Vertex {
  @location(0) at: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) colour: vec3<f32>,
  @location(4) place: vec4<f32>,
  @location(5) matter: vec4<f32>,
};
@group(0) @binding(7) var<uniform> frame: array<vec4<f32>, 64>;
fn placed(v: Vertex) -> vec3<f32> {
  return v.at * v.place.w + v.place.xyz;
}
`

/** What casts a shadow, seen from the sun: its depth alone. */
const CAST_WGSL: string = `
@vertex fn vs(v: Vertex) -> @builtin(position) vec4<f32> {
  return mat4x4<f32>(frame[4], frame[5], frame[6], frame[7]) * vec4<f32>(placed(v), 1.0);
}
`

/** The dusk sky in a direction, and the air in front of what is far away. */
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
  let thick = max(far - 42.0, 0.0) / 75.0;
  if (thick <= 0.0) {
    return colour;
  }
  return mix(skyColour(vec3<f32>(way.x, 0.0, way.z)), colour, exp(-thick * thick));
}
fn dusk(normal: vec3<f32>) -> vec3<f32> {
  return mix(vec3<f32>(0.24, 0.17, 0.14), vec3<f32>(0.34, 0.37, 0.52), normal.y * 0.5 + 0.5);
}
`

/**
 * A part in the light. Its matter is its picture, or -1 for none, then how much
 * it glows, how rough it is and how much of a metal.
 */
const LIT_WGSL: string = `
struct Seen {
  @builtin(position) at: vec4<f32>,
  @location(0) place: vec3<f32>,
  @location(1) normal: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) colour: vec3<f32>,
  @location(4) @interpolate(flat) matter: vec4<f32>,
};
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
@group(0) @binding(10) var field: texture_2d_array<f32>;
@group(0) @binding(11) var wire: texture_2d_array<f32>;
@group(0) @binding(12) var plaque: texture_2d_array<f32>;
@group(0) @binding(13) var board: texture_2d_array<f32>;
@group(0) @binding(14) var repeating: sampler;

@vertex fn vs(v: Vertex) -> Seen {
  var out: Seen;
  out.place = placed(v);
  out.at = mat4x4<f32>(frame[0], frame[1], frame[2], frame[3]) * vec4<f32>(out.place, 1.0);
  out.normal = v.normal;
  out.uv = v.uv;
  out.colour = v.colour;
  out.matter = v.matter;
  return out;
}
fn inMap(place: vec3<f32>) -> vec3<f32> {
  let p = mat4x4<f32>(frame[4], frame[5], frame[6], frame[7]) * vec4<f32>(place, 1.0);
  return vec3<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5, p.z - 0.0004);
}
// A picture at a slant is read up to four times along the way it is squeezed,
// from a level that is sharp across it. The level is worked out here, because a
// read that works out its own may not be inside a branch.
fn worn(slot: i32, uv: vec2<f32>, dx: vec2<f32>, dy: vec2<f32>) -> vec4<f32> {
  var texels = 1024.0;
  if (slot == 1) { texels = 64.0; }
  if (slot >= 2) { texels = 512.0; }
  var long = dx;
  if (dot(dy, dy) > dot(dx, dx)) { long = dy; }
  let size = max(length(long), 1e-7);
  let wide = max(abs(dx.x * dy.y - dx.y * dy.x) / size, size * 0.25);
  let level = log2(max(texels * wide, 1.0));
  let reads = i32(clamp(ceil(size / wide - 0.05), 1.0, 4.0));
  let apart = long * ((1.0 - wide / size) / f32(max(reads - 1, 1)));
  var sum = vec4<f32>(0.0);
  for (var i = 0; i < reads; i++) {
    let at = uv + apart * (f32(i) - 0.5 * f32(reads - 1));
    if (slot == 0) { sum += textureSampleLevel(field, repeating, at, 0, level); }
    else if (slot == 1) { sum += textureSampleLevel(wire, repeating, at, 0, level); }
    else if (slot == 2) { sum += textureSampleLevel(plaque, repeating, at, 0, level); }
    else { sum += textureSampleLevel(board, repeating, at, 0, level); }
  }
  return sum / f32(reads);
}
@fragment fn fs(in: Seen) -> @location(0) vec4<f32> {
  let apart = frame[8].xyz - in.place;
  let far = length(apart);
  let toEye = apart / max(far, 1e-4);
  let flat = normalize(in.normal);
  let clear = reflect(-toEye, flat);
  let spread = min(max(length(dpdx(clear)), length(dpdy(clear))), 1.0);
  let dx = dpdx(in.uv);
  let dy = dpdy(in.uv);
  let slot = i32(round(in.matter.x));
  let glow = in.matter.y;
  let rough = in.matter.z;
  let metal = in.matter.w;
  var colour = in.colour;
  var cover = 1.0;
  if (slot == 1) {
    cover = worn(slot, in.uv, dx, dy).a;
  } else if (slot >= 0) {
    let picture = worn(slot, in.uv, dx, dy);
    colour = mix(colour, picture.rgb, picture.a);
  }
  // A wire's own colour is its steel's: its picture says only where it is.
  if (slot == 1) { colour *= vec3<f32>(0.42, 0.46, 0.48); }

  let sun = frame[9];
  let blunt = sqrt(sqrt(rough * rough * rough * rough + spread * spread));
  let facing = smoothstep(0.0, 0.12, dot(flat, sun.xyz));
  let shade = gfxShadowSoft(map, nearer, inMap(in.place + flat * 0.05), frame[8].w);
  let warm = vec3<f32>(1.0, 0.66, 0.4) * sun.w;
  var light = gfxLight(flat, toEye, sun.xyz, colour, blunt, metal) * warm * (shade * facing);
  for (var i = 0; i < 4; i++) {
    let lamp = frame[10 + i];
    let to = lamp.xyz - in.place;
    let far2 = dot(to, to);
    let fade = max(1.0 - far2 / 324.0, 0.0);
    if (fade > 0.0) {
      let way = to * inverseSqrt(max(far2, 1e-4));
      let strong = lamp.w * fade * fade / (far2 + 0.6);
      light += gfxLight(flat, toEye, way, colour, blunt, metal) * vec3<f32>(1.0, 0.6, 0.28) * strong;
    }
  }
  light += colour * dusk(flat) * (1.0 - metal);
  let nv = max(dot(flat, toEye), 0.0);
  let head = mix(vec3<f32>(0.04), colour, metal);
  let edge = head + (max(vec3<f32>(1.0 - rough), head) - head) * pow(1.0 - nv, 5.0);
  let sheen = skyColour(vec3<f32>(clear.x, abs(clear.y), clear.z));
  light += sheen * edge * ((1.0 - rough) * (1.0 - rough));
  light += colour * glow;
  return vec4<f32>(hazed(light, -toEye, far), cover);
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
    return vec4<f32>(hazed(vec3<f32>(0.05, 0.09, 0.035), way, far), 1.0);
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

/** Describes a part's numbers to a shader that draws the folded meshes. */
const partAttributes = (desc: GfxShaderDesc): void => {
  mergeAttributes(desc)
  desc.instanceStride = BALLPARK_STRIDE * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 4)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 5)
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

/** The shader of a lit part, for the picture that is brighter than white. */
const litShader = (): GfxShaderDesc => {
  const lit = new GfxShaderDesc(WORLD_WGSL + WGSL_NOISE + WGSL_LIGHT + WGSL_SHADOW + SKY_WGSL + LIT_WGSL)
  lit.format = GFX_FORMAT_RGBA16F
  lit.depthFormat = GFX_FORMAT_DEPTH24
  partAttributes(lit)
  return lit
}

const shaders = (): boolean => {
  const cast = new GfxShaderDesc(WORLD_WGSL + CAST_WGSL)
  cast.fragment = ""
  cast.format = GFX_FORMAT_NONE
  cast.depthFormat = GFX_FORMAT_DEPTH32F
  partAttributes(cast)
  cast.depthBiasSlope = 1.5
  let good: boolean = keep(CAST, gfxShaderFrom(cast))
  good = keep(LIT, gfxShaderFrom(litShader())) && good
  // The wire is laid over what is behind it and hides none of it.
  const wire = litShader()
  wire.blend = GFX_BLEND_ALPHA
  wire.depthWrite = false
  good = keep(WIRE, gfxShaderFrom(wire)) && good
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
    toF32(MAP_FROM + z * 60.0),
    toF32(0.0),
    toF32(2.0),
    toF32(MAP_FROM)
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
  for (let i: i32 = 0; i < BALLPARK_LIGHTS.length; i = i + 1) {
    gfxFrameUniform(40 + i, BALLPARK_LIGHTS[i])
  }
}

/**
 * Makes everything the park is drawn with, before the first frame.
 *
 * @returns whether all of it was made; when it was not, the park must not be drawn
 */
export const ballparkSetup = (): boolean => {
  FRAMES[0] = 0.0
  const placed = ballparkPlace()
  const painted = ballparkPictures()
  const made = targets()
  const glows = gfxBloomSetup(BLOOM_LEVELS)
  return shaders() && glows && made && painted && placed
}

/** The frame's numbers that follow the camera, for a picture `aspect` times as wide as it is high. */
const look = (eye: Float64Array, at: Float64Array, lens: f64, aspect: f64): void => {
  if (eye.length < 3 || at.length < 3) {
    return
  }
  mat4LookAt(LOOK, toF32(eye[0]), toF32(eye[1]), toF32(eye[2]), toF32(at[0]), toF32(at[1]), toF32(at[2]))
  mat4Perspective(LENS, toF32(lens), toF32(aspect), toF32(NEAR), toF32(FAR))
  mat4Multiply(VIEW, LENS, LOOK)
  for (let i: i32 = 0; i < VIEW.length; i = i + 1) {
    gfxFrameUniform(i, toF64(VIEW[i]))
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

/** Writes this frame's parts, which are one instance each. */
const gather = (): void => {
  for (let i: i32 = 0; i < BALLPARK_RECORDS.length; i = i + 1) {
    if (i < toI32(GFX_MESH_INSTANCES.length)) {
      GFX_MESH_INSTANCES[i] = BALLPARK_RECORDS[i]
    }
  }
}

/** Draws the parts from `first` up to but not `past` with the shader at `slot`. */
const parts = (slot: i32, first: i32, past: i32): void => {
  for (let i: i32 = 0; i < BALLPARK_MESHES.length; i = i + 1) {
    if (i >= first && i < past && slot >= 0 && slot < IDS.length) {
      gfxDrawMesh(IDS[slot], BALLPARK_MESHES[i], i, 1)
    }
  }
}

/**
 * Draws one frame. `ballparkSetup` must have answered true.
 *
 * @param eye where the camera is
 * @param at the point it looks at
 * @param lens how much it sees from the bottom of the picture to the top, in radians
 */
export const ballparkDraw = (eye: Float64Array, at: Float64Array, lens: f64): void => {
  still()
  gather()
  gfxPass(IDS[MAP], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  parts(CAST, BALLPARK_MATTE, BALLPARK_BULBS)
  gfxPass(IDS[HDR], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  look(eye, at, lens, toF64(gfxPassWidth()) / toF64(Math.max(gfxPassHeight(), 1)))
  gfxBindDepth(IDS[MAP])
  for (let i: i32 = 0; i < WORN; i = i + 1) {
    gfxBindImage(i, ballparkImage(i))
  }
  parts(LIT, 0, BALLPARK_NET)
  gfxDraw(IDS[SKY], 3)
  parts(WIRE, BALLPARK_NET, BALLPARK_NET + 1)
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
  FRAMES[0] = FRAMES[0] + 1.0
}

/**
 * Moves the ball, from the next frame on.
 *
 * @param place its x, y and z, at 0, 1 and 2
 */
export const ballparkBall = (place: Float32Array): void => {
  const first: i32 = BALLPARK_BALL * BALLPARK_STRIDE
  for (let i: i32 = 0; i < 3 && i < place.length; i = i + 1) {
    if (first + i < BALLPARK_RECORDS.length) {
      BALLPARK_RECORDS[first + i] = place[i]
    }
  }
}

/**
 * Repaints the scoreboard. It is painted only here, never in a frame, so a frame
 * with no home run in it costs nothing for its words.
 *
 * @param runs the home runs to show
 * @returns whether the board was painted
 */
export const ballparkScore = (runs: i32): boolean => ballparkRepaint(runs)

/**
 * How many frames were drawn.
 *
 * @returns the count since `ballparkSetup`
 */
export const ballparkFrames = (): f64 => FRAMES[0]
