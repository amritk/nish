// The scene the `big` rows are measured on: as much as a real game's frame
// holds. 480 meshes of 750,564 vertices and 1,000,494 indices: a ground of
// 22,500 vertices, 475 standing things no two of which are the same, three
// bodies, and a banner whose 600 vertices are written every frame. A frame is
// 200 draws, 79 into the sun's 2048x2048 shadow map and 121 into the window,
// at four samples and a reversed 32-bit depth, and eighteen characters of 17
// joints, posed every frame, six of them to a draw. It is budgeted as it
// stands and is not to be shrunk.
//
// The camera stands in the middle of a round field and turns. The things are
// numbered round it, so those ahead are a run of numbers: a frame draws the run
// the view holds, and every mesh comes into view in a minute.
//
// A page runs it through nish/page/gfx (bench/realtime/big.mjs builds it).
// tests/gfx/checks/big.js holds its fifth frame on both halves: this page in a
// small canvas, and tests/gfx/big-native.ts natively.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import {
  GFX_CULL_BACK,
  GFX_CULL_NONE,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X3,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxMesh,
  gfxMeshMoving,
  gfxMeshWrite,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_COMPARE_GREATER,
  GFX_COMPARE_LESS,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_WINDOW,
  GFX_LOAD_CLEAR,
  GFX_PASS_DRAWS_AT,
  GFX_PASS_MESHES_AT,
  GFX_PASS_MESH_VERTEX_WORDS_AT,
  GFX_PASS_STATE,
  GFX_TARGET_WINDOW,
  GfxTargetDesc,
  gfxBindDepth,
  gfxPass,
  gfxPassDepth,
  gfxPassesReady,
  gfxTargetWith,
  gfxUniform,
} from "nish/gfx/pass"
import { gfxPoseMix, gfxSkeleton, gfxSkinPose, WGSL_SKIN } from "nish/gfx/skin"

const WIDTH: i32 = 1920
const HEIGHT: i32 = 1080
// The points along a row of a thing's shape, as the array of them is laid out.
const POINTS_ROUND: i32 = 21
// The vertices along a side of the ground, and the metres between two of them.
const GROUND_SIDE: i32 = 150
// `GROUND_SIDE - 1`: the squares along a side.
const GROUND_CELLS: i32 = 149
const GROUND_STEP: f64 = 0.64
// The standing things.
const THINGS: i32 = 475
// Every third thing below this has the finer of the two shapes: 138 of them.
const FINE_BELOW: i32 = 414
// The things a frame draws are the run of them ahead. Those from SHADED_FROM to
// before SHADED_TO of that run also throw shadows.
const SEEN: i32 = 116
const SHADED_FROM: i32 = 20
const SHADED_TO: i32 = 95
const BODIES: i32 = 3
const CHARACTERS: i32 = 18
// `CHARACTERS / BODIES`: the characters of one body, which one draw holds.
const CROWD: i32 = 6
const JOINTS: i32 = 17
// A limb of a body: the vertices along it, its sides, and the vertices round
// it, whose last is the first again.
const LIMB_ROWS: i32 = 10
const LIMB_SPANS: i32 = 9
const LIMB_SIDES: i32 = 15
const LIMB_ROUND: i32 = 16
// The banner: pairs of vertices along it, and the floats of them all.
const BANNER_PAIRS: i32 = 300
const BANNER_SPANS: i32 = 299
const BANNER_FLOATS: i32 = 3600
// A plain vertex is a place and a normal; a body's adds four joints and weights.
const PLAIN_FLOATS: i32 = 6
const BODY_FLOATS: i32 = 14
// The floats an instance is: place and scale; the sine and cosine of its turn,
// a shade and the character's first joint; the sizes along its axes.
const INSTANCE_FLOATS: i32 = 12
// The instances of a frame: the things seen, the characters, the ground and the banner.
const GROUND_INSTANCE: i32 = 134
const BANNER_INSTANCE: i32 = 135
const INSTANCES: i32 = 136
const NEAR: f64 = 0.1
const FAR: f64 = 160.0
// The tangents of half the view's angles, 60 degrees upright and 16:9 wide.
const TAN_Y: f64 = 0.5773502691896257
const TAN_X: f64 = 1.0264004785593347
// The shadow map's side, in texels.
const MAP_SIDE: i32 = 2048
const SECONDS_A_FRAME: f64 = 0.016666666666666666
const TURN: f64 = 6.283185307179586

