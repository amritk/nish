// The scene WP111's rows are measured on: 450 boxes that stand still, in 13
// groups of one colour each, and 100 walking figures of 7 parts, drawn as 20
// instanced meshes, back faces culled, at 1920x1080. A frame draws them three
// times: into the sun's 2048x2048 shadow map, then in one pass into the window,
// at four samples in linear light, into a reversed 32-bit depth alone and in
// colour where the depth is equal, so a pixel is shaded once. It is budgeted as
// it stands and is not to be shrunk.
//
// The map holds what the camera sees and nothing else, so a box behind the
// camera throws no shadow into view: each frame has one set of instances.
//
// A page runs it through nish/page/gfx (bench/realtime/scene.mjs builds it).
// `drawData` is the row "Building a frame's draw data" by itself: the camera,
// the culling and the instances of a frame, with nothing recorded or drawn.
import { App, GFX_PRESENT_FIFO, runApp } from "nish/gfx"
import { gfxLateLook, gfxLockPointer, gfxReadInput } from "nish/gfx/input"
import {
  GFX_CULL_BACK,
  GFX_MESH_INSTANCES,
  GFX_VERTEX_F32X3,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_COMPARE_EQUAL,
  GFX_COMPARE_GREATER,
  GFX_COMPARE_LESS,
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_NONE,
  GFX_FORMAT_WINDOW,
  GFX_LOAD_CLEAR,
  GFX_TARGET_WINDOW,
  GfxTargetDesc,
  gfxBindDepth,
  gfxPass,
  gfxPassDepth,
  gfxPassesReady,
  gfxTargetWith,
  gfxUniform,
} from "nish/gfx/pass"
import { abs, add, and, bitmask, f32x4, ge, le, mul, splatF32x4, sub } from "nish:simd"

const WIDTH: i32 = 1920
const HEIGHT: i32 = 1080
const BOXES: i32 = 450
const GROUPS: i32 = 13
const FIGURES: i32 = 100
const PARTS: i32 = 7
// `GROUPS + PARTS`: a draw a group, and one a part.
const DRAWS: i32 = 20
// The floats an instance is: place and shade; half size and the joint's
// distance from the box's middle; the sine and cosine of its yaw and pitch.
const INSTANCE_FLOATS: i32 = 12
// The last instance the scene can fill: every box and every part in view.
const LAST_INSTANCE: i32 = 1149
// Half the side of the square field, in metres.
const FIELD: f64 = 40.0
const NEAR: f64 = 0.1
const FAR: f64 = 160.0
// The tangents of half the view's angles, 60 degrees upright and 16:9 wide.
const TAN_Y: f64 = 0.5773502691896257
const TAN_X: f64 = 1.0264004785593347
// The shadow map's side, in texels.
const MAP_SIDE: i32 = 2048
const SECONDS_A_FRAME: f64 = 0.016666666666666666
// How far a pixel of mouse motion turns the camera.
const RADIANS_A_PIXEL: f64 = 0.0005
// The sphere round a figure, by which it is culled as one.
const FIGURE_RADIUS: f64 = 1.1