// One text for every shader, so it is stored and compiled once.
const BIG_WGSL: string = `
struct Frame {
  clip: mat4x4<f32>,
  sun: vec4<f32>,
};
@group(0) @binding(4) var<uniform> colour: vec4<f32>;
@group(0) @binding(7) var<uniform> frame: Frame;
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
// From world to the map's clip space, for the sun at (0.48, 0.8, 0.36): it
// holds the whole field.
const SUN_CLIP = mat4x4<f32>(
  0.01, -0.64 / 60.0, -0.0048, 0.0,
  0.0, 0.01, -0.008, 0.0,
  -0.8 / 60.0, -0.008, -0.0036, 0.0,
  0.0, 0.0, 0.5, 1.0,
);
struct Out {
  @builtin(position) at: vec4<f32>,
  @location(0) normal: vec3<f32>,
  @location(1) shade: f32,
  @location(2) sunlit: vec3<f32>,
};
fn turn(v: vec3<f32>, own: vec4<f32>) -> vec3<f32> {
  return vec3<f32>(v.x * own.y + v.z * own.x, v.y, v.z * own.y - v.x * own.x);
}
fn stand(v: vec3<f32>, place: vec4<f32>, own: vec4<f32>, size: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(place.xyz + turn(v * size.xyz * place.w, own), 1.0);
}
fn seen(world: vec4<f32>, normal: vec3<f32>, own: vec4<f32>) -> Out {
  let sun = (SUN_CLIP * world).xyz;
  let sunlit = vec3<f32>(sun.x * 0.5 + 0.5, 0.5 - sun.y * 0.5, sun.z);
  return Out(frame.clip * world, turn(normal, own), own.z, sunlit);
}
@vertex fn vsShade(@location(0) v: vec3<f32>, @location(2) place: vec4<f32>,
                @location(3) own: vec4<f32>, @location(4) size: vec4<f32>) -> @builtin(position) vec4<f32> {
  return SUN_CLIP * stand(v, place, own, size);
}
@vertex fn vs(@location(0) v: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) place: vec4<f32>, @location(3) own: vec4<f32>,
              @location(4) size: vec4<f32>) -> Out {
  return seen(stand(v, place, own, size), normal / size.xyz, own);
}
@vertex fn bodyShade(@location(0) v: vec3<f32>, @location(5) joints: vec4<f32>,
                    @location(6) weights: vec4<f32>, @location(2) place: vec4<f32>,
                    @location(3) own: vec4<f32>, @location(4) size: vec4<f32>) -> @builtin(position) vec4<f32> {
  return SUN_CLIP * stand(gfxSkinPlace(v, joints, weights, own.w), place, own, size);
}
@vertex fn body(@location(0) v: vec3<f32>, @location(1) normal: vec3<f32>,
                @location(5) joints: vec4<f32>, @location(6) weights: vec4<f32>,
                @location(2) place: vec4<f32>, @location(3) own: vec4<f32>,
                @location(4) size: vec4<f32>) -> Out {
  let world = stand(gfxSkinPlace(v, joints, weights, own.w), place, own, size);
  return seen(world, gfxSkinTurn(normal, joints, weights, own.w), own);
}
// Linear light as the window stores it. The shader encodes, not the window's
// sRGB view: Chromium's SwiftShader resolves four samples into that view
// without encoding them (tests/gfx/shadow-scene.ts).
fn stored(c: vec3<f32>) -> vec3<f32> {
  return select(1.055 * pow(c, vec3<f32>(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3<f32>(0.0031308));
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let lit = textureSampleCompareLevel(map, nearer, in.sunlit.xy, in.sunlit.z);
  let light = lit * max(dot(normalize(in.normal), frame.sun.xyz), 0.0);
  let linear = clamp(colour.rgb * in.shade * (frame.sun.w + light), vec3<f32>(0.0), vec3<f32>(1.0));
  return vec4<f32>(stored(linear), 1.0);
}
`

// The colours of the things, by `thing % 5`.
const THING_LOOK: readonly f64[] = [
  0.16, 0.34, 0.13, 0.42, 0.4, 0.38, 0.5, 0.36, 0.2, 0.55, 0.5, 0.4, 0.3, 0.42, 0.18,
]
// The colours of the three bodies.
const BODY_LOOK: readonly f64[] = [0.65, 0.2, 0.14, 0.16, 0.28, 0.6, 0.7, 0.55, 0.16]
// A body's joints: the parent, where it is from the parent, the limb that
// hangs from it, and the limb's width. Hips, spine, chest, neck, head; then
// upper arm, forearm and hand, left and right; thigh, shin and foot likewise.
const PARENTS: readonly i32[] = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15]
const LIMB_LOOK: readonly f64[] = [
  0.0, 0.92, 0.0, 0.0, 0.16, 0.0, 0.17, 0.0, 0.14, 0.0, 0.0, 0.2, 0.0, 0.16, 0.0, 0.18, 0.0, 0.24, 0.0, 0.0,
  0.16, 0.0, 0.05, 0.0, 0.12, 0.0, 0.0, 0.07, 0.0, 0.1, 0.0, 0.0, 0.26, 0.0, 0.12, 0.23, 0.02, 0.0, 0.0, -0.3,
  0.0, 0.06, 0.0, -0.3, 0.0, 0.0, -0.26, 0.0, 0.05, 0.0, -0.26, 0.0, 0.0, -0.15, 0.03, 0.045, -0.23, 0.02,
  0.0, 0.0, -0.3, 0.0, 0.06, 0.0, -0.3, 0.0, 0.0, -0.26, 0.0, 0.05, 0.0, -0.26, 0.0, 0.0, -0.15, 0.03, 0.045,
  0.1, -0.04, 0.0, 0.0, -0.42, 0.0, 0.09, 0.0, -0.42, 0.0, 0.0, -0.42, 0.0, 0.07, 0.0, -0.42, 0.0, 0.0, -0.02,
  0.2, 0.05, -0.1, -0.04, 0.0, 0.0, -0.42, 0.0, 0.09, 0.0, -0.42, 0.0, 0.0, -0.42, 0.0, 0.07, 0.0, -0.42, 0.0,
  0.0, -0.02, 0.2, 0.05,
]
// How far each joint turns about its left-right axis at the four keys of a step.
const KEY_TURNS: readonly f64[] = [
  0.0, 0.05, 0.05, 0.0, -0.1, 0.6, -0.5, -0.1, -0.6, -0.2, -0.1, -0.5, 0.1, 0.1, 0.5, 0.3, 0.2, 0.0, 0.08,
  0.02, 0.0, -0.1, 0.1, -0.3, -0.1, -0.1, -0.3, -0.1, 0.0, 0.0, 0.0, -0.4, 0.9, 0.1, 0.0, 0.05, 0.05, 0.0,
  -0.1, -0.6, -0.2, -0.1, 0.6, -0.5, -0.1, 0.5, 0.3, 0.2, -0.5, 0.1, 0.1, 0.0, 0.08, 0.02, 0.0, -0.1, -0.1,
  -0.3, -0.1, 0.1, -0.3, -0.1, -0.4, 0.9, 0.1, 0.0, 0.0, 0.0,
]

// [0] the shadow map, [1] the shader of what stands, [2] of the bodies, [3] of
// the banner, [4] what stands into the shadow map, [5] the bodies, [6] the
// banner, [7] the ground's mesh, [8] the banner's, [9] the skeleton.
const IDS = new Int32Array(10)
const THING_MESHES = new Int32Array(475)
const BODY_MESHES = new Int32Array(3)
// [0] the seconds the scene has run, [1] the frames drawn, [2] the frames
// whose passes were not ready, [3] the frames before the last that held less
// than FRAME_HOLDS.
const STATE = new Float64Array(4)
// What nish/gfx took: [0] the vertices of every mesh and [1] their indices;
// then of the frame, from nothing at its start: [2] the draws of the shadow map
// and [3] of the window, [4] the joints posed and [5] the vertices written. [6]
// is the vertices of the largest mesh.
const TAKEN = new Float64Array(7)
// What [2..5] of TAKEN come to in a frame that holds the whole scene.
const FRAME_HOLDS: readonly f64[] = [79.0, 121.0, 306.0, 600.0]
// The camera: [0..2] its place, [3..5] to its right, [6..8] up, [9..11] ahead.
const CAMERA = new Float64Array(12)
// The matrix from world to clip space, a column at a time.
const CLIP = new Float32Array(16)
const BANNER = new Float32Array(3600) // BANNER_FLOATS
// The four keys of a step, and the pose between two of them.
const KEY_A = new Float32Array(170)
const KEY_B = new Float32Array(170)
const KEY_C = new Float32Array(170)
const KEY_D = new Float32Array(170)
const POSE = new Float32Array(170)

/** The part of `value` after the point, for a `value` that is not negative. */
const fraction = (value: f64): f64 => value - Math.floor(value)

/** Entry `at` of a table, or 0 past its end. */
const look = (table: readonly f64[], at: i32): f64 => {
  if (at < 0 || at >= toI32(table.length)) {
    return 0.0
  }
  return table[at]
}

/** Writes three floats at `at` of `out`. */
const put = (out: Float32Array, at: i32, x: f64, y: f64, z: f64): void => {
  if (at < 0 || at > toI32(out.length) - 3) {
    return
  }
  out[at] = toF32(x)
  out[at + 1] = toF32(y)
  out[at + 2] = toF32(z)
}

/** How high the ground is at a place: level in the middle, hills towards the edge. */
const hill = (x: f64, z: f64): f64 =>
  (x * x + z * z) * 0.0016 * (1.0 + 0.5 * Math.sin(x * 0.21) * Math.cos(z * 0.17))

/** Counts what nish/gfx took of mesh `id`, and answers the id. */
const took = (id: i32, before: f64, stride: i32, indices: i32): i32 => {
  if (id >= 0) {
    const vertices: f64 = (GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] - before) / toF64(stride)
    TAKEN[0] = TAKEN[0] + vertices
    TAKEN[6] = Math.max(TAKEN[6], vertices)
    TAKEN[1] = TAKEN[1] + toF64(indices)
  }
  return id
}

/** Declares a mesh that keeps its shape. */
const declare = (vertices: Float32Array, stride: i32, indices: Int32Array): i32 => {
  const before: f64 = GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT]
  return took(gfxMesh(vertices, indices), before, stride, toI32(indices.length))
}

/** Writes the two triangles of quad `cell`, whose corners go round counter-clockwise. */
const quad = (out: Int32Array, cell: i32, a: i32, b: i32, c: i32, d: i32): void => {
  if (cell < 0 || cell > 65535) {
    return
  }
  const at: i32 = cell * 6
  if (at > toI32(out.length) - 6) {
    return
  }
  out[at] = a
  out[at + 1] = b
  out[at + 2] = c
  out[at + 3] = a
  out[at + 4] = c
  out[at + 5] = d
}

/** Declares the ground: a lattice of smooth hills. */
const ground = (): i32 => {
  const vertices = new Float32Array(135000) // GROUND_SIDE * GROUND_SIDE * PLAIN_FLOATS
  const indices = new Int32Array(133206) // GROUND_CELLS * GROUND_CELLS * 6
  const middle: f64 = toF64(GROUND_CELLS) * 0.5
  for (let row: i32 = 0; row < GROUND_SIDE; row++) {
    for (let column: i32 = 0; column < GROUND_SIDE; column++) {
      const x: f64 = (toF64(column) - middle) * GROUND_STEP
      const z: f64 = (toF64(row) - middle) * GROUND_STEP
      const at: i32 = (row * GROUND_SIDE + column) * PLAIN_FLOATS
      const sx: f64 = (hill(x + 0.1, z) - hill(x - 0.1, z)) * 5.0
      const sz: f64 = (hill(x, z + 0.1) - hill(x, z - 0.1)) * 5.0
      const size: f64 = Math.sqrt(sx * sx + sz * sz + 1.0)
      put(vertices, at, x, hill(x, z), z)
      put(vertices, at + 3, -sx / size, 1.0 / size, -sz / size)
    }
  }
  for (let row: i32 = 0; row < GROUND_CELLS; row++) {
    for (let column: i32 = 0; column < GROUND_CELLS; column++) {
      const a: i32 = row * GROUND_SIDE + column
      quad(indices, row * GROUND_CELLS + column, a, a + GROUND_SIDE, a + GROUND_SIDE + 1, a + 1)
    }
  }
  return declare(vertices, PLAIN_FLOATS, indices)
}