const SCENE_WGSL: string = `
struct Frame {
  clip: mat4x4<f32>,
  sun: vec4<f32>,
};
@group(0) @binding(4) var<uniform> colour: vec4<f32>;
@group(0) @binding(7) var<uniform> frame: Frame;
@group(0) @binding(8) var map: texture_depth_2d;
@group(0) @binding(9) var nearer: sampler_comparison;
// From world to the map's clip space, for the sun at (0.48, 0.8, 0.36): 60 m
// each way across it and 50 m each way along it, which holds the whole field.
const SUN_CLIP = mat4x4<f32>(
  0.01, -0.64 / 60.0, -0.0048, 0.0,
  0.0, 0.01, -0.008, 0.0,
  -0.8 / 60.0, -0.008, -0.0036, 0.0,
  0.0, 0.0, 0.5, 1.0,
);
struct Out {
  @invariant @builtin(position) at: vec4<f32>,
  @location(0) normal: vec3<f32>,
  @location(1) shade: f32,
  @location(2) sunlit: vec3<f32>,
};
fn turn(v: vec3<f32>, angles: vec4<f32>) -> vec3<f32> {
  let y = v.y * angles.w - v.z * angles.z;
  let z = v.y * angles.z + v.z * angles.w;
  return vec3<f32>(v.x * angles.y + z * angles.x, y, z * angles.y - v.x * angles.x);
}
fn stand(corner: vec3<f32>, place: vec4<f32>, size: vec4<f32>, angles: vec4<f32>) -> vec4<f32> {
  let local = corner * size.xyz - vec3<f32>(0.0, size.w, 0.0);
  return vec4<f32>(place.xyz + turn(local, angles), 1.0);
}
@vertex fn shadow(@location(0) corner: vec3<f32>, @location(2) place: vec4<f32>,
                @location(3) size: vec4<f32>, @location(4) angles: vec4<f32>) -> @builtin(position) vec4<f32> {
  return SUN_CLIP * stand(corner, place, size, angles);
}
@vertex fn vs(@location(0) corner: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) place: vec4<f32>, @location(3) size: vec4<f32>,
              @location(4) angles: vec4<f32>) -> Out {
  let world = stand(corner, place, size, angles);
  let sun = (SUN_CLIP * world).xyz;
  let sunlit = vec3<f32>(sun.x * 0.5 + 0.5, 0.5 - sun.y * 0.5, sun.z);
  return Out(frame.clip * world, turn(normal, angles), place.w, sunlit);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let lit = textureSampleCompareLevel(map, nearer, in.sunlit.xy, in.sunlit.z);
  let light = lit * max(dot(normalize(in.normal), frame.sun.xyz), 0.0);
  return vec4<f32>(colour.rgb * in.shade * (frame.sun.w + light), 1.0);
}
`

// Each group's first box, and after the last group the count.
const GROUP_FIRST: readonly i32[] = [0, 1, 39, 77, 115, 153, 191, 228, 265, 302, 339, 376, 413, 450]
// Each group's half size in metres, then its colour. The first is the ground.
const GROUP_LOOK: readonly f64[] = [
  40.0, 0.1, 40.0, 0.35, 0.42, 0.3, 1.5, 2.5, 1.5, 0.62, 0.56, 0.5, 2.0, 1.2, 1.0, 0.55, 0.3, 0.25, 0.5, 0.5,
  0.5, 0.6, 0.45, 0.25, 0.3, 3.0, 0.3, 0.4, 0.4, 0.42, 3.0, 0.4, 0.3, 0.5, 0.5, 0.45, 0.8, 0.8, 0.8, 0.3, 0.4,
  0.55, 1.0, 1.8, 1.0, 0.65, 0.6, 0.35, 0.4, 0.6, 0.4, 0.7, 0.25, 0.2, 1.2, 0.3, 1.2, 0.35, 0.3, 0.25, 0.25,
  1.2, 0.25, 0.25, 0.45, 0.3, 0.6, 1.5, 2.0, 0.5, 0.55, 0.6, 1.0, 0.5, 0.5, 0.6, 0.6, 0.2,
]
// Each part's half size, its joint from the figure's feet, how far the joint is
// above the part's middle, how it swings, how its top tapers, then its colour:
// torso, head, hips, left arm, right arm, left leg, right leg.
const PART_FLOATS: i32 = 12
const PART_LOOK: readonly f64[] = [
  0.24, 0.3, 0.13, 0.0, 1.2, 0.0, 0.0, 0.0, 1.15, 0.2, 0.35, 0.6, 0.12, 0.14, 0.13, 0.0, 1.66, 0.0, 0.0, 0.0,
  0.85, 0.8, 0.6, 0.5, 0.19, 0.1, 0.12, 0.0, 0.88, 0.0, 0.0, 0.0, 1.05, 0.2, 0.2, 0.25, 0.06, 0.32, 0.06,
  0.31, 1.46, 0.0, 0.32, 1.0, 1.2, 0.25, 0.4, 0.65, 0.06, 0.32, 0.06, -0.31, 1.46, 0.0, 0.32, -1.0, 1.2, 0.25,
  0.4, 0.65, 0.08, 0.42, 0.09, 0.11, 0.84, 0.0, 0.42, -1.0, 1.25, 0.2, 0.22, 0.3, 0.08, 0.42, 0.09, -0.11,
  0.84, 0.0, 0.42, 1.0, 1.25, 0.2, 0.22, 0.3,
]
// A box's six faces: the way each looks, then the two edges that go round it
// counter-clockwise seen from outside.
const FACES: readonly f64[] = [
  1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0,
  1.0, 0.0, 0.0, 0.0, 1.0, 0.0, -1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0, 0.0,
  0.0, 0.0, 1.0, 0.0, 0.0, -1.0, 0.0, 1.0, 0.0, 1.0, 0.0, 0.0,
]