/** How wide a thing of `kind` is at `t` of its height: a tree, a boulder, a post, a jar, a bush. */
const outline = (kind: i32, t: f64): f64 => {
  if (kind === 0) {
    return t < 0.25 ? 0.12 : 0.62 * (1.0 - t) * (0.8 + 0.5 * fraction(t * 4.0))
  }
  const round: f64 = Math.sqrt(t * (1.0 - t)) * 2.0
  if (kind === 1) {
    return 0.9 * round
  }
  if (kind === 2) {
    return t > 0.85 ? 0.26 : 0.16
  }
  if (kind === 3) {
    return 0.3 + 0.3 * Math.sin(t * 5.0)
  }
  return 0.7 * round * (0.85 + 0.15 * Math.cos(t * 22.0))
}

/** Writes point `from` of `points` to the place of vertex `to`. */
const corner = (out: Float32Array, to: i32, points: Float64Array, from: i32): void => {
  if (to < 0 || to > 65535 || from < 0 || from > 65535) {
    return
  }
  const at: i32 = from * 3
  if (at > toI32(points.length) - 3) {
    return
  }
  put(out, to * PLAIN_FLOATS, points[at], points[at + 1], points[at + 2])
}

/** One coordinate of a vertex's place, less that of another. */
const between = (out: Float32Array, a: i32, b: i32, axis: i32): f64 => {
  if (a < 0 || a > 65535 || b < 0 || b > 65535 || axis < 0 || axis > 2) {
    return 0.0
  }
  const p: i32 = a * PLAIN_FLOATS + axis
  const q: i32 = b * PLAIN_FLOATS + axis
  if (p >= toI32(out.length) || q >= toI32(out.length)) {
    return 0.0
  }
  return toF64(out[p]) - toF64(out[q])
}

/** Gives the `count` vertices from `a` on the way the face of `a`, `b` and `c` looks. */
const face = (out: Float32Array, a: i32, count: i32, b: i32, c: i32): void => {
  const ux: f64 = between(out, b, a, 0)
  const uy: f64 = between(out, b, a, 1)
  const uz: f64 = between(out, b, a, 2)
  const vx: f64 = between(out, c, a, 0)
  const vy: f64 = between(out, c, a, 1)
  const vz: f64 = between(out, c, a, 2)
  const x: f64 = uy * vz - uz * vy
  const y: f64 = uz * vx - ux * vz
  const z: f64 = ux * vy - uy * vx
  const size: f64 = Math.sqrt(x * x + y * y + z * z)
  // A triangle at a tip has no area and is not drawn.
  const scale: f64 = size > 1e-12 ? 1.0 / size : 0.0
  if (a < 0 || a > 65535) {
    return
  }
  for (let i: i32 = 0; i < count && i < 4; i++) {
    put(out, (a + i) * PLAIN_FLOATS + 3, x * scale, y * scale, z * scale)
  }
}

/**
 * Declares thing `id`: a shape turned about its height, a metre tall, dented
 * its own way, and flat-shaded, so no two faces share a vertex. It is `rows`
 * faces high and `sides` round. The two triangles of a face share their
 * vertices when `corners` is 4 and not when it is 6.
 */
const shape = (id: i32, rows: i32, sides: i32, corners: i32): i32 => {
  if (
    id < 0 ||
    id >= THINGS ||
    rows < 1 ||
    rows > 19 ||
    sides < 3 ||
    sides > 20 ||
    corners < 4 ||
    corners > 6
  ) {
    return -1
  }
  const faces: i32 = rows * sides
  if (faces < 1 || faces > 380) {
    return -1
  }
  const floats: i32 = faces * corners * PLAIN_FLOATS
  const drawn: i32 = faces * 6
  if (floats < 0 || drawn < 0) {
    return -1
  }
  const points = new Float64Array(1260) // 20 rows of POINTS_ROUND points
  const vertices = new Float32Array(floats)
  const indices = new Int32Array(drawn)
  const dent: f64 = fraction(toF64(id) * 0.6180339887498949) * TURN
  const waves: f64 = toF64(2 + (id % 4))
  for (let row: i32 = 0; row < 20 && row < rows + 1; row++) {
    const t: f64 = toF64(row) / toF64(rows)
    const wide: f64 = row === 0 || row === rows ? 0.0 : outline(id % 5, t)
    for (let side: i32 = 0; side < POINTS_ROUND && side < sides + 1; side++) {
      const angle: f64 = (toF64(side % sides) / toF64(sides)) * TURN
      const radius: f64 = wide * (1.0 + 0.12 * Math.sin(angle * waves + dent + t * 3.0))
      const at: i32 = (row * POINTS_ROUND + side) * 3
      if (at < points.length - 2) {
        points[at] = Math.sin(angle) * radius
        points[at + 1] = t
        points[at + 2] = Math.cos(angle) * radius
      }
    }
  }
  for (let row: i32 = 0; row < rows; row++) {
    for (let side: i32 = 0; side < sides; side++) {
      const cell: i32 = row * sides + side
      const point: i32 = row * POINTS_ROUND + side
      const to: i32 = cell * corners
      corner(vertices, to, points, point)
      corner(vertices, to + 1, points, point + 1)
      corner(vertices, to + 2, points, point + POINTS_ROUND + 1)
      if (corners === 4) {
        corner(vertices, to + 3, points, point + POINTS_ROUND)
        // Two of the first three corners are one point at the lower tip.
        if (row === 0) {
          face(vertices, to, 4, to + 2, to + 3)
        } else {
          face(vertices, to, 4, to + 1, to + 2)
        }
        quad(indices, cell, to, to + 1, to + 2, to + 3)
      } else {
        corner(vertices, to + 3, points, point)
        corner(vertices, to + 4, points, point + POINTS_ROUND + 1)
        corner(vertices, to + 5, points, point + POINTS_ROUND)
        face(vertices, to, 3, to + 1, to + 2)
        face(vertices, to + 3, 3, to + 4, to + 5)
      }
    }
  }
  if (corners === 6) {
    for (let i: i32 = 0; i < indices.length; i++) {
      indices[i] = i
    }
  }
  return declare(vertices, PLAIN_FLOATS, indices)
}