// [0] the shadow map, [1] the shader of the depth alone, [2] the instances of
// the last frame built, [3] the shader of the colour, [4] and [5] the draws the
// last frame recorded with each of them, [6] the shader of the shadow map and
// [7] its draws.
const IDS = new Int32Array(8)
// The box, then the parts.
const MESHES = new Int32Array(8)
// Each draw's first instance and its count, the groups and then the parts.
const DRAW_FIRST = new Int32Array(20)
const DRAW_COUNT = new Int32Array(20)
// [0] the seconds the scene has run, [1] the frames drawn, [2] the frames
// whose passes were not ready.
const STATE = new Float64Array(3)
// How far the mouse has turned the camera, in pixels to the right: [0] what the
// steps have counted, [1] what the last frame was drawn with.
const LOOK = new Float64Array(2)
// The camera: [0..2] its place, [3..5] to its right, [6..8] up, [9..11] ahead.
const CAMERA = new Float64Array(12)

const BOX_X = new Float64Array(450)
const BOX_Y = new Float64Array(450)
const BOX_Z = new Float64Array(450)
const BOX_SCALE = new Float64Array(450)
const BOX_SIN = new Float64Array(450)
const BOX_COS = new Float64Array(450)
const BOX_RADIUS = new Float64Array(450)

// What the cull reads of them, four boxes at a time: 32 bits, and three places
// past the last box, so the block that starts at it is whole.
const CULL_X = new Float32Array(453)
const CULL_Y = new Float32Array(453)
const CULL_Z = new Float32Array(453)
const CULL_RADIUS = new Float32Array(453)

// What each figure walks: a circle round a place, from its own start.
const WALK_X = new Float64Array(100)
const WALK_Z = new Float64Array(100)
const WALK_RADIUS = new Float64Array(100)
const WALK_START = new Float64Array(100)
// The figures in view this frame, packed.
const SEEN_X = new Float64Array(100)
const SEEN_Z = new Float64Array(100)
const SEEN_SIN = new Float64Array(100)
const SEEN_COS = new Float64Array(100)
const SEEN_SWING = new Float64Array(100)

/** The part of `value` after the point, for a `value` that is not negative. */
const fraction = (value: f64): f64 => value - Math.floor(value)

/** Entry `at` of a table, or 0 past its end. */
const look = (table: readonly f64[], at: i32): f64 => {
  if (at < 0 || at >= toI32(table.length)) {
    return 0.0
  }
  return table[at]
}

/**
 * Declares a box from -1 to 1 whose top is `taper` times as wide as its foot,
 * six floats a vertex: its place and the way its face looks.
 */
const taperedBox = (taper: f64): i32 => {
  const vertices = new Float32Array(144)
  for (let face: i32 = 0; face < 6; face++) {
    const from: i32 = face * 9
    for (let corner: i32 = 0; corner < 4; corner++) {
      const u: f64 = corner === 1 || corner === 2 ? 1.0 : -1.0
      const v: f64 = corner >= 2 ? 1.0 : -1.0
      for (let axis: i32 = 0; axis < 3; axis++) {
        const normal = look(FACES, from + axis)
        const place = normal + u * look(FACES, from + 3 + axis) + v * look(FACES, from + 6 + axis)
        const high = look(FACES, from + 1) + u * look(FACES, from + 4) + v * look(FACES, from + 7)
        const at: i32 = face * 24 + corner * 6 + axis
        vertices[at] = toF32(axis !== 1 && high > 0.0 ? place * taper : place)
        vertices[at + 3] = toF32(normal)
      }
    }
  }
  return gfxMesh(
    vertices,
    [
      0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11, 12, 13, 14, 12, 14, 15, 16, 17, 18, 16, 18, 19,
      20, 21, 22, 20, 22, 23,
    ]
  )
}

/** Puts the boxes and the figures on the field, evenly, the same on every machine. */
const scatter = (): void => {
  for (let group: i32 = 0; group < GROUPS; group++) {
    const from: i32 = group * 6
    const hx = look(GROUP_LOOK, from)
    const hy = look(GROUP_LOOK, from + 1)
    const hz = look(GROUP_LOOK, from + 2)
    for (let i: i32 = 0; i < BOXES; i++) {
      if (i >= GROUP_FIRST[group] && i < GROUP_FIRST[group + 1]) {
        const ground = group === 0
        const scale: f64 = ground ? 1.0 : 0.7 + 0.6 * fraction(toF64(i) * 0.6180339887498949)
        const yaw: f64 = ground ? 0.0 : fraction(toF64(i) * 0.41421356237309515) * Math.PI
        BOX_X[i] = ground ? 0.0 : (fraction(toF64(i) * 0.7548776662466927) * 2.0 - 1.0) * FIELD
        BOX_Y[i] = ground ? -hy : hy * scale
        BOX_Z[i] = ground ? 0.0 : (fraction(toF64(i) * 0.5698402909980532) * 2.0 - 1.0) * FIELD
        BOX_SCALE[i] = scale
        BOX_SIN[i] = Math.sin(yaw)
        BOX_COS[i] = Math.cos(yaw)
        const radius: f64 = Math.sqrt(hx * hx + hy * hy + hz * hz) * scale
        BOX_RADIUS[i] = radius
        CULL_X[i] = toF32(BOX_X[i])
        CULL_Y[i] = toF32(BOX_Y[i])
        CULL_Z[i] = toF32(BOX_Z[i])
        // A millimetre more than it is, which is more than 32 bits round off a
        // place in this field: no box in view is ever taken for one that is not.
        CULL_RADIUS[i] = toF32(radius + 0.001)
      }
    }
  }
  for (let i: i32 = 0; i < FIGURES; i++) {
    WALK_X[i] = (fraction(toF64(i) * 0.7548776662466927 + 0.5) * 2.0 - 1.0) * FIELD * 0.8
    WALK_Z[i] = (fraction(toF64(i) * 0.5698402909980532 + 0.5) * 2.0 - 1.0) * FIELD * 0.8
    WALK_RADIUS[i] = 2.0 + 4.0 * fraction(toF64(i) * 0.6180339887498949)
    WALK_START[i] = Math.PI * 2.0 * fraction(toF64(i) * 0.41421356237309515)
  }
}

/** Describes a shader over the scene's vertices and instances, in 32-bit depth. */
const sceneDesc = (): GfxShaderDesc => {
  const desc = new GfxShaderDesc(SCENE_WGSL)
  desc.vertexStride = 24
  desc.attribute(GFX_VERTEX_F32X3, 0, 0)
  desc.attribute(GFX_VERTEX_F32X3, 12, 1)
  desc.instanceStride = INSTANCE_FLOATS * 4
  desc.instanceAttribute(GFX_VERTEX_F32X4, 0, 2)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 16, 3)
  desc.instanceAttribute(GFX_VERTEX_F32X4, 32, 4)
  desc.cull = GFX_CULL_BACK
  desc.depthFormat = GFX_FORMAT_DEPTH32F
  return desc
}

/** Declares a shader of the window: of its depth alone, or of its colour where the depth is equal. */
const windowShader = (colour: boolean): i32 => {
  const desc = sceneDesc()
  desc.format = GFX_FORMAT_WINDOW
  desc.fragment = colour ? "fs" : ""
  desc.depthCompare = colour ? GFX_COMPARE_EQUAL : GFX_COMPARE_GREATER
  desc.depthWrite = !colour
  return gfxShaderFrom(desc)
}

/** Declares the shader of the shadow map, pushed back so that a lit face does not shade itself. */
const castShader = (): i32 => {
  const desc = sceneDesc()
  desc.vertex = "shadow"
  desc.fragment = ""
  desc.format = GFX_FORMAT_NONE
  desc.depthCompare = GFX_COMPARE_LESS
  desc.depthWrite = true
  desc.depthBias = 2
  desc.depthBiasSlope = 2.0
  return gfxShaderFrom(desc)
}