/** Declares thing `id`, in the finer shape or the plainer. */
const thing = (id: i32): i32 =>
  id % 3 === 0 && id < FINE_BELOW ? shape(id, 19, 20, 4) : shape(id, 14, 18, 6)

/** Writes the joints and weights of a body's vertex `at`: `joint`, and its parent by `share`. */
const weigh = (out: Float32Array, at: i32, joint: i32, share: f64): void => {
  if (at < 0 || at > toI32(out.length) - 14 || joint < 0 || joint >= JOINTS) {
    return
  }
  const parent: i32 = PARENTS[joint]
  out[at + 6] = toF32(joint)
  out[at + 7] = toF32(parent < 0 ? joint : parent)
  out[at + 10] = toF32(1.0 - share)
  out[at + 11] = toF32(share)
}

/**
 * Declares a body: a limb hanging from each joint, round and closed at both
 * ends, whose first quarter bends with the joint's parent. `stout` is how wide
 * it is.
 */
const body = (stout: f64): i32 => {
  const vertices = new Float32Array(38080) // JOINTS * LIMB_ROWS * LIMB_ROUND * BODY_FLOATS
  const indices = new Int32Array(13770) // JOINTS * LIMB_SPANS * LIMB_SIDES * 6
  // Where each joint is in the body's own space, at rest.
  const places = new Float64Array(51) // JOINTS * 3
  for (let joint: i32 = 0; joint < JOINTS; joint++) {
    const from: i32 = joint * 7
    const parent: i32 = PARENTS[joint]
    for (let axis: i32 = 0; axis < 3; axis++) {
      const above: f64 = parent >= 0 && parent < JOINTS ? places[parent * 3 + axis] : 0.0
      places[joint * 3 + axis] = above + look(LIMB_LOOK, from + axis)
    }
    const dx: f64 = look(LIMB_LOOK, from + 3)
    const dy: f64 = look(LIMB_LOOK, from + 4)
    const dz: f64 = look(LIMB_LOOK, from + 5)
    const wide: f64 = look(LIMB_LOOK, from + 6) * stout
    const long: f64 = Math.sqrt(dx * dx + dy * dy + dz * dz)
    // Along the limb, then two ways across it: x, and the one square to both.
    const ay: f64 = dy / long
    const az: f64 = dz / long
    for (let row: i32 = 0; row < LIMB_ROWS; row++) {
      const t: f64 = toF64(row) / toF64(LIMB_SPANS)
      const swing: f64 = (t - 0.5) * Math.PI
      const out: f64 = Math.cos(swing)
      const along: f64 = Math.sin(swing)
      const far: f64 = (0.5 + along * 0.5) * long * 1.1
      for (let side: i32 = 0; side < LIMB_ROUND; side++) {
        const angle: f64 = (toF64(side % LIMB_SIDES) / toF64(LIMB_SIDES)) * TURN
        const s: f64 = Math.sin(angle) * out
        const c: f64 = Math.cos(angle) * out
        const at: i32 = ((joint * LIMB_ROWS + row) * LIMB_ROUND + side) * BODY_FLOATS
        put(
          vertices,
          at,
          places[joint * 3] + c * wide,
          places[joint * 3 + 1] + ay * far - az * s * wide,
          places[joint * 3 + 2] + az * far + ay * s * wide
        )
        // The way out of an egg as wide as it is long is near enough for cloth.
        put(vertices, at + 3, c, ay * along - az * s, az * along + ay * s)
        weigh(vertices, at, joint, t < 0.25 ? 0.5 - t * 2.0 : 0.0)
      }
    }
    for (let row: i32 = 0; row < LIMB_SPANS; row++) {
      for (let side: i32 = 0; side < LIMB_SIDES; side++) {
        const a: i32 = (joint * LIMB_ROWS + row) * LIMB_ROUND + side
        const cell: i32 = (joint * LIMB_SPANS + row) * LIMB_SIDES + side
        quad(indices, cell, a, a + LIMB_ROUND, a + LIMB_ROUND + 1, a + 1)
      }
    }
  }
  return declare(vertices, BODY_FLOATS, indices)
}