/** Declares the shadow map, the meshes and the shaders, and places everything. */
export const setup = (): void => {
  const map = new GfxTargetDesc()
  map.width = MAP_SIDE
  map.height = MAP_SIDE
  map.format = GFX_FORMAT_NONE
  map.depthFormat = GFX_FORMAT_DEPTH32F
  map.sampled = true
  IDS[0] = gfxTargetWith(map)
  MESHES[0] = taperedBox(1.0)
  for (let part: i32 = 0; part < PARTS; part++) {
    MESHES[part + 1] = taperedBox(look(PART_LOOK, part * PART_FLOATS + 8))
  }
  IDS[1] = windowShader(false)
  IDS[3] = windowShader(true)
  IDS[6] = castShader()
  scatter()
}

/**
 * Moves the camera on by a frame: it circles inside the field, looking ahead and
 * in, turned by the mouse. The motion no step has counted yet turns it too, so a
 * frame that runs no step still draws the newest.
 */
const moveCamera = (): void => {
  STATE[0] = STATE[0] + SECONDS_A_FRAME
  const angle: f64 = STATE[0] * 0.2
  const s: f64 = Math.sin(angle)
  const c: f64 = Math.cos(angle)
  LOOK[1] = LOOK[0] + gfxLateLook().x
  const facing: f64 = angle - LOOK[1] * RADIANS_A_PIXEL
  const fs: f64 = Math.sin(facing)
  const fc: f64 = Math.cos(facing)
  // Ahead of the camera: along its circle, in towards the middle, and down.
  const ax: f64 = fc * 0.35 - fs * 0.9
  const ay: f64 = -0.25
  const az: f64 = -fs * 0.35 - fc * 0.9
  const flat: f64 = Math.sqrt(ax * ax + az * az)
  const length: f64 = Math.sqrt(ax * ax + ay * ay + az * az)
  CAMERA[0] = s * 30.0
  CAMERA[1] = 9.0
  CAMERA[2] = c * 30.0
  CAMERA[3] = -az / flat
  CAMERA[4] = 0.0
  CAMERA[5] = ax / flat
  CAMERA[6] = (-ax * ay) / (flat * length)
  CAMERA[7] = flat / length
  CAMERA[8] = (-az * ay) / (flat * length)
  CAMERA[9] = ax / length
  CAMERA[10] = ay / length
  CAMERA[11] = az / length
}

/** Whether the sphere of `radius` at `x`, `y`, `z` touches the camera's view. */
const inView = (x: f64, y: f64, z: f64, radius: f64): boolean => {
  const dx: f64 = x - CAMERA[0]
  const dy: f64 = y - CAMERA[1]
  const dz: f64 = z - CAMERA[2]
  const depth: f64 = dx * CAMERA[9] + dy * CAMERA[10] + dz * CAMERA[11]
  if (depth < NEAR - radius || depth > FAR + radius) {
    return false
  }
  // `radius` over the cosine of half the angle is how far past an edge of the
  // view, measured across it, a sphere still touches it.
  const right: f64 = Math.abs(dx * CAMERA[3] + dz * CAMERA[5])
  if (right > depth * TAN_X + radius * 1.4330127018922194) {
    return false
  }
  const up: f64 = Math.abs(dx * CAMERA[6] + dy * CAMERA[7] + dz * CAMERA[8])
  return up <= depth * TAN_Y + radius * 1.1547005383792515
}

/**
 * Which of the four boxes from `at` on touch the camera's view, asked as
 * `inView` asks it: bit k is box `at + k`.
 */
const boxesInView = (at: i32): i32 => {
  if (at < 0 || at >= BOXES) {
    return 0
  }
  const dx = sub(
    f32x4(CULL_X[at], CULL_X[at + 1], CULL_X[at + 2], CULL_X[at + 3]),
    splatF32x4(toF32(CAMERA[0]))
  )
  const dy = sub(
    f32x4(CULL_Y[at], CULL_Y[at + 1], CULL_Y[at + 2], CULL_Y[at + 3]),
    splatF32x4(toF32(CAMERA[1]))
  )
  const dz = sub(
    f32x4(CULL_Z[at], CULL_Z[at + 1], CULL_Z[at + 2], CULL_Z[at + 3]),
    splatF32x4(toF32(CAMERA[2]))
  )
  const radius = f32x4(CULL_RADIUS[at], CULL_RADIUS[at + 1], CULL_RADIUS[at + 2], CULL_RADIUS[at + 3])
  const depth = add(
    add(mul(dx, splatF32x4(toF32(CAMERA[9]))), mul(dy, splatF32x4(toF32(CAMERA[10])))),
    mul(dz, splatF32x4(toF32(CAMERA[11])))
  )
  const right = abs(add(mul(dx, splatF32x4(toF32(CAMERA[3]))), mul(dz, splatF32x4(toF32(CAMERA[5])))))
  const up = abs(
    add(
      add(mul(dx, splatF32x4(toF32(CAMERA[6]))), mul(dy, splatF32x4(toF32(CAMERA[7])))),
      mul(dz, splatF32x4(toF32(CAMERA[8])))
    )
  )
  const deep = and(
    ge(add(depth, radius), splatF32x4(toF32(NEAR))),
    le(sub(depth, radius), splatF32x4(toF32(FAR)))
  )
  const across = add(mul(depth, splatF32x4(toF32(TAN_X))), mul(radius, splatF32x4(toF32(1.4330127018922194))))
  const along = add(mul(depth, splatF32x4(toF32(TAN_Y))), mul(radius, splatF32x4(toF32(1.1547005383792515))))
  return bitmask(and(deep, and(le(right, across), le(up, along))))
}

/** What `boxesInView` answers, asked of one box at a time in 64 bits. */
const boxesInViewPlain = (at: i32): i32 => {
  let seen: i32 = 0
  for (let lane: i32 = 0; lane < 4; lane++) {
    const i: i32 = at + lane
    if (i < 0 || i >= BOXES) {
      break
    }
    if (inView(BOX_X[i], BOX_Y[i], BOX_Z[i], BOX_RADIUS[i])) {
      seen = seen | (1 << lane)
    }
  }
  return seen
}

/** 1 while the scene culls with `boxesInViewPlain`. */
const PLAIN = new Int32Array(1)

/** Culls with the plain loop from here on, which is the other side of the draw-data row's race. */
export const plainCull = (): void => {
  PLAIN[0] = 1
}

/**
 * How many times, over `frames` frames of the camera's walk, the vector cull
 * drops a box that the plain one keeps.
 */
export const cullMisses = (frames: i32): f64 => {
  let misses: f64 = 0
  for (let frame: i32 = 0; frame < frames; frame++) {
    moveCamera()
    for (let at: i32 = 0; at < BOXES; at += 4) {
      const plain: i32 = boxesInViewPlain(at)
      if ((plain & boxesInView(at)) !== plain) {
        misses = misses + 1.0
      }
    }
  }
  return misses
}

/** Keeps the instances from `first` up to `end` as draw `slot`'s. */
const keepDraw = (slot: i32, first: i32, end: i32): void => {
  if (slot < 0 || slot >= DRAWS || first < 0 || end < first) {
    return
  }
  DRAW_FIRST[slot] = first
  DRAW_COUNT[slot] = end - first
}

/** Writes the boxes in view, group by group, and answers how many there are. */
const writeBoxes = (): i32 => {
  let count: i32 = 0
  for (let group: i32 = 0; group < GROUPS; group++) {
    const from: i32 = group * 6
    const hx = look(GROUP_LOOK, from)
    const hy = look(GROUP_LOOK, from + 1)
    const hz = look(GROUP_LOOK, from + 2)
    const first = GROUP_FIRST[group]
    const end = GROUP_FIRST[group + 1]
    const opens: i32 = count
    let seen: i32 = 0
    let lane: i32 = 0
    for (let i: i32 = first; i < end; i++) {
      if (i < 0 || i >= BOXES || count < 0 || count > LAST_INSTANCE) {
        break
      }
      if (lane === 0) {
        seen = PLAIN[0] === 1 ? boxesInViewPlain(i) : boxesInView(i)
      }
      const x: f64 = BOX_X[i]
      const y: f64 = BOX_Y[i]
      const z: f64 = BOX_Z[i]
      if ((seen & 1) !== 0) {
        const scale: f64 = BOX_SCALE[i]
        const at: i32 = count * INSTANCE_FLOATS
        GFX_MESH_INSTANCES[at] = toF32(x)
        GFX_MESH_INSTANCES[at + 1] = toF32(y)
        GFX_MESH_INSTANCES[at + 2] = toF32(z)
        GFX_MESH_INSTANCES[at + 3] = toF32(scale)
        GFX_MESH_INSTANCES[at + 4] = toF32(hx * scale)
        GFX_MESH_INSTANCES[at + 5] = toF32(hy * scale)
        GFX_MESH_INSTANCES[at + 6] = toF32(hz * scale)
        GFX_MESH_INSTANCES[at + 7] = toF32(0.0)
        GFX_MESH_INSTANCES[at + 8] = toF32(BOX_SIN[i])
        GFX_MESH_INSTANCES[at + 9] = toF32(BOX_COS[i])
        GFX_MESH_INSTANCES[at + 10] = toF32(0.0)
        GFX_MESH_INSTANCES[at + 11] = toF32(1.0)
        count = count + 1
      }
      seen = seen >> 1
      lane = (lane + 1) & 3
    }
    keepDraw(group, opens, count)
  }
  return count
}