/** Writes key `key` of a step to `pose`; key -1 is the body at rest. */
const keyPose = (pose: Float32Array, key: i32): void => {
  if (key < -1 || key > 3) {
    return
  }
  for (let joint: i32 = 0; joint < JOINTS; joint++) {
    const at: i32 = joint * 10
    if (at > toI32(pose.length) - 10) {
      return
    }
    const half: f64 = key < 0 ? 0.0 : look(KEY_TURNS, key * JOINTS + joint) * 0.5
    put(pose, at, look(LIMB_LOOK, joint * 7), look(LIMB_LOOK, joint * 7 + 1), look(LIMB_LOOK, joint * 7 + 2))
    put(pose, at + 3, Math.sin(half), 0.0, 0.0)
    pose[at + 6] = toF32(Math.cos(half))
    put(pose, at + 7, 1.0, 1.0, 1.0)
  }
}

/** Declares the skeleton the bodies share, and writes its keys. */
const skeleton = (): i32 => {
  const parents = new Int32Array(17) // JOINTS
  for (let joint: i32 = 0; joint < JOINTS; joint++) {
    parents[joint] = PARENTS[joint]
  }
  keyPose(KEY_A, 0)
  keyPose(KEY_B, 1)
  keyPose(KEY_C, 2)
  keyPose(KEY_D, 3)
  keyPose(POSE, -1)
  return gfxSkeleton(parents, POSE)
}

/** Declares the banner: a strip whose vertices every frame writes. */
const banner = (): i32 => {
  const indices = new Int32Array(1794) // BANNER_SPANS * 6
  for (let pair: i32 = 0; pair < BANNER_SPANS; pair++) {
    quad(indices, pair, pair * 2, pair * 2 + 2, pair * 2 + 3, pair * 2 + 1)
  }
  const before: f64 = GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT]
  return took(gfxMeshMoving(BANNER_FLOATS, indices), before, PLAIN_FLOATS, toI32(indices.length))
}

/** Declares a shader of the window, or of the shadow map, over the plain vertices or the bodies'. */
const shader = (cast: boolean, skinned: boolean, cull: i32): i32 => {
  const desc = new GfxShaderDesc([WGSL_SKIN, BIG_WGSL].join(""))
  desc.vertexStride = (skinned ? BODY_FLOATS : PLAIN_FLOATS) * 4
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 12, 1)
  if (skinned) {
    desc.attribute(GFX_VERTEX_F32X4, 24, 5)
    desc.attribute(GFX_VERTEX_F32X4, 40, 6)
  }
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 2)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 3)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 32, 4)
  desc.cull = cull
  desc.depthFormat = GFX_FORMAT_DEPTH32F
  desc.depthWrite = true
  if (!cast) {
    desc.vertex = skinned ? "body" : "vs"
    desc.format = GFX_FORMAT_WINDOW
    desc.depthCompare = GFX_COMPARE_GREATER
    return gfxShaderFrom(desc)
  }
  // Pushed back, so that a lit face does not shade itself.
  desc.vertex = skinned ? "bodyShade" : "vsShade"
  desc.fragment = ""
  desc.format = GFX_FORMAT_NONE
  desc.depthCompare = GFX_COMPARE_LESS
  desc.depthBias = 2
  desc.depthBiasSlope = 2.0
  return gfxShaderFrom(desc)
}

/** Declares the shadow map, the shaders, every mesh and the skeleton. */
export const setup = (): void => {
  const map = new GfxTargetDesc()
  map.width = MAP_SIDE
  map.height = MAP_SIDE
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  IDS[0] = gfxTargetWith(map)
  IDS[1] = shader(false, false, GFX_CULL_BACK)
  IDS[2] = shader(false, true, GFX_CULL_BACK)
  IDS[3] = shader(false, false, GFX_CULL_NONE)
  IDS[4] = shader(true, false, GFX_CULL_BACK)
  IDS[5] = shader(true, true, GFX_CULL_BACK)
  IDS[6] = shader(true, false, GFX_CULL_NONE)
  IDS[7] = ground()
  IDS[8] = banner()
  for (let id: i32 = 0; id < BODIES; id++) {
    BODY_MESHES[id] = body(0.85 + 0.2 * toF64(id))
  }
  for (let id: i32 = 0; id < THINGS; id++) {
    THING_MESHES[id] = thing(id)
  }
  IDS[9] = skeleton()
}

/** Writes row `row` of the matrix from world to clip space, from the camera's `axis` times `scale`. */
const clipRow = (row: i32, axis: i32, scale: f64, plus: f64): void => {
  if (axis < 0 || axis > 9 || row < 0 || row > 3) {
    return
  }
  const x: f64 = CAMERA[axis]
  const y: f64 = CAMERA[axis + 1]
  const z: f64 = CAMERA[axis + 2]
  const away: f64 = x * CAMERA[0] + y * CAMERA[1] + z * CAMERA[2]
  CLIP[row] = toF32(x * scale)
  CLIP[row + 4] = toF32(y * scale)
  CLIP[row + 8] = toF32(z * scale)
  CLIP[row + 12] = toF32(plus - away * scale)
}

/** Where the camera looks at the scene's time, in radians round the field. */
const heading = (): f64 => fraction(STATE[0] * 0.016) * TURN