/** Walks the figures on, packs the ones in view, and answers how many there are. */
const walkFigures = (): i32 => {
  let seen: i32 = 0
  const time: f64 = STATE[0]
  for (let i: i32 = 0; i < FIGURES; i++) {
    const radius: f64 = WALK_RADIUS[i]
    const angle: f64 = WALK_START[i] + (time * 1.4) / radius
    const s: f64 = Math.sin(angle)
    const c: f64 = Math.cos(angle)
    const x: f64 = WALK_X[i] + radius * s
    const z: f64 = WALK_Z[i] + radius * c
    if (inView(x, 0.9, z, FIGURE_RADIUS) && seen >= 0 && seen < FIGURES) {
      SEEN_X[seen] = x
      SEEN_Z[seen] = z
      // It looks along its circle, which is a quarter turn from its place on it.
      SEEN_SIN[seen] = c
      SEEN_COS[seen] = -s
      SEEN_SWING[seen] = 0.55 * Math.sin(time * 7.0 + WALK_START[i])
      seen = seen + 1
    }
  }
  return seen
}

/** Writes the parts of the `seen` figures from instance `from` on, part by part. */
const writeFigures = (from: i32, seen: i32): i32 => {
  let count: i32 = from
  for (let part: i32 = 0; part < PARTS; part++) {
    const row: i32 = part * PART_FLOATS
    const hx: f32 = toF32(look(PART_LOOK, row))
    const hy: f32 = toF32(look(PART_LOOK, row + 1))
    const hz: f32 = toF32(look(PART_LOOK, row + 2))
    const side = look(PART_LOOK, row + 3)
    const height: f32 = toF32(look(PART_LOOK, row + 4))
    const hang: f32 = toF32(look(PART_LOOK, row + 6))
    const swing = look(PART_LOOK, row + 7)
    const opens: i32 = count
    for (let i: i32 = 0; i < seen; i++) {
      if (i >= FIGURES || count < 0 || count > LAST_INSTANCE) {
        break
      }
      const s: f64 = SEEN_SIN[i]
      const c: f64 = SEEN_COS[i]
      const pitch: f64 = SEEN_SWING[i] * swing
      const at: i32 = count * INSTANCE_FLOATS
      GFX_MESH_INSTANCES[at] = toF32(SEEN_X[i] + side * c)
      GFX_MESH_INSTANCES[at + 1] = height
      GFX_MESH_INSTANCES[at + 2] = toF32(SEEN_Z[i] - side * s)
      GFX_MESH_INSTANCES[at + 3] = toF32(1.0)
      GFX_MESH_INSTANCES[at + 4] = hx
      GFX_MESH_INSTANCES[at + 5] = hy
      GFX_MESH_INSTANCES[at + 6] = hz
      GFX_MESH_INSTANCES[at + 7] = hang
      GFX_MESH_INSTANCES[at + 8] = toF32(s)
      GFX_MESH_INSTANCES[at + 9] = toF32(c)
      GFX_MESH_INSTANCES[at + 10] = toF32(pitch)
      GFX_MESH_INSTANCES[at + 11] = toF32(Math.sqrt(1.0 - pitch * pitch))
      count = count + 1
    }
    keepDraw(GROUPS + part, opens, count)
  }
  return count
}

/** A frame's draw data: the camera, what it sees, and the instances of that. */
const build = (): void => {
  moveCamera()
  IDS[2] = writeFigures(writeBoxes(), walkFigures())
}

/**
 * Builds the draw data of `frames` frames, each a frame on from the last.
 *
 * @param frames how many to build
 * @returns the instances the last of them holds
 */
export const drawData = (frames: i32): i32 => {
  for (let frame: i32 = 0; frame < frames; frame++) {
    build()
  }
  return IDS[2]
}