/** Turns the camera to `facing`, a little down. */
const turnCamera = (facing: f64): void => {
  const s: f64 = Math.sin(facing)
  const c: f64 = Math.cos(facing)
  const down: f64 = 0.16
  const level: f64 = Math.sqrt(1.0 - down * down)
  CAMERA[1] = 3.2
  CAMERA[3] = -c
  CAMERA[5] = s
  CAMERA[6] = s * down
  CAMERA[7] = level
  CAMERA[8] = c * down
  CAMERA[9] = s * level
  CAMERA[10] = -down
  CAMERA[11] = c * level
  clipRow(0, 3, 1.0 / TAN_X, 0.0)
  clipRow(1, 6, 1.0 / TAN_Y, 0.0)
  clipRow(2, 9, -NEAR / (FAR - NEAR), (NEAR * FAR) / (FAR - NEAR))
  clipRow(3, 9, 1.0, 0.0)
}

/** Writes instance `id`: a place on the ground, a scale, a turn, a shade and a first joint. */
const instance = (id: i32, x: f64, z: f64, scale: f64, turn: f64, shade: f64, joint: i32): void => {
  if (id < 0 || id >= INSTANCES) {
    return
  }
  const at: i32 = id * INSTANCE_FLOATS
  GFX_MESH_INSTANCES[at] = toF32(x)
  GFX_MESH_INSTANCES[at + 1] = toF32(hill(x, z))
  GFX_MESH_INSTANCES[at + 2] = toF32(z)
  GFX_MESH_INSTANCES[at + 3] = toF32(scale)
  GFX_MESH_INSTANCES[at + 4] = toF32(Math.sin(turn))
  GFX_MESH_INSTANCES[at + 5] = toF32(Math.cos(turn))
  GFX_MESH_INSTANCES[at + 6] = toF32(shade)
  GFX_MESH_INSTANCES[at + 7] = toF32(joint)
  GFX_MESH_INSTANCES[at + 8] = toF32(1.0)
  GFX_MESH_INSTANCES[at + 9] = toF32(1.0)
  GFX_MESH_INSTANCES[at + 10] = toF32(1.0)
}

/** The thing the frame's run starts with, for a camera that looks to `facing`. */
const firstSeen = (facing: f64): i32 => {
  const ahead: i32 = toI32(Math.floor((facing / TURN) * toF64(THINGS)))
  if (ahead < 0 || ahead > THINGS) {
    return 0
  }
  return (ahead + THINGS - SEEN / 2) % THINGS
}

/** Stands the things of the frame's run round the field. */
const standThings = (first: i32): void => {
  if (first < 0 || first >= THINGS) {
    return
  }
  for (let i: i32 = 0; i < SEEN; i++) {
    const id: i32 = (first + i) % THINGS
    const angle: f64 = (toF64(id) / toF64(THINGS)) * TURN
    const far: f64 = 15.0 + 29.0 * fraction(toF64(id) * 0.6180339887498949)
    const own: f64 = fraction(toF64(id) * 0.41421356237309515)
    const scale: f64 = id % 5 === 0 ? 4.0 + 2.5 * own : 1.0 + 1.4 * own
    instance(i, Math.sin(angle) * far, Math.cos(angle) * far, scale, own * TURN, 0.8 + 0.4 * own, 0)
  }
}

/** Poses character `id` on its way through a step that began `phase` steps ago. */
const poseCharacter = (id: i32, phase: f64): boolean => {
  const key: f64 = fraction(phase) * 4.0
  const on: f32 = toF32(fraction(key))
  if (key < 1.0) {
    gfxPoseMix(POSE, KEY_A, KEY_B, on)
  } else if (key < 2.0) {
    gfxPoseMix(POSE, KEY_B, KEY_C, on)
  } else if (key < 3.0) {
    gfxPoseMix(POSE, KEY_C, KEY_D, on)
  } else {
    gfxPoseMix(POSE, KEY_D, KEY_A, on)
  }
  return gfxSkinPose(IDS[9], POSE, 0, id * JOINTS)
}

/** Walks the characters round the camera, three rows of six, each at its own place in a step. */
const walk = (facing: f64): void => {
  let posed: f64 = 0.0
  for (let id: i32 = 0; id < CHARACTERS; id++) {
    const row: i32 = id / CROWD
    const angle: f64 = facing + (toF64(id % CROWD) - 2.5) * 0.22 + toF64(row) * 0.07
    const far: f64 = 5.0 + 2.2 * toF64(row)
    const shade: f64 = 0.8 + 0.07 * toF64(id % CROWD)
    instance(
      SEEN + id,
      Math.sin(angle) * far,
      Math.cos(angle) * far,
      1.0,
      angle + Math.PI * 0.5,
      shade,
      id * JOINTS
    )
    if (poseCharacter(id, STATE[0] * 0.9 + toF64(id) * 0.29)) {
      posed = posed + toF64(JOINTS)
    }
  }
  TAKEN[4] = posed
}

/** Waves the banner, every vertex of it, and sends it whole. */
const wave = (): void => {
  const time: f64 = STATE[0]
  for (let pair: i32 = 0; pair < BANNER_PAIRS; pair++) {
    const x: f64 = (toF64(pair) / toF64(BANNER_SPANS) - 0.5) * 11.0
    const z: f64 = 0.5 * Math.sin(x * 1.3 + time * 2.0)
    const slope: f64 = 0.65 * Math.cos(x * 1.3 + time * 2.0)
    const y: f64 = 4.6 + 0.25 * Math.sin(x * 0.9 - time * 1.4)
    const size: f64 = Math.sqrt(1.0 + slope * slope)
    const at: i32 = pair * PLAIN_FLOATS * 2
    put(BANNER, at, x, y - 0.45, z)
    put(BANNER, at + 3, -slope / size, 0.0, 1.0 / size)
    put(BANNER, at + 6, x, y + 0.45, z)
    put(BANNER, at + 9, -slope / size, 0.0, 1.0 / size)
  }
  TAKEN[5] = gfxMeshWrite(IDS[8], 0, BANNER, BANNER_FLOATS) ? toF64(BANNER_FLOATS / PLAIN_FLOATS) : 0.0
}

/** Records a draw of `count` instances from `first`, in the colour at `at` of `table`. */
const drawIn = (ink: i32, mesh: i32, first: i32, count: i32, table: readonly f64[], at: i32): void => {
  gfxUniform(0, look(table, at))
  gfxUniform(1, look(table, at + 1))
  gfxUniform(2, look(table, at + 2))
  gfxDrawMesh(ink, mesh, first, count)
}

/** Records the characters, the banner and the things of the run from `skip` to before `end`. */
const drawStanding = (plain: i32, skinned: i32, cloth: i32, first: i32, skip: i32, end: i32): void => {
  for (let id: i32 = 0; id < BODIES; id++) {
    drawIn(skinned, BODY_MESHES[id], SEEN + id * CROWD, CROWD, BODY_LOOK, id * 3)
  }
  drawIn(cloth, IDS[8], BANNER_INSTANCE, 1, BODY_LOOK, 0)
  if (first < 0 || first >= THINGS) {
    return
  }
  for (let i: i32 = skip; i < end && i < SEEN; i++) {
    const id: i32 = (first + i) % THINGS
    if (id >= 0 && id < THINGS) {
      drawIn(plain, THING_MESHES[id], i, 1, THING_LOOK, (id % 5) * 3)
    }
  }
}

/** Whether the frame has drawn, posed and written all that the scene holds. */
const heldAll = (): boolean => {
  for (let i: i32 = 0; i < 4; i++) {
    if (TAKEN[2 + i] !== FRAME_HOLDS[i]) {
      return false
    }
  }
  return true
}

/**
 * Counts the frame, and the one before it when its passes were not ready or it
 * held less than the whole scene. Then it starts the frame's own counts again,
 * so that work the frame leaves out is not read from the frame before.
 */
export const draw = (alpha: f64): void => {
  if (STATE[1] >= 1.0) {
    if (!gfxPassesReady()) {
      STATE[2] = STATE[2] + 1.0
    }
    if (!heldAll()) {
      STATE[3] = STATE[3] + 1.0
    }
  }
  STATE[1] = STATE[1] + 1.0
  for (let i: i32 = 2; i < 6; i++) {
    TAKEN[i] = 0.0
  }
}

/** Moves the scene on by a frame and draws it: its shadows into the map, then itself into the window. */
export const post = (alpha: f64): void => {
  STATE[0] = STATE[0] + SECONDS_A_FRAME
  const facing: f64 = heading()
  const first: i32 = firstSeen(facing)
  turnCamera(facing)
  standThings(first)
  walk(facing)
  wave()
  instance(GROUND_INSTANCE, 0.0, 0.0, 1.0, 0.0, 1.0, 0)
  instance(BANNER_INSTANCE, Math.sin(facing) * 12.0, Math.cos(facing) * 12.0, 1.0, facing + Math.PI, 1.0, 0)
  for (let i: i32 = 0; i < CLIP.length; i++) {
    gfxFrameUniform(i, toF64(CLIP[i]))
  }
  gfxFrameUniform(16, 0.48)
  gfxFrameUniform(17, 0.8)
  gfxFrameUniform(18, 0.36)
  gfxFrameUniform(19, 0.35)
  gfxPass(IDS[0], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 0.0)
  drawStanding(IDS[4], IDS[5], IDS[6], first, SHADED_FROM, SHADED_TO)
  TAKEN[2] = GFX_PASS_STATE[GFX_PASS_DRAWS_AT]
  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.77, 0.855, 0.93, 1.0)
  gfxPassDepth(0.0)
  gfxBindDepth(IDS[0])
  drawStanding(IDS[1], IDS[2], IDS[3], first, 0, SEEN)
  drawIn(IDS[1], IDS[7], GROUND_INSTANCE, 1, THING_LOOK, 12)
  TAKEN[3] = GFX_PASS_STATE[GFX_PASS_DRAWS_AT] - TAKEN[2]
}

/**
 * Starts the app: in a page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  const app = new App(draw)
  app.width = WIDTH
  app.height = HEIGHT
  app.presentMode = GFX_PRESENT_FIFO
  app.setup = setup
  app.post = post
  app.windowSamples = 4
  app.windowDepth = GFX_FORMAT_DEPTH32F
  return runApp(app)
}

/**
 * The frames drawn, those not ready and those short, which drew, posed or wrote
 * less than the whole scene, the last one among them. Then what nish/gfx took:
 * the last frame's draws, into the shadow map and the window, the joints it
 * posed and the vertices it wrote; then every mesh, with the vertices of the
 * largest and the vertices and indices of them all.
 */
export const counts = (): string =>
  `frames ${STATE[1]} unready ${STATE[2]} short ${heldAll() ? STATE[3] : STATE[3] + 1.0} draws ${TAKEN[2]} and ${TAKEN[3]} joints ${TAKEN[4]} written ${TAKEN[5]} meshes ${GFX_PASS_STATE[GFX_PASS_MESHES_AT]} largest ${TAKEN[6]} vertices ${TAKEN[0]} indices ${TAKEN[1]}`