/** Row `row` of the matrix from world to clip space, from the camera's `axis` times `scale`. */
const clipRow = (row: i32, axis: i32, scale: f64, plus: f64): void => {
  if (axis < 0 || axis > 9) {
    return
  }
  const x: f64 = CAMERA[axis]
  const y: f64 = CAMERA[axis + 1]
  const z: f64 = CAMERA[axis + 2]
  const away: f64 = x * CAMERA[0] + y * CAMERA[1] + z * CAMERA[2]
  gfxFrameUniform(row, x * scale)
  gfxFrameUniform(row + 4, y * scale)
  gfxFrameUniform(row + 8, z * scale)
  gfxFrameUniform(row + 12, plus - away * scale)
}

/** Counts the mouse motion of a step. */
export const step = (): void => {
  LOOK[0] = LOOK[0] + gfxReadInput().lookX
}

/** Counts the frame, and the last one when its passes were not ready. */
export const draw = (alpha: f64): void => {
  if (STATE[1] >= 1.0 && !gfxPassesReady()) {
    STATE[2] = STATE[2] + 1.0
  }
  STATE[1] = STATE[1] + 1.0
}

/** Records draw `slot` with `shader`, if anything of it is in view, in the colour at `at` of `table`: whether it did. */
const drawSlot = (shader: i32, slot: i32, mesh: i32, table: readonly f64[], at: i32): boolean => {
  if (slot < 0 || slot >= DRAWS || at < 0 || at > 100 || DRAW_COUNT[slot] === 0) {
    return false
  }
  gfxUniform(0, look(table, at))
  gfxUniform(1, look(table, at + 1))
  gfxUniform(2, look(table, at + 2))
  return gfxDrawMesh(shader, mesh, DRAW_FIRST[slot], DRAW_COUNT[slot])
}

/** Records everything in view with `shader`, and answers the draws recorded. */
const drawScene = (shader: i32): i32 => {
  let draws: i32 = 0
  for (let group: i32 = 0; group < GROUPS; group++) {
    if (drawSlot(shader, group, MESHES[0], GROUP_LOOK, group * 6 + 3) && draws < DRAWS) {
      draws = draws + 1
    }
  }
  for (let part: i32 = 0; part < PARTS; part++) {
    if (
      drawSlot(shader, GROUPS + part, MESHES[part + 1], PART_LOOK, part * PART_FLOATS + 9) &&
      draws < DRAWS
    ) {
      draws = draws + 1
    }
  }
  return draws
}

/** Builds a frame and draws it: its shadows into the map, then itself into the window. */
export const post = (alpha: f64): void => {
  build()
  clipRow(0, 3, 1.0 / TAN_X, 0.0)
  clipRow(1, 6, 1.0 / TAN_Y, 0.0)
  // Reversed: 1 at NEAR and 0 at FAR, where a float's steps are finest.
  clipRow(2, 9, -NEAR / (FAR - NEAR), (NEAR * FAR) / (FAR - NEAR))
  clipRow(3, 9, 1.0, 0.0)
  gfxFrameUniform(16, 0.48)
  gfxFrameUniform(17, 0.8)
  gfxFrameUniform(18, 0.36)
  gfxFrameUniform(19, 0.35)
  gfxPass(IDS[0], GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 0.0)
  IDS[7] = drawScene(IDS[6])
  gfxPass(GFX_TARGET_WINDOW, GFX_LOAD_CLEAR, 0.55, 0.7, 0.85, 1.0)
  gfxPassDepth(0.0)
  gfxBindDepth(IDS[0])
  IDS[4] = drawScene(IDS[1])
  IDS[5] = drawScene(IDS[3])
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
  app.step = step
  app.post = post
  app.windowSamples = 4
  app.windowDepth = GFX_FORMAT_DEPTH32F
  app.windowSrgb = true
  gfxLockPointer(true)
  return runApp(app)
}

/** The mouse motion the last frame was drawn with, in pixels to the right since the scene began. */
export const looked = (): f64 => LOOK[1]

/** The frames drawn, those not ready, and the last one's draws, of the shadow map, the depth and the colour, and instances. */
export const counts = (): string =>
  `frames ${STATE[1]} unready ${STATE[2]} draws ${IDS[7]}, ${IDS[4]} and ${IDS[5]} instances ${IDS[2]}`
